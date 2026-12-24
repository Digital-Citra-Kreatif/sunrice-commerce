<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Payments;

use Closure;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Imagick;
use ImagickException;
use Intervention\Image\Drivers\Gd\Driver as GdDriver;
use Intervention\Image\Drivers\Imagick\Driver as ImagickDriver;
use Intervention\Image\Exceptions\RuntimeException as ImageException;
use Intervention\Image\ImageManager;
use Intervention\Image\Interfaces\DriverInterface;

/**
 * Payment proofs on the private disk (commerce.payments.proof_disk) under
 * commerce/proofs/{order}/{random}.{ext}. What a file is comes from its
 * bytes, not its name. Images are re-encoded, which drops metadata and
 * anything hidden in the file; PDFs are kept as sent.
 */
class ProofFiles
{
    /** The largest image read, in pixels: a small file can unpack to more than the server has. A phone photo has 12 million. */
    private const MAX_PIXELS = 16_000_000;

    /** The largest image kept, in pixels. Counted by area, so a long screenshot stays readable. */
    private const KEPT_PIXELS = 6_000_000;

    /** The PNG chunks that draw the image. The rest is text and colour data, which can be compressed too. */
    private const PNG_CHUNKS = ['IHDR', 'PLTE', 'tRNS', 'IDAT', 'IEND'];

    /** A progressive JPEG has about ten scans. Each one is work for the whole image. */
    private const MAX_SCANS = 50;

    /** What Imagick may use for one image, in bytes: PHP's memory_limit doesn't count it. */
    private const IMAGICK_MEMORY = 512 * 1024 * 1024;

    /** @return array{disk: string, path: string} */
    public function store(UploadedFile $file, int $orderId): array
    {
        $disk = (string) config('commerce.payments.proof_disk', 'local');
        $extension = strtolower((string) $file->guessExtension());
        $extension = $extension === 'jpeg' ? 'jpg' : $extension;
        $path = "commerce/proofs/{$orderId}/".Str::random(32).'.'.$extension;
        $contents = $extension === 'pdf' ? (string) file_get_contents($file->getRealPath()) : $this->reencode($file, $extension);
        Storage::disk($disk)->put($path, $contents);

        return ['disk' => $disk, 'path' => $path];
    }

    /** Draw the image again from its pixels before storing it: upright, and smaller when it's large. Its size is known before any of it is unpacked. */
    public function reencode(UploadedFile $file, string $extension): string
    {
        $bytes = (string) file_get_contents($file->getRealPath());
        if (! $this->hasImagick() && ! extension_loaded('gd')) {
            $this->refuse('proof_pdf_required');
        }
        $bytes = str_starts_with($bytes, "\x89PNG\r\n\x1a\n") ? $this->withoutExtras($bytes) : $bytes;
        [$width, $height] = $size = $this->size($bytes);
        $keptWidth = (int) ceil($width * min(1, sqrt(self::KEPT_PIXELS / ($width * $height))));
        try {
            return $this->hasImagick()
                ? $this->limited(fn (): string => $this->draw(new ImagickDriver, $this->unpack($bytes, $size, $keptWidth), $keptWidth, $extension))
                : $this->draw(new GdDriver, $bytes, $keptWidth, $extension);
        } catch (ImageException|ImagickException) {
            $this->refuse('proof_invalid_image');
        }
    }

    public function delete(?string $disk, ?string $path): void
    {
        if ($disk !== null && $path !== null) {
            Storage::disk($disk)->delete($path);
        }
    }

    /** Imagick when the server has it, otherwise GD. */
    protected function hasImagick(): bool
    {
        return extension_loaded('imagick');
    }

    /**
     * The size of a JPG, PNG or WebP that is safe to unpack.
     *
     * @return array{int, int}
     */
    private function size(string $bytes): array
    {
        $found = @getimagesizefromstring($bytes);
        $type = $found['mime'] ?? null;
        $size = [$found[0] ?? 0, $found[1] ?? 0];
        // An animated WebP says so in its header, and every frame of it would be unpacked.
        $animated = $type === 'image/webp' && substr($bytes, 12, 4) === 'VP8X' && (ord($bytes[20] ?? '') & 2) !== 0;
        if (! in_array($type, ['image/jpeg', 'image/png', 'image/webp'], true) || min($size) < 1 || $animated) {
            $this->refuse('proof_invalid_image');
        }
        if ($size[0] * $size[1] > self::MAX_PIXELS) {
            $this->refuse('proof_image_too_large');
        }
        if ($type === 'image/jpeg' && ($size !== $this->frameSize($bytes) || substr_count($bytes, "\xFF\xDA") > self::MAX_SCANS)) {
            $this->refuse('proof_invalid_image');
        }

        return $size;
    }

    /** A PNG with only the chunks that draw it. */
    private function withoutExtras(string $png): string
    {
        [$kept, $at] = [substr($png, 0, 8), 8];
        do {
            $type = substr($png, $at + 4, 4);
            $length = 12 + $this->number(substr($png, $at, 4));
            $kept .= in_array($type, self::PNG_CHUNKS, true) ? substr($png, $at, $length) : '';
            $at += $length;
        } while ($type !== 'IEND' && $at < strlen($png));

        return $kept;
    }

    /**
     * The size in the frame that draws a JPEG. Nothing is skipped to find it:
     * a segment that isn't as it should be on the way there gives no size.
     *
     * @return array{int, int}
     */
    private function frameSize(string $jpeg): array
    {
        $at = 2;
        while (preg_match('/\G\xFF+([\xC0-\xCF\xDB-\xFE])(..)(?:.(..)(..))?/s', $jpeg, $part, 0, $at) === 1) {
            [$marker, $length] = [ord($part[1]), $this->number($part[2])];
            if ($marker < 0xD0 && ! in_array($marker, [0xC4, 0xC8, 0xCC], true)) {
                return [$this->number($part[4] ?? ''), $this->number($part[3] ?? '')];
            }
            if ($length < 2) {
                break;
            }
            $at += strlen($part[0]) - (isset($part[3]) ? 7 : 2) + $length;
        }

        return [0, 0];
    }

    private function number(string $bytes): int
    {
        return (int) hexdec(bin2hex($bytes));
    }

    /**
     * The image in Imagick, once Imagick sees the same size, made smaller
     * before anything copies it.
     *
     * @param  array{int, int}  $size
     */
    private function unpack(string $bytes, array $size, int $keptWidth): Imagick
    {
        $header = new Imagick;
        $header->pingImageBlob($bytes);
        if ([$header->getImageWidth(), $header->getImageHeight()] !== $size) {
            $this->refuse('proof_invalid_image');
        }
        $image = new Imagick; // One that has pinged never reads the pixels.
        $image->readImageBlob($bytes);
        if ($keptWidth < $size[0]) {
            $image->scaleImage($keptWidth, 0);
        }

        return $image;
    }

    /** Turned upright after it's made smaller, which takes less memory. */
    private function draw(DriverInterface $driver, string|Imagick $image, int $keptWidth, string $extension): string
    {
        return (string) (new ImageManager($driver, autoOrientation: false, strip: true))
            ->read($image)->scaleDown($keptWidth)->orient()->encodeByExtension($extension);
    }

    /**
     * Run with a limit on Imagick's memory and nothing on the disk, then put
     * its limits back: the same process serves other requests.
     *
     * @param  Closure(): string  $draw
     */
    private function limited(Closure $draw): string
    {
        $before = [];
        foreach ([Imagick::RESOURCETYPE_MEMORY => self::IMAGICK_MEMORY, Imagick::RESOURCETYPE_MAP => self::IMAGICK_MEMORY, Imagick::RESOURCETYPE_DISK => 0] as $resource => $limit) {
            $before[$resource] = Imagick::getResourceLimit($resource);
            Imagick::setResourceLimit($resource, min($before[$resource], $limit));
        }
        try {
            return $draw();
        } finally {
            foreach ($before as $resource => $limit) {
                Imagick::setResourceLimit($resource, $limit);
            }
        }
    }

    private function refuse(string $why): never
    {
        throw ValidationException::withMessages(['proof' => __("commerce::payments.confirm.{$why}")]);
    }
}

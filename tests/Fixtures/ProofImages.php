<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Tests\Fixtures;

use GdImage;
use Illuminate\Http\UploadedFile;

/** Pictures customers send as a payment proof, made in memory: real ones, and ones made to be refused. */
class ProofImages
{
    /** @var list<resource> Kept open: PHP removes a temporary file once nothing holds it. */
    private static array $files = [];

    /** Sent as a browser does. A fake upload would report the type of its name, not of its bytes. */
    public static function upload(string $name, string $bytes): UploadedFile
    {
        self::$files[] = $file = tmpfile();
        fwrite($file, $bytes);

        return new UploadedFile(stream_get_meta_data($file)['uri'], $name, null, null, true);
    }

    /** White, with a red top left quarter. */
    public static function image(string $format, int $width, int $height): string
    {
        $image = imagecreatetruecolor($width, $height);
        imagefill($image, 0, 0, 0xFFFFFF);
        imagefilledrectangle($image, 0, 0, intdiv($width, 2), intdiv($height, 2), 0xFF0000);

        return self::bytes($image, $format);
    }

    /** A photo as a phone keeps it: on its side, with a note of how the phone was held. */
    public static function phonePhoto(int $width, int $height): string
    {
        $exif = "Exif\0\0MM\0*\0\0\0\x08\0\x01\x01\x12\0\x03\0\0\0\x01\0\x06\0\0\0\0\0\0";

        return self::withSegment(self::image('jpeg', $width, $height), "\xFF\xE1".pack('n', strlen($exif) + 2).$exif);
    }

    public static function transparentPng(): string
    {
        $image = imagecreatetruecolor(60, 80);
        imagesavealpha($image, true);
        imagefill($image, 0, 0, imagecolorallocatealpha($image, 0, 0, 0, 127));

        return self::bytes($image, 'png');
    }

    /** One black colour, so the file stays small whatever its size. */
    public static function plainPng(int $width, int $height): string
    {
        return self::pngHeader($width, $height).self::chunk('IDAT', (string) gzcompress(str_repeat("\0", (1 + intdiv($width + 7, 8)) * $height))).self::chunk('IEND', '');
    }

    /** Only says its size: there is nothing to unpack. */
    public static function pngHeader(int $width, int $height): string
    {
        return "\x89PNG\r\n\x1a\n".self::chunk('IHDR', pack('NN', $width, $height)."\1\0\0\0\0");
    }

    public static function chunk(string $type, string $data): string
    {
        return pack('N', strlen($data)).$type.$data.pack('N', crc32($type.$data));
    }

    public static function progressiveJpeg(int $scans): string
    {
        $image = imagecreatetruecolor(60, 80);
        imageinterlace($image, true);
        $bytes = self::bytes($image, 'jpeg');
        [$last, $end] = [(int) strrpos($bytes, "\xFF\xDA"), (int) strrpos($bytes, "\xFF\xD9")];

        return substr($bytes, 0, $end).str_repeat(substr($bytes, $last, $end - $last), $scans - substr_count($bytes, "\xFF\xDA"))."\xFF\xD9";
    }

    /** Bytes that belong to no segment, before the frame. */
    public static function unclearJpeg(): string
    {
        return self::withSegment(self::image('jpeg', 64, 48), "\xFF\xFE\0\4ab\0\0");
    }

    /** A still WebP of 64 × 48 whose header gives this size and these flags. */
    public static function webp(int $width, int $height, int $flags = 0): string
    {
        $size = fn (int $pixels): string => substr(pack('V', $pixels - 1), 0, 3);
        $chunks = 'VP8X'.pack('V', 10).pack('V', $flags).$size($width).$size($height).substr(self::image('webp', 64, 48), 12);

        return 'RIFF'.pack('V', 4 + strlen($chunks)).'WEBP'.$chunks;
    }

    /** Two frames of 8 × 8. */
    public static function animatedWebp(): string
    {
        return (string) base64_decode('UklGRq4AAABXRUJQVlA4WAoAAAACAAAABwAABwAAQU5JTQYAAAD/////AABBTk1GPgAAAAAAAAAAAAcAAAcAAGQAAAJWUDggJgAAAHABAJ0BKggACAAMwM4loAJ0AUAAAP7cUdJdLkN/q787fqe2AAAAQU5NRjwAAAAAAAAAAAAHAAAHAABkAAAAVlA4ICQAAAB0AQCdASoIAAgAAADOJaACdAF1AAD+6Wkfq787fqe85coAAAA=');
    }

    private static function withSegment(string $jpeg, string $segment): string
    {
        return "\xFF\xD8{$segment}".substr($jpeg, 2);
    }

    private static function bytes(GdImage $image, string $format): string
    {
        ob_start();
        ("image{$format}")($image);

        return (string) ob_get_clean();
    }
}

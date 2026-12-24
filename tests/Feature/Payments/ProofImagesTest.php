<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Sunrice\Commerce\Payments\ProofFiles;
use Sunrice\Commerce\Tests\Fixtures\ProofImages;

/*
 * How a customer's picture is read before it's stored. A server draws with Imagick or, without it, with GD, and
 * both have to keep and refuse the same. ConfirmationsTest covers the same files through the storefront form.
 */

beforeEach(function () {
    if (! extension_loaded('gd')) {
        $this->markTestSkipped('Needs GD to make the pictures.');
    }
    Storage::fake('local');
});

function proofFiles(string $driver): ProofFiles
{
    if ($driver === 'Imagick' && ! extension_loaded('imagick')) {
        test()->markTestSkipped('Needs Imagick.');
    }

    return $driver === 'Imagick' ? new ProofFiles : new class extends ProofFiles
    {
        protected function hasImagick(): bool
        {
            return false;
        }
    };
}

/** What is stored of a picture. */
function storedProof(string $driver, string $bytes): string
{
    return (string) Storage::disk('local')->get(proofFiles($driver)->store(ProofImages::upload('proof', $bytes), 1)['path']);
}

function proofError(string $driver, string $bytes): ?string
{
    try {
        storedProof($driver, $bytes);
    } catch (ValidationException $e) {
        return $e->errors()['proof'][0];
    }

    return null;
}

dataset('drivers', ['Imagick', 'GD']);

it('keeps the type its bytes say, whatever the file is called', function (string $driver, string $format, string $extension) {
    $stored = proofFiles($driver)->store(ProofImages::upload('proof.pdf', ProofImages::image($format, 300, 200).'<?php echo "hidden";'), 1);
    $bytes = Storage::disk('local')->get($stored['path']);

    expect($stored['path'])->toMatch("#^commerce/proofs/1/\w{32}\.{$extension}$#")
        ->and(getimagesizefromstring($bytes))->toMatchArray([0 => 300, 1 => 200, 'mime' => "image/{$format}"])
        ->and($bytes)->not->toContain('hidden');
})->with('drivers')->with([['jpeg', 'jpg'], ['png', 'png'], ['webp', 'webp']]);

it('keeps a PDF as it was sent', function () {
    $stored = (new ProofFiles)->store(ProofImages::upload('proof.jpg', "%PDF-1.4\nreceipt"), 1);

    expect($stored['path'])->toEndWith('.pdf')->and(Storage::disk('local')->get($stored['path']))->toBe("%PDF-1.4\nreceipt");
});

it('turns a phone photo upright, makes it smaller and drops its metadata', function (string $driver) {
    $bytes = storedProof($driver, ProofImages::phonePhoto(4000, 3000));
    $image = imagecreatefromstring($bytes);
    [$width, $height] = [imagesx($image), imagesy($image)];

    expect($width * $height)->toBeLessThan(6_010_000)->toBeGreaterThan(5_990_000)
        ->and($height / $width)->toEqualWithDelta(4 / 3, 0.001)
        ->and(imagecolorat($image, $width - 100, 100) & 0xFF)->toBeLessThan(50)       // red, now at the top right
        ->and(imagecolorat($image, 100, 100) & 0xFF)->toBeGreaterThan(200)
        ->and($bytes)->not->toContain('Exif');
})->with('drivers');

it('keeps a transparent PNG transparent', function (string $driver) {
    $image = imagecreatefromstring(storedProof($driver, ProofImages::transparentPng()));

    expect(imagecolorsforindex($image, imagecolorat($image, 30, 40))['alpha'])->toBe(127);
})->with('drivers');

it('keeps a long screenshot wide enough to read', function (string $driver) {
    expect(getimagesizefromstring(storedProof($driver, ProofImages::image('png', 1080, 9000))))->toMatchArray([0 => 849, 1 => 7075]);
})->with('drivers');

it('reads up to sixteen million pixels, and knows a larger size before unpacking', function (string $driver) {
    expect(proofError($driver, ProofImages::plainPng(4000, 4000)))->toBeNull()
        ->and(proofError($driver, ProofImages::plainPng(4000, 4001)))->toBe(__('commerce::payments.confirm.proof_image_too_large'))
        // No pixels in the file: the answer can only come from its header.
        ->and(proofError($driver, ProofImages::pngHeader(60000, 60000)))->toBe(__('commerce::payments.confirm.proof_image_too_large'))
        // Nor from a chunk that isn't the header, in its place.
        ->and(proofError($driver, substr_replace(ProofImages::plainPng(4000, 4001), ProofImages::chunk('ABCD', pack('NN', 10, 10)), 8, 0)))->toBe(__('commerce::payments.confirm.proof_image_too_large'));
})->with('drivers');

it('reads a progressive JPEG, a WebP with a header and the first frame of an animated PNG', function (string $driver) {
    $png = ProofImages::plainPng(60, 80);
    $animated = substr($png, 0, 33).ProofImages::chunk('acTL', pack('NN', 9, 0)).ProofImages::chunk('fcTL', pack('NNNNNnnCC', 0, 60, 80, 0, 0, 1, 10, 0, 0)).substr($png, 33);

    expect(getimagesizefromstring(storedProof($driver, ProofImages::progressiveJpeg(10))))->toMatchArray([0 => 60, 1 => 80])
        ->and(getimagesizefromstring(storedProof($driver, ProofImages::webp(64, 48))))->toMatchArray([0 => 64, 1 => 48])
        ->and(getimagesizefromstring(storedProof($driver, $animated)))->toMatchArray([0 => 60, 1 => 80]);
})->with('drivers');

it('refuses what it can\'t read safely, and stores nothing', function (string $driver, string $bytes) {
    expect(proofError($driver, $bytes))->toBe(__('commerce::payments.confirm.proof_invalid_image'))
        ->and(Storage::disk('local')->allFiles())->toBe([]);
})->with('drivers')->with([
    'an animated WebP' => fn () => ProofImages::animatedWebp(),
    'a WebP that says it moves' => fn () => ProofImages::webp(64, 48, flags: 2),
    'a WebP with two sizes' => fn () => ProofImages::webp(65, 48),
    'a JPEG with bytes before its frame' => fn () => ProofImages::unclearJpeg(),
    'a JPEG with far too many scans' => fn () => ProofImages::progressiveJpeg(51),
    'half a PNG' => fn () => substr(ProofImages::plainPng(300, 300), 0, 45),
    'a GIF' => fn () => ProofImages::image('gif', 10, 10),
    'an SVG' => fn () => '<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>',
    'a web page' => fn () => '<!doctype html><html></html>',
    'nothing' => fn () => '',
]);

it('refuses another type when only the image is drawn again', function (string $driver) {
    $files = proofFiles($driver);

    expect(fn () => $files->reencode(ProofImages::upload('proof.jpg', ProofImages::image('gif', 10, 10)), 'jpg'))
        ->toThrow(ValidationException::class, __('commerce::payments.confirm.proof_invalid_image'));
})->with('drivers');

it('unpacks only the chunks that draw a PNG', function () {
    $png = ProofImages::plainPng(16, 16);
    $extras = ProofImages::chunk('zTXt', "note\0\0".gzcompress('hidden')).ProofImages::chunk('iCCP', 'colours').ProofImages::chunk('ABCD', 'unknown');
    $bare = (new ReflectionMethod(ProofFiles::class, 'withoutExtras'))->invoke(new ProofFiles, substr($png, 0, 33).$extras.substr($png, 33).'after');

    expect($bare)->toBe($png);
});

it('unpacks only what Imagick sees at the same size', function () {
    $unpack = new ReflectionMethod(ProofFiles::class, 'unpack');
    $png = ProofImages::plainPng(16, 16);

    expect($unpack->invoke(new ProofFiles, $png, [16, 16], 16)->getImageWidth())->toBe(16)
        ->and(fn () => $unpack->invoke(new ProofFiles, $png, [16, 17], 16))->toThrow(ValidationException::class);
})->skip(! extension_loaded('imagick'), 'Needs Imagick.');

it('holds Imagick to its limits while it draws, and puts them back, also after a refusal', function () {
    $resources = [Imagick::RESOURCETYPE_MEMORY, Imagick::RESOURCETYPE_MAP, Imagick::RESOURCETYPE_DISK];
    $limits = fn (): array => array_map(Imagick::getResourceLimit(...), $resources);
    $server = $limits();
    try {
        array_map(Imagick::setResourceLimit(...), $resources, [600_000_000, 700_000_000, 800_000_000]);
        $before = $limits();
        $during = [];
        (new ReflectionMethod(ProofFiles::class, 'limited'))->invoke(new ProofFiles, function () use ($limits, &$during): string {
            $during = $limits();

            return '';
        });
        expect(max($during))->toBeLessThanOrEqual(512 * 1024 * 1024)->and($during[2])->toEqual(0)->and($limits())->toBe($before);

        expect(proofError('Imagick', ProofImages::image('jpeg', 1000, 1000)))->toBeNull()->and($limits())->toBe($before)
            ->and(proofError('Imagick', substr(ProofImages::plainPng(300, 300), 0, 45)))->not->toBeNull()->and($limits())->toBe($before);

        // Where the memory is too small for a picture, the server would unpack it on the disk.
        array_map(Imagick::setResourceLimit(...), $resources, [1_000_000, 1_000_000, 800_000_000]);
        expect(proofError('Imagick', ProofImages::image('jpeg', 1000, 1000)))->toBe(__('commerce::payments.confirm.proof_invalid_image'));
    } finally {
        array_map(Imagick::setResourceLimit(...), $resources, $server);
    }
})->skip(! extension_loaded('imagick'), 'Needs Imagick.');

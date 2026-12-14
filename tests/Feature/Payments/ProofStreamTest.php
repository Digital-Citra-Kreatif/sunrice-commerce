<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Storage;
use Sunrice\Commerce\Payments\Models\PaymentConfirmation;

/*
 * Payment proofs reach staff on restricted hosting too (0.6.141): RunCloud and others disable fpassthru(), which
 * Laravel's Storage::response()/download() use, so Commerce streams through Support\FileStream instead. Bytes and
 * headers are what they were: COM-014's sandbox and nosniff, a PDF as a download unless ?view=1.
 */

beforeEach(function () {
    checkoutStore();
    Storage::fake('local');
    $this->order = makeOrder();
    actingAsUserWith(['commerce.payments.verify']);
});

function proofOf(string $path, string $bytes): PaymentConfirmation
{
    Storage::disk('local')->put($path, $bytes);

    return PaymentConfirmation::query()->create([
        'order_id' => test()->order->id, 'sender_name' => 'Rina', 'amount' => 1000,
        'proof_disk' => 'local', 'proof_path' => $path, 'status' => 'submitted',
    ]);
}

it('sends an image proof byte for byte, inline, sandboxed', function () {
    $png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==');
    $proof = proofOf('commerce/proofs/1/transfer.png', $png);

    $response = $this->get("/admin/commerce/confirmations/{$proof->id}/proof")->assertOk();
    expect($response->streamedContent())->toBe($png)
        ->and($response->headers->get('Content-Type'))->toBe('image/png')
        ->and($response->headers->get('Content-Length'))->toBe((string) strlen($png))
        ->and($response->headers->get('Content-Disposition'))->toBe('inline; filename=transfer.png')
        ->and($response->headers->get('Content-Security-Policy'))->toBe("sandbox; default-src 'none'; img-src 'self'")
        ->and($response->headers->get('X-Content-Type-Options'))->toBe('nosniff');
});

it('sends a PDF proof byte for byte, as a download, or inline with ?view=1, sandboxed either way', function () {
    $pdf = "%PDF-1.4\n".random_bytes(300_000)."\n%%EOF";
    $proof = proofOf('commerce/proofs/1/bukti.pdf', $pdf);

    foreach (['' => 'attachment', '?view=1' => 'inline'] as $query => $disposition) {
        $response = $this->get("/admin/commerce/confirmations/{$proof->id}/proof{$query}")->assertOk();
        expect($response->streamedContent())->toBe($pdf)
            ->and($response->headers->get('Content-Type'))->toBe('application/pdf')
            ->and($response->headers->get('Content-Length'))->toBe((string) strlen($pdf))
            ->and($response->headers->get('Content-Disposition'))->toBe("{$disposition}; filename=bukti.pdf")
            ->and($response->headers->get('Content-Security-Policy'))->toBe('sandbox')
            ->and($response->headers->get('X-Content-Type-Options'))->toBe('nosniff');
    }
});

it('answers 404 for a proof whose file is gone, and keeps proofs to staff who verify payments', function () {
    $proof = proofOf('commerce/proofs/1/gone.pdf', '%PDF-1.4');
    Storage::disk('local')->delete('commerce/proofs/1/gone.pdf');
    $this->get("/admin/commerce/confirmations/{$proof->id}/proof")->assertNotFound();

    $kept = proofOf('commerce/proofs/1/kept.pdf', '%PDF-1.4');
    actingAsUserWith(['commerce.orders.view'], 'viewer@example.com');
    $this->get("/admin/commerce/confirmations/{$kept->id}/proof")->assertForbidden();
});

it('never streams with fpassthru or the Storage response helpers that use it', function () {
    $offenders = [];
    $files = new RecursiveIteratorIterator(new RecursiveDirectoryIterator(dirname(__DIR__, 3).'/src', FilesystemIterator::SKIP_DOTS));
    foreach ($files as $file) {
        if ($file->getExtension() !== 'php') {
            continue;
        }
        $code = (string) file_get_contents($file->getPathname());
        // Comments may name them; code may not.
        $code = implode('', array_map(fn ($t) => is_array($t) && in_array($t[0], [T_COMMENT, T_DOC_COMMENT], true) ? '' : (is_array($t) ? $t[1] : $t), token_get_all($code)));
        if (preg_match('/\bfpassthru\s*\(|(?:disk\([^)]*\)|\$disk|Storage::[a-z]+\([^)]*\))\s*->\s*(?:download|response|serve)\s*\(|response\(\)\s*->\s*download\s*\(/i', $code) === 1) {
            $offenders[] = str_replace(dirname(__DIR__, 3).'/', '', $file->getPathname());
        }
    }

    expect($offenders)->toBe([]);
});

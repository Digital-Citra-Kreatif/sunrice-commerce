<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Support;

use Illuminate\Contracts\Filesystem\Filesystem;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\HeaderUtils;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Sends a file from a storage disk to the browser without fpassthru() (0.6.141).
 *
 * Laravel's Storage::response() and download() stream with fpassthru(), which restricted hosting (RunCloud's default
 * PHP, for one) disables, so payment proofs and digital downloads failed there. This is the one code path Commerce
 * uses instead: the disk's readStream() copied into php://output with stream_copy_to_stream(), so a large file is
 * never held in memory. Callers check access and that the file exists first; the headers are the same as Laravel's
 * (Content-Type, Content-Length, Content-Disposition with an ASCII fallback name) plus the caller's own.
 */
final class FileStream
{
    /**
     * @param  array<string, string>  $headers  Sent as given; Content-Type, Content-Length and Content-Disposition
     *                                          are filled in when missing.
     * @param  'inline'|'attachment'  $disposition
     */
    public static function response(Filesystem $disk, string $path, ?string $name = null, array $headers = [], string $disposition = 'inline'): StreamedResponse
    {
        $headers['Content-Type'] ??= ($disk instanceof FilesystemAdapter ? $disk->mimeType($path) : false) ?: 'application/octet-stream';
        $headers['Content-Length'] ??= (string) $disk->size($path);
        if (! array_key_exists('Content-Disposition', $headers)) {
            $filename = $name ?? basename($path);
            $fallback = str_replace('%', '', Str::ascii($filename));
            $headers['Content-Disposition'] = HeaderUtils::makeDisposition($disposition, $filename, $fallback !== '' ? $fallback : str_repeat('_', mb_strlen($filename)));
        }

        $response = new StreamedResponse(static function () use ($disk, $path): void {
            $in = $disk->readStream($path);
            if (! is_resource($in)) {
                return;
            }
            $out = fopen('php://output', 'wb');
            try {
                if (is_resource($out)) {
                    stream_copy_to_stream($in, $out);
                }
            } finally {
                fclose($in);
                if (is_resource($out)) {
                    fclose($out);
                }
            }
        });
        $response->headers->replace($headers);

        return $response;
    }

    /**
     * A download (Content-Disposition: attachment).
     *
     * @param  array<string, string>  $headers
     */
    public static function download(Filesystem $disk, string $path, ?string $name = null, array $headers = []): StreamedResponse
    {
        return self::response($disk, $path, $name, $headers, 'attachment');
    }
}

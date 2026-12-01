<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Admin;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Sunrice\Commerce\Catalog\Models\DownloadFile;

/**
 * POST commerce/api/downloads — a digital product's file, stored on the
 * private downloads disk as an unattached row; publishing the product
 * attaches it (ProductProjector).
 */
class DownloadUploadController extends Controller
{
    /** @var list<string> */
    private const BLOCKED_EXTENSIONS = [
        'php', 'phtml', 'phar', 'php3', 'php4', 'php5', 'php7', 'php8',
        'html', 'htm', 'xhtml', 'svg', 'svgz', 'js', 'mjs', 'cjs',
        'exe', 'dll', 'sh', 'bash', 'bat', 'cmd', 'ps1', 'jsp', 'asp', 'aspx', 'cgi', 'pl', 'py', 'rb',
    ];

    /** @var list<string> */
    private const BLOCKED_MIMES = [
        'text/html', 'application/xhtml+xml', 'image/svg+xml',
        'application/x-php', 'text/x-php', 'application/x-httpd-php',
        'application/javascript', 'text/javascript',
    ];

    public function __invoke(Request $request): JsonResponse
    {
        $this->authorizeFeature('digital');
        abort_unless($request->user()->can('sunrice.media.upload') || $request->user()->can('commerce.inventory.adjust'), 403);
        $request->validate(['file' => ['required', 'file', 'max:'.((int) config('commerce.downloads.max_upload_mb', 512) * 1024)]]);

        $file = $request->file('file');
        $disk = (string) config('commerce.downloads.disk', 'local');
        abort_if($disk === 'public' || config("filesystems.disks.{$disk}.visibility") === 'public', 500, 'Digital downloads require a private filesystem disk.');

        $clientExt = strtolower((string) pathinfo($file->getClientOriginalName(), PATHINFO_EXTENSION));
        $guessedExt = strtolower((string) ($file->guessExtension() ?? ''));
        $mime = strtolower((string) ($file->getMimeType() ?? ''));
        if (in_array($clientExt, self::BLOCKED_EXTENSIONS, true) || in_array($guessedExt, self::BLOCKED_EXTENSIONS, true) || in_array($mime, self::BLOCKED_MIMES, true)) {
            throw ValidationException::withMessages(['file' => 'This file type is not allowed for digital downloads.']);
        }

        $ext = preg_replace('/[^a-z0-9]/', '', $guessedExt !== '' ? $guessedExt : $clientExt) ?: 'bin';
        $safeFilename = trim((string) preg_replace('/["\r\n\\\\\/\x00-\x1F\x7F]+/', '_', $file->getClientOriginalName())) ?: ('download.'.$ext);
        $path = $file->storeAs('commerce/downloads/'.now()->format('Y/m'), Str::random(40).'.'.$ext, ['disk' => $disk]);

        $row = DownloadFile::query()->create([
            'type' => 'file',
            'name' => pathinfo($safeFilename, PATHINFO_FILENAME) ?: 'download',
            'disk' => $disk,
            'path' => $path,
            'filename' => $safeFilename,
            'mime_type' => $file->getMimeType(),
            'size' => $file->getSize(),
            'uploaded_by' => $request->user()->getAuthIdentifier(),
            'attached' => false,
        ]);

        return response()->json(['data' => ['id' => $row->id, 'filename' => $row->filename, 'size' => $row->size]], 201);
    }
}

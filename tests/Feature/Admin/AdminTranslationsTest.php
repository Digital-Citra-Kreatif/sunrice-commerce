<?php

declare(strict_types=1);

use Sunrice\Admin\Actions\Preferences\SetPanelLanguage;
use Sunrice\Admin\Support\PanelLocale;
use Sunrice\Commerce\Admin\AdminWords;
use Sunrice\Commerce\Analytics\Period;
use Sunrice\Commerce\Analytics\Reports\Reports;
use Sunrice\Commerce\Analytics\Stats;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Features\Actions\ToggleFeature;
use Sunrice\Commerce\Features\FeatureRegistry;
use Sunrice\Commerce\Features\Features;
use Sunrice\Commerce\Marketing\SmartTags;
use Sunrice\Commerce\Notifications\Emails;
use Sunrice\Commerce\Permissions\CommercePermissions;

/*
 * The Shop admin speaks the user's panel language (Sunrice Admin's
 * mechanism: English in code, Laravel JSON lines in resources/lang/{code}.json).
 * Every English word the admin shows has an Indonesian line in
 * resources/lang/id.json: the words found in the code (t('…') in the admin
 * bundle, __('…') and the panel's definitions in PHP) and the words every
 * Shop page sends (its props' labels, help, titles, options…, crawled in
 * English). A missing line fails with the word and where it was found.
 */

/** @return array<string, string> the Indonesian lines */
function indonesianAdminLines(): array
{
    $lines = json_decode((string) file_get_contents(dirname(__DIR__, 3).'/resources/lang/id.json'), true, flags: JSON_THROW_ON_ERROR);

    return is_array($lines) ? $lines : [];
}

/** Text that is a word to translate, not a code, an address or a namespaced key. */
function isAdminWord(string $text): bool
{
    $text = trim($text);
    if ($text === '' || preg_match('/[A-Za-z]{2}/', $text) !== 1) {
        return false;
    }
    if (! str_contains($text, ' ') && (str_contains($text, '/') || str_contains($text, '::') || str_contains($text, '_') || preg_match('/^[a-z]+(\.[a-z_]+)+$/', $text) === 1)) {
        return false;
    }

    // Lowercase single tokens are keys and codes ("percent", "kg"), not labels.
    return str_contains($text, ' ') || preg_match('/^[A-Z(]/', $text) === 1 || str_starts_with($text, ':');
}

/** @return list<string> files under the directory with these extensions */
function adminTranslatableFiles(string $directory, array $extensions): array
{
    $files = [];
    foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator($directory, FilesystemIterator::SKIP_DOTS)) as $file) {
        if ($file instanceof SplFileInfo && in_array($file->getExtension(), $extensions, true)) {
            $files[] = $file->getPathname();
        }
    }
    sort($files);

    return $files;
}

/** @return array<string, string> word => where it was found, from the code */
function adminCodeWords(): array
{
    $root = dirname(__DIR__, 3);
    $words = [];
    $q = "'((?:[^'\\\\]|\\\\.)*)'";
    $php = [
        "/(?<![\\w>:])__\\(\\s*{$q}/",
        "/trans_choice\\(\\s*{$q}/",
        // __($condition ? 'One sentence' : 'Another')
        "/(?<![\\w>:])__\\(\\s*[^'();]*?\\?\\s*{$q}\\s*:\\s*{$q}/",
        "/(?:->with|->withErrors)\\(\\s*'(?:success|error)',\\s*{$q}\\s*\\)/",
        "/new Column\\(\\s*'[^']*',\\s*{$q}/",
        "/NavigationItem::make\\([^)]*\\)->label\\(\\s*{$q}/",
        "/self::item\\(\\s*'[^']*',\\s*{$q}/",
        "/->submitLabel\\(\\s*{$q}/",
        // Report columns and summary figures: self::column('units', 'Units sold', 'count'), 'units' => ['Units sold', 'count'].
        "/self::column\\(\\s*'[^']*',\\s*{$q}/",
        "/=>\\s*\\[\\s*{$q},\\s*'(?:money|count|percent|number)'\\s*\\]/",
        '/public (?:static )?function (?:label|description|title|group)\\(\\): \\??string\\s*\\{\\s*return '.$q.';/',
        "/'(?:".implode('|', AdminWords::WORD_KEYS).")' => {$q}\\s*[,\\]\\)]/",
    ];
    $scoped = fn (string $file): bool => preg_match('#/src/(Storefront|View|Mcp|Console|Feeds|Seo|Http/Controllers/(Storefront|Account|Api))/#', $file) !== 1
        && ! str_ends_with($file, '/Catalog/Actions/ScaffoldStore.php');
    foreach (adminTranslatableFiles("{$root}/src", ['php']) as $file) {
        if (! $scoped($file)) {
            continue;
        }
        $code = (string) file_get_contents($file);
        foreach ($php as $pattern) {
            preg_match_all($pattern, $code, $matches);
            foreach (array_merge(...array_slice($matches, 1)) as $raw) {
                $word = str_replace(["\\'", '\\\\'], ["'", '\\'], $raw);
                // A choice line ("…|…") is one key.
                if (isAdminWord($word)) {
                    $words[$word] ??= str_replace("{$root}/", '', $file);
                }
            }
        }
    }
    // Labels kept in PHP lists and said with t(label) in the bundle.
    foreach (Period::PRESETS as $label) {
        $words[$label] ??= 'src/Analytics/Period.php';
    }
    foreach (Stats::KPIS as [$label]) {
        $words[$label] ??= 'src/Analytics/Stats.php';
    }
    foreach (SmartTags::all() as $description) {
        $words[$description] ??= 'src/Marketing/SmartTags.php';
    }
    // Sunrice Admin says permission labels and groups with __() on the Roles screen.
    foreach (CommercePermissions::all() as [$label, $group]) {
        $words[$label] ??= 'src/Permissions/CommercePermissions.php';
        $words[$group] ??= 'src/Permissions/CommercePermissions.php';
    }
    foreach (app(Emails::class)->all() as $email) {
        $words[$email->label] ??= 'src/Notifications/Emails.php';
    }
    $ts = ["/(?<![\\w.])t\\(\\s*'((?:[^'\\\\]|\\\\.)*)'/", '/(?<![\\w.])t\\(\\s*"((?:[^"\\\\]|\\\\.)*)"/',
        "/(?<![\\w.])t\\(\\s*[^'();]*?\\?\\s*'((?:[^'\\\\]|\\\\.)*)'\\s*:\\s*'((?:[^'\\\\]|\\\\.)*)'/"];
    foreach (adminTranslatableFiles("{$root}/resources/js/admin", ['ts', 'tsx']) as $file) {
        $code = (string) file_get_contents($file);
        foreach ($ts as $pattern) {
            preg_match_all($pattern, $code, $matches);
            foreach (array_merge(...array_slice($matches, 1)) as $raw) {
                $word = stripcslashes($raw);
                if (isAdminWord($word)) {
                    $words[$word] ??= str_replace("{$root}/", '', $file);
                }
            }
        }
    }
    ksort($words);

    return $words;
}

/**
 * The words a page's props carry (AdminWords::WORD_KEYS, not under its
 * DATA_KEYS), and the admin addresses it links to.
 *
 * @param  array<array-key, mixed>  $props
 * @param  array<string, string>  $words
 * @param  list<string>  $links
 */
function collectAdminWords(array $props, string $url, array &$words, array &$links): void
{
    // A country's name is said by the regions' own names (Countries::name() in the panel's language).
    $country = is_string($props['value'] ?? null) && preg_match('/^[A-Z]{2}$/', $props['value']) === 1;
    foreach ($props as $key => $value) {
        if ($country && $key === 'label') {
            continue;
        }
        if (is_string($key) && in_array($key, AdminWords::DATA_KEYS, true) && ! in_array($key, ['href', 'url'], true)) {
            continue;
        }
        if (is_array($value)) {
            if (is_string($key) && in_array($key, AdminWords::WORD_KEYS, true) && array_is_list($value)) {
                foreach ($value as $item) {
                    if (is_string($item) && isAdminWord($item)) {
                        $words[$item] ??= $url;
                    }
                }
            }
            collectAdminWords($value, $url, $words, $links);
        } elseif (is_string($value)) {
            // "Bank transfer (bank_transfer)": the label, then its code.
            $value = (string) preg_replace('/ \((?:[a-z0-9_.]+|[A-Z]{2})\)$/', '', $value);
            if (is_string($key) && in_array($key, AdminWords::WORD_KEYS, true) && isAdminWord($value)) {
                $words[$value] ??= $url;
            }
            if (preg_match('#^(?:/admin/)?(commerce(?:/[\w./-]*)?)(?:\?.*)?$#', $value, $m) === 1) {
                $links[] = '/admin/'.$m[1];
            }
        }
    }
}

/** @return array<string, string> word => the page it was found on, crawling the Shop admin in English */
function adminPageWords(): array
{
    $skip = '#/(api|export|codes\.csv|packing-slips|preview|documents|proof|history)(/|$)|\.csv$#';
    $queue = ['/admin/commerce', '/admin/commerce/vouchers/create?automatic=1', '/admin/commerce/marketing/automations/create', '/admin/commerce/marketing/campaigns/create'];
    // Every report, whether or not a page links to it (Promotions, Stock, Customers…).
    foreach (array_keys(app(Reports::class)->available()) as $report) {
        $queue[] = "/admin/commerce/reports/{$report}";
    }
    $seen = [];
    $words = [];
    while ($queue !== [] && count($seen) < 140) {
        $url = array_shift($queue);
        if (isset($seen[$url]) || preg_match($skip, $url) === 1) {
            continue;
        }
        $seen[$url] = true;
        $response = test()->get($url);
        if ($response->getStatusCode() !== 200 || ! is_array($page = $response->viewData('page'))) {
            continue;
        }
        $links = [];
        // The page's own props: the panel's (navigation, flash…) are the panel's words.
        $props = array_diff_key((array) ($page['props'] ?? []), array_flip(['sunrice', 'auth', 'flash', 'errors', 'navigation', 'commerce']));
        collectAdminWords($props, $url, $words, $links);
        foreach (array_unique($links) as $link) {
            $queue[] = $link;
        }
    }
    expect(count($seen))->toBeGreaterThan(30);

    return $words;
}

beforeEach(function () {
    app(ScaffoldStore::class)->handle();
    foreach (app(FeatureRegistry::class)->all() as $feature) {
        rescue(fn () => app(ToggleFeature::class)->handle($feature->key, true), report: false);
    }
    app(Features::class)->flush();
});

it('has an Indonesian line for every word in the Shop admin\'s code', function () {
    $words = adminCodeWords();
    expect(count($words))->toBeGreaterThan(800);

    $missing = array_diff_key($words, indonesianAdminLines());

    expect($missing)->toBe([]);
});

it('has an Indonesian line for every word the Shop admin\'s pages send', function () {
    actingAsSuperAdmin();
    $words = adminPageWords();

    // Sentences made with placeholders (__('Email: :name', …)) match their line's pattern.
    $patterns = array_map(fn (string $line): string => '/^'.preg_replace('/:[a-zA-Z_]+/', '.+', str_replace('\:', ':', preg_quote($line, '/'))).'$/su',
        array_values(array_filter(array_keys(indonesianAdminLines()), fn (string $line): bool => preg_match('/:[a-zA-Z_]+/', $line) === 1)));
    $missing = array_filter(array_diff_key($words, indonesianAdminLines()), fn (string $url, string $word): bool => ! str_contains($word, '&laquo;') && ! str_contains($word, '&raquo;')
        && array_filter($patterns, fn (string $pattern): bool => preg_match($pattern, $word) === 1) === [], ARRAY_FILTER_USE_BOTH);

    expect($missing)->toBe([]);
});

it('keeps the placeholders in the Indonesian lines', function () {
    $broken = [];
    foreach (indonesianAdminLines() as $english => $indonesian) {
        preg_match_all('/:[a-zA-Z_]+/', (string) $english, $from);
        preg_match_all('/:[a-zA-Z_]+/', (string) $indonesian, $to);
        $normalise = fn (array $names) => array_values(array_unique(array_map('strtolower', $names)));
        if ($normalise($from[0]) != $normalise($to[0]) || trim((string) $indonesian) === '') {
            $broken[] = $english;
        }
    }

    expect($broken)->toBe([]);
});

it('shows the Shop admin in Indonesian to a user whose panel language is Indonesian', function () {
    config(['sunrice-admin.locales' => ['en' => 'English', 'id' => 'Bahasa Indonesia']]);
    $user = actingAsSuperAdmin();
    app(SetPanelLanguage::class)->handle($user, 'id');

    $this->get('/admin/commerce/vouchers')->assertOk()->assertInertia(fn ($page) => $page
        ->where('title', 'Voucher')
        ->where('createLabel', 'Voucher baru')
        ->where('columns.0.label', 'Kode'));
    $this->get('/admin/commerce/vouchers/create')->assertOk()->assertInertia(fn ($page) => $page
        ->where('form.fields.0.label', 'Nama')
        ->where('form.fields', fn ($fields) => $fields->firstWhere('handle', 'description')['label'] === 'Syarat dan ketentuan voucher')
        ->where('form.sections', fn ($sections) => $sections->firstWhere('title', 'Tampilan voucher')['fields'] === ['active', 'show_on_storefront']));
    // The reports' own labels come from the same lines.
    foreach (['products' => 'Jumlah tayangan', 'categories' => 'Jumlah tayangan', 'ctas' => 'Jumlah tayangan', 'stock' => 'Terjual, 30 hari', 'promotions' => null, 'customers' => null] as $report => $label) {
        $response = $this->get("/admin/commerce/reports/{$report}")->assertOk();
        $columns = collect($response->viewData('page')['props'])->dot();
        if ($label !== null) {
            expect($columns->contains($label))->toBeTrue();
        }
        expect($response->viewData('page')['props']['report']['label'])->not->toBe(['products' => 'Products', 'categories' => 'Categories', 'ctas' => 'Calls to action', 'stock' => 'Stock', 'promotions' => 'Promotions', 'customers' => 'Customers'][$report]);
    }
    // A bulk action's confirm dialog words (title + description) are said too.
    $this->get('/admin/commerce/orders')->assertOk()->assertInertia(fn ($page) => $page
        ->where('columns', fn ($columns) => $columns->firstWhere('key', 'number')['label'] === 'Nomor pesanan')
        ->where('bulkActions', fn ($actions) => collect($actions)->firstWhere('key', 'trash')['confirm'] === ['title' => 'Pindahkan pesanan terpilih ke tempat sampah?', 'description' => 'Anda bisa memulihkannya dari tempat sampah.']));
    // The admin bundle reads the same lines (window.sunriceTranslations).
    expect(PanelLocale::dictionary('id'))->toHaveKey('Flash sales', 'Flash sale');

    // English stays the default, unchanged.
    app(SetPanelLanguage::class)->handle($user, 'en');
    session()->flush();
    $this->get('/admin/commerce/vouchers')->assertInertia(fn ($page) => $page->where('title', 'Vouchers')->where('createLabel', 'New voucher'));
});

it('keeps shop-specific meanings out of the shared panel keys', function () {
    expect(array_intersect_key(indonesianAdminLines(), array_flip([
        'Order', 'Order saved.', 'Quote', 'Number', 'Terms', 'Visibility', 'Views', 'Audience', 'View orders',
    ])))->toBe([]);

    expect(PanelLocale::dictionary('id'))->toMatchArray([
        'Order updated.' => 'Pesanan diperbarui.',
        'Price quote' => 'Penawaran harga',
        'Email recipients' => 'Penerima email',
        'View all orders' => 'Lihat semua pesanan',
        'WhatsApp number' => 'Nomor WhatsApp',
        'Marketing emails' => 'Email promosi',
        'View customers' => 'Melihat pelanggan',
    ]);
});

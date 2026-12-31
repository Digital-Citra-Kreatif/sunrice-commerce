<?php

declare(strict_types=1);

use Symfony\Component\Finder\Finder;

it('uses panel choices, checkboxes and date pickers throughout the shop', function () {
    $files = (new Finder)->files()->in(__DIR__.'/../../../resources/js/admin')->name('*.tsx');

    foreach ($files as $file) {
        expect($file->getContents())->not->toMatch('/<select\b|type="(?:date|datetime-local|checkbox)"/');
    }

    expect(file_get_contents(__DIR__.'/../../../resources/js/admin/fields/DateTimeRangeField.tsx'))
        ->toContain('withTime', 'fromLocal(', 'toLocal(');
});

it('keeps primary actions and back links in page headers', function () {
    $admin = __DIR__.'/../../../resources/js/admin/';
    foreach (['Orders/Editor', 'Marketing/Editor', 'Customers/Show', 'Loyalty/Show'] as $page) {
        expect(file_get_contents($admin."pages/{$page}.tsx"))->toContain('primary={', 'back={{', '<Saving />');
    }
    foreach (['Reports/Show', 'Loyalty/Section', 'Dashboard', 'Confirmations/Index'] as $page) {
        expect(file_get_contents($admin."pages/{$page}.tsx"))->toContain('<ui.TabsList', '<ui.TabsTrigger');
    }
    expect(file_get_contents($admin.'fields/index.ts'))->toContain('ui.Skeleton')
        ->and(file_get_contents($admin.'pages/Products/Import.tsx'))->toContain('changing.length > 0 &&', '<Card>', 'back={{')
        ->and(file_get_contents($admin.'pages/Reports/Show.tsx'))->toContain('cm:grid-cols-2');
});

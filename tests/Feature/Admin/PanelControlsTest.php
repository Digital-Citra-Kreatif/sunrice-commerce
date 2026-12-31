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

<?php

declare(strict_types=1);

use Sunrice\Commerce\Catalog\HtmlTables;

it('drops table columns that are empty in every row, header included', function () {
    $html = '<p>Measured flat.</p><table><thead><tr><th>Size</th><th>W × D × H</th><th>Notes</th></tr></thead>'
        .'<tbody><tr><td>2-Seater</td><td>180 × 92 × 74 cm</td><td> </td></tr><tr><td>3-Seater</td><td>220 × 92 × 74 cm</td><td>&nbsp;</td></tr></tbody></table>';

    $result = HtmlTables::withoutEmptyColumns($html);

    expect($result)->toContain('<p>Measured flat.</p>')
        ->toContain('<th>W × D × H</th>')->toContain('<td>220 × 92 × 74 cm</td>')
        ->not->toContain('Notes')
        ->and(substr_count($result, '<td>'))->toBe(4);
});

it('keeps columns with any content, images or row headers', function () {
    $html = '<table><tr><th>Size</th><th>Notes</th><th>Photo</th></tr>'
        .'<tr><th>S</th><td></td><td><img src="/s.jpg" alt="S"></td></tr><tr><th>M</th><td>Slim fit</td><td></td></tr></table>';

    expect(HtmlTables::withoutEmptyColumns($html))->toBe($html);
});

it('leaves HTML without tables, merged cells or a fully empty table untouched', function (string $html) {
    expect(HtmlTables::withoutEmptyColumns($html))->toBe($html);
})->with([
    'no table' => '<p>Hand wash<br/>cold.</p>',
    'merged cells' => '<table><tr><th colspan="2">Size</th></tr><tr><td>S</td><td></td></tr></table>',
    'all empty' => '<table><tr><th>A</th></tr><tr><td></td></tr></table>',
    'nothing empty' => '<table><tr><th>A</th><th>B</th></tr><tr><td>1</td><td>2</td></tr></table>',
]);

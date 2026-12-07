import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// 0.6.86: the listing's list view rows (partials.product-table, .commerce-product-row).
const css = readFileSync(new URL('../../stubs/theme/commerce.css', import.meta.url), 'utf8');
const view = readFileSync(new URL('../../resources/views/storefront/partials/product-table.blade.php', import.meta.url), 'utf8');

test('the row is a grid: photo + text on phones, a right column for price and action from 48rem', () => {
    assert.match(css, /\.commerce-product-row \{ display: grid; grid-template-columns: var\(--commerce-row-image\) minmax\(0, 1fr\);/);
    assert.match(css, /@media \(min-width: 48rem\) \{[^}]*--commerce-row-image: 180px;/);
    assert.match(css, /grid-template-columns: var\(--commerce-row-image\) minmax\(0, 1fr\) var\(--commerce-row-aside\)/);
});

test('phone rules come after the base rules they override', () => {
    const base = css.indexOf('.commerce-product-row__aside { grid-column: 2;');
    const phone = css.indexOf('.commerce-product-row__aside { grid-column: 1 / -1; }');
    assert.ok(base > -1 && phone > base, 'phone aside rule after the base rule');
});

test('the description clamps to two lines and hover underlines only on hover devices', () => {
    assert.match(css, /\.commerce-product-row__excerpt \{[^}]*-webkit-line-clamp: 2;/);
    assert.match(css, /@media \(hover: hover\) \{ \.commerce-product-row__title a:hover/);
});

test('the photo reserves its box and is lazy after the first rows', () => {
    assert.match(view, /width="300" height="300"/);
    assert.match(view, /@if \(\$loop->index > 1\) loading="lazy" @endif/);
    assert.match(view, /srcset="\{\{ \$srcset \}\}" sizes="\(min-width: 48rem\) 180px, 112px"/);
    assert.match(css, /\.commerce-product-row__media \{ display: block; aspect-ratio: 1;/);
});

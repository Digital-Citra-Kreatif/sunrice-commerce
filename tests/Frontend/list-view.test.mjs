import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// 0.6.86: the listing's list view rows (partials.product-table, .commerce-product-row); calmer since 0.6.92.
const css = readFileSync(new URL('../../stubs/theme/commerce.css', import.meta.url), 'utf8');
const view = readFileSync(new URL('../../resources/views/storefront/partials/product-table.blade.php', import.meta.url), 'utf8');

test('the row is a centred grid: photo + text on phones, a right column for price and action from 48rem', () => {
    assert.match(css, /\.commerce-product-row \{ display: grid; grid-template-columns: var\(--commerce-row-image\) minmax\(0, 1fr\);[^}]*align-items: center;/);
    assert.match(css, /@media \(min-width: 48rem\) \{[^}]*--commerce-row-image: 140px;/);
    assert.match(css, /grid-template-columns: var\(--commerce-row-image\) minmax\(0, 1fr\) var\(--commerce-row-aside\)/);
});

test('phone rules come after the base rules they override', () => {
    const base = css.indexOf('.commerce-product-row__aside { grid-column: 2;');
    const phone = css.indexOf('.commerce-product-row__aside { display: contents; }');
    assert.ok(base > -1 && phone > base, 'phone aside rule after the base rule');
    const excerpt = css.indexOf('.commerce-product-row__excerpt { overflow: hidden;');
    const hidden = css.indexOf('.commerce-product-row__excerpt { display: none; }');
    assert.ok(excerpt > -1 && hidden > excerpt, 'phones hide the description after the base rule');
});

test('the description is one line and hover underlines only on hover devices', () => {
    assert.match(css, /\.commerce-product-row__excerpt \{[^}]*white-space: nowrap; text-overflow: ellipsis;/);
    assert.match(css, /@media \(hover: hover\) \{ \.commerce-product-row__title a:hover/);
});

test('the row stays simple: no category, specs, option counts, vouchers or bulk hint', () => {
    for (const gone of ['__category', '__specs', '__options', '__tags', 'optionSummary', 'x-commerce::vouchers', 'partials.bulk-hint', 'partials.badges']) {
        assert.ok(!view.includes(gone), `${gone} is not in the row`);
    }
    // The rating sits inside the name's heading; the sale badge beside the price; the countdown under it.
    assert.match(view, /<h3 class="commerce-product-row__title">.*commerce-product-row__rating/);
    assert.match(view, /commerce-product-row__price">[\s\S]*commerce-badge--sale[\s\S]*partials\.price[\s\S]*partials\.flash-card/);
});

test('the photo reserves its box and is lazy after the first rows', () => {
    assert.match(view, /width="300" height="300"/);
    assert.match(view, /@if \(\$loop->index > 2\) loading="lazy" @endif/);
    assert.match(view, /srcset="\{\{ \$srcset \}\}" sizes="\(min-width: 48rem\) 140px, 112px"/);
    assert.match(css, /\.commerce-product-row__media \{ display: block; aspect-ratio: 1;/);
});

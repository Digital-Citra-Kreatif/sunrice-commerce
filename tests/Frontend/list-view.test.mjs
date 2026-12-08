import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// 0.6.86: the listing's list view rows (partials.product-table, .commerce-product-row); calmer since 0.6.92.
const css = readFileSync(new URL('../../stubs/theme/commerce.css', import.meta.url), 'utf8');
const view = readFileSync(new URL('../../resources/views/storefront/partials/product-table.blade.php', import.meta.url), 'utf8');

test('the row is a centred grid: photo + text; from 48rem the price takes a right column inside the text', () => {
    assert.match(css, /\.commerce-product-row \{ display: grid; grid-template-columns: var\(--commerce-row-image\) minmax\(0, 1fr\);[^}]*align-items: center;/);
    assert.match(css, /@media \(min-width: 48rem\) \{[^}]*--commerce-row-image: 140px;/);
    assert.match(css, /\.commerce-product-row__body \{ display: grid; grid-template-columns: minmax\(0, 1fr\) var\(--commerce-row-aside\);[^}]*row-gap: 0;/);
    // The price sits level with the name (top of the text), not centred against the action.
    assert.match(css, /\.commerce-product-row__aside \{ grid-column: 2; grid-row: 1 \/ span 4; align-self: start;/);
});

test('0.6.94: the action is left under the text, its own width; no heart on rows', () => {
    assert.ok(!/\.commerce-product-row__actions[^{]*\{[^}]*width: 100%/.test(css), 'the action is not full width');
    assert.ok(!view.includes('partials.wishlist-button') && !view.includes('WishlistManager'), 'no wishlist heart in the row');
    // Text, then price, then action, all inside the body (phones read them in this order).
    assert.match(view, /commerce-product-row__body">[\s\S]*commerce-product-row__meta[\s\S]*commerce-product-row__aside[\s\S]*commerce-product-row__actions[\s\S]*<\/div>\s*<\/li>/);
});

test('0.6.94: badge, price and struck price stay on one line when they fit', () => {
    assert.match(css, /\.commerce-product-table \{[^}]*--commerce-row-aside: 280px;/);
    assert.match(css, /\.commerce-product-row__price :is\(\.commerce-price__amount, \.commerce-price__compare\) \{ white-space: nowrap; \}/);
    // A range reads "From …" as on product cards (ProductView::priceLabel('from'), the same lang key).
    assert.match(view, /config\('commerce\.storefront\.list_view\.price', 'from'\)/);
});

test('0.6.101: the price paid is the last item, so it lines up on the right with the other rows', () => {
    // Markup order is badge, struck price, price; the row keeps it (the generic .commerce-price moves the struck
    // price after the price, as grid cards and the product page still show it).
    assert.match(css, /\.commerce-product-row__price \.commerce-price__compare \{ order: 0;/);
    assert.ok(!/\.commerce-product-row[^{]*\.commerce-price__(amount|tax)[^{]*\{[^}]*order:/.test(css), 'nothing moves the price before the struck price');
    assert.match(css, /\.commerce-price del, \.commerce-price \[data-commerce-compare\] \{ order: 2;/);
    // Right-aligned in the price column from 48rem; the countdown stays right-aligned under it.
    assert.match(css, /\.commerce-product-row__aside \{ grid-column: 2;[^}]*align-items: flex-end; text-align: end;/);
    assert.match(css, /\.commerce-product-row__price \{ justify-content: flex-end;/);
    assert.match(view, /commerce-badge--sale[\s\S]*partials\.price/);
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
    assert.match(css, /\.commerce-product-row__media \{ display: block;[^}]*aspect-ratio: 1;/);
});

test('0.6.97: the action is a quiet text link with an icon, not a button, with a 44px tap height that takes no room', () => {
    const rule = css.match(/\.commerce-product-row__action \{([^}]*)\}/)[1];
    for (const part of ['min-block-size: 44px', 'margin: -12px', 'padding: 0 12px', 'border: 0', 'background: none', 'color: var(--commerce-fg)', 'font-size: 13px', 'font-weight: 500', 'text-decoration: none', 'text-underline-offset: 4px']) {
        assert.ok(rule.includes(part), `the text action has ${part}`);
    }
    assert.match(css, /\.commerce-product-row__action:focus-visible \{ text-decoration-line: underline; outline: 2px solid var\(--commerce-fg\); outline-offset: -8px; \}/);
    assert.match(css, /@media \(hover: hover\) \{ \.commerce-product-row__action:hover \{ text-decoration-line: underline; \} \}/);
    // No button classes on the row's actions; icons are decorative (partials.icon is aria-hidden).
    const actions = view.slice(view.indexOf('commerce-product-row__actions'));
    assert.ok(!actions.slice(0, actions.indexOf('</li>')).includes('commerce-button'), 'no commerce-button in the row action');
    assert.equal((actions.match(/class="commerce-product-row__action"/g) || []).length, 3);
    assert.match(actions, /<button type="submit" class="commerce-product-row__action">[\s\S]*'name' => 'plus'/);
    assert.equal((actions.match(/'name' => 'arrow'/g) || []).length, 2);
});

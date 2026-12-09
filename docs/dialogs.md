# Dialogs

Every storefront popup in Commerce uses one shell (since 0.6.30), so the checkout terms, the address
popup, product information and the share sheet look and behave the same. This page describes the
shell, the rule for phones, and how a theme restyles or builds a popup.

## Contents

- [The shell](#the-shell)
- [Phones: full screen or bottom sheet](#phones-full-screen-or-bottom-sheet)
- [The popups Commerce ships](#the-popups-commerce-ships)
- [Long text in a popup](#long-text-in-a-popup)
- [Building a popup](#building-a-popup)
- [Restyling](#restyling)

## The shell

```
┌──────────────────────────────────────┐
│ Title                              × │  header: .commerce-dialog__header (fixed)
├──────────────────────────────────────┤
│                                      │
│ Content, scrolling                   │  body: .commerce-dialog__body (scrolls)
│                                      │
├──────────────────────────────────────┤
│          Cancel   [ Primary action ] │  footer: .commerce-dialog__footer (fixed, optional)
└──────────────────────────────────────┘
```

- **Header**: the title on the left (`--commerce-dialog-title-size`, sentence case), the close ×
  on the right (`.commerce-dialog__close`, a 44px tap target with a 22px icon, lined up with the
  side padding). The header is at least `--commerce-dialog-header-height` tall.
- **Body**: scrolls between the header and the footer (`overscroll-behavior: contain`, so the
  page behind doesn't move). Side padding `--commerce-dialog-pad` (16px on phones, 24px wider).
- **Footer** (optional): the actions on the right, the primary one last. A single button (Close
  under read-only text) takes the full width. On phones two buttons share one row: Cancel at its
  own width and the primary one taking the rest.
- **Closing**: the ×, Escape, and a tap on the backdrop. Read-only popups use
  `<form method="dialog">` buttons, so closing needs no script. Focus goes back to what opened it.
- **Confirmations** (remove a cart line, cancel an order) are the one exception: a title, a line of
  context and Cancel + the action, with no × (Cancel does that job).

## Phones: full screen or bottom sheet

One rule under 600px:

| Content | Phones | Wider screens |
| --- | --- | --- |
| A form or long text to read through (address, terms, all reviews) | Full screen, square, no border | Centred panel |
| Reference content opened from the product page (product information, size guide) | Compact centred card (`.commerce-dialog--compact`) sized to its content; the body scrolls inside when it's taller than the screen | Centred panel |
| Short content (share a wishlist, the voucher list) | Bottom sheet (`.commerce-dialog--sheet`, top corners `--commerce-sheet-radius`) | Centred panel |
| A confirmation (remove from cart, cancel order) | Bottom sheet, Cancel + action in one row | Small centred box |

Full-screen popups keep the footer above the home indicator (`env(safe-area-inset-bottom)`).

Product information and the size guide are short reference content the shopper glances at and closes:
full screen left a size table of a few rows floating on an empty page, so since 0.6.36 they are the
compact card again (the look before 0.6.30), with the shell's header (title left, × right), the
store's radius and shadow, and a backdrop tap to close. A long information block still works: the
card stops 24px from the screen's edges and its body scrolls.

## The popups Commerce ships

| Popup | View | Classes | Phones |
| --- | --- | --- | --- |
| Checkout terms | `checkout.terms-dialog` | `commerce-checkout-address-dialog commerce-checkout-terms-dialog` + shell header/footer | Full screen |
| Address (checkout and My Account) | `partials.address-dialog` | `commerce-checkout-address-dialog commerce-address-dialog` + shell header/footer | Full screen |
| Product information / size guide | `product.information-block` (`<x-commerce::dialog>`) | `commerce-dialog commerce-dialog--compact` | Compact card |
| All reviews | `partials.reviews-dialog` | `commerce-dialog commerce-reviews-dialog` | Full screen |
| Vouchers | `partials.vouchers` | `commerce-dialog commerce-dialog--sheet commerce-vouchers__dialog` | Bottom sheet |
| Wishlist share | `partials.wishlist-share` | `commerce-dialog commerce-dialog--sheet commerce-wishlist-share__dialog` | Bottom sheet |
| Remove from cart | `cart.remove-dialog` | `commerce-cart__remove-dialog` | Bottom sheet |
| Cancel order | `partials.order-cancel` | `commerce-cart__remove-dialog` | Bottom sheet |

The terms body arrives with its links already set to open in a new tab (`Support\DialogLinks::newTab()`, 0.6.124): use it for any other legal text you show in a popup.

The photo lightbox is not a popup in this sense: it has its own dark full-screen design.

## Long text in a popup

CMS text inside any popup (`.commerce-prose` within `.commerce-dialog` or
`.commerce-checkout-address-dialog`) reads as a document, not as a page section:

- body text `--commerce-dialog-prose-size` (14.5px) at `--commerce-dialog-prose-line` (1.6);
- headings (`h1`–`h6`) sentence case at `--commerce-dialog-heading-size` (15px), weight 600,
  22px above and 6px below, never the store's spaced-capitals heading style;
- 10px between paragraphs and lists, no margin before the first block or after the last;
- links underlined.

## Building a popup

Use the component; it brings the shell and the behaviour (`commerce.js` opens it from any
`data-commerce-dialog-open="{id}"` trigger, keeps focus inside and closes it on the backdrop):

```blade
<button type="button" data-commerce-dialog-open="care-dialog" hidden>Care guide</button>

<x-commerce::dialog id="care-dialog" title="Care guide">
    <div class="commerce-prose">{!! $html !!}</div>

    <x-slot:footer>
        <form method="dialog"><button class="commerce-button commerce-button--primary">Close</button></form>
    </x-slot:footer>
</x-commerce::dialog>
```

Add `class="commerce-dialog--sheet"` for short content that should be a bottom sheet on phones, or
`class="commerce-dialog--compact"` for reference content that should stay a card sized to its content.
Without JavaScript, pair it with a `<details data-commerce-dialog-fallback="care-dialog">` holding
`data-commerce-dialog-content`, as `product.information-block` does: the script moves that content
into the popup and hides the fallback.

A popup of your own markup gets the same look from the classes alone:

```blade
<dialog class="commerce-dialog" id="my-dialog" aria-labelledby="my-dialog-title">
    <header class="commerce-dialog__header">
        <h2 id="my-dialog-title">Title</h2>
        <form method="dialog"><button class="commerce-dialog__close" aria-label="Close">×</button></form>
    </header>
    <div class="commerce-dialog__body">…</div>
    <footer class="commerce-dialog__footer">…</footer>
</dialog>
```

## Restyling

Set the tokens in the theme's CSS rather than overriding the views:

```css
:root {
    --commerce-dialog-radius: 20px;              /* centred popups on wider screens */
    --commerce-dialog-shadow: 0 24px 60px rgb(22 20 18 / .2);
    --commerce-sheet-radius: 20px;               /* bottom sheets on phones */
    --commerce-dialog-title-weight: 600;
    --commerce-dialog-prose-color: #4a4844;
}
```

| Token | Default |
| --- | --- |
| `--commerce-dialog-pad` | `16px`, `24px` from 600px |
| `--commerce-dialog-header-height` | `56px`, `64px` from 600px |
| `--commerce-dialog-title-size`, `--commerce-dialog-title-weight` | `18px`, `700` |
| `--commerce-dialog-close-size` | `44px` |
| `--commerce-dialog-radius`, `--commerce-dialog-shadow` | `0px`, `none` |
| `--commerce-sheet-radius` | `12px` |
| `--commerce-dialog-prose-size`, `--commerce-dialog-prose-line`, `--commerce-dialog-prose-color` | `14.5px`, `1.6`, `var(--commerce-fg)` |
| `--commerce-dialog-heading-size`, `--commerce-dialog-heading-weight` | `15px`, `600` |
| `--commerce-backdrop` | `rgb(0 0 0 / .4)` |

Overriding `checkout.terms-dialog` or `partials.address-dialog` is rarely needed now; if you do,
keep the shell classes, `data-commerce-terms-dialog` / `data-commerce-address-dialog` and the
`<form method="dialog">` close buttons.

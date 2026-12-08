<?php

declare(strict_types=1);

use Illuminate\Mail\Markdown;
use Sunrice\Commerce\Cart\LineSummary;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Notifications\StoreEmail;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\Models\OrderItem;
use Sunrice\Commerce\Orders\OrderLines;
use Sunrice\Commerce\Pricing\CalcLine;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Support\MoneyFormatter;

beforeEach(function () {
    $this->mug = checkoutStore();
    app(StoreSettings::class)->saveSection('general', ['name' => 'Toko Sunrice', 'email' => 'toko@example.com']);
});

/** The email's HTML with entities, no-break spaces and the options' no-wrap spans flattened, to read its words. */
function emailText(string $html): string
{
    // (The CSS inliner breaks lines around the spans; the summary itself is written on one line.)
    $html = (string) preg_replace(['~\s*\R\s*~', '~<span style="[^"]*white-space: ?nowrap;?[^"]*">([^<]*)</span>~'], ['', '$1'], $html);

    return str_replace("\u{00A0}", ' ', html_entity_decode($html));
}

/** An order as PlaceOrder stores one: a split flash sale line (two items), variants with options and a set. */
function linesOrder(): Order
{
    // Real variants only where the database checks them (MySQL/PostgreSQL foreign keys): the split pair.
    $mug = Variant::query()->firstOrFail()->id;
    $order = Order::query()->create([
        'number' => 'ORD-LINES-1', 'order_key' => 'lines-'.uniqid(), 'status' => 'processing', 'payment_status' => 'paid',
        'fulfillment_status' => 'unfulfilled', 'email' => 'rina@example.test', 'customer_name' => 'Rina', 'currency' => 'IDR', 'locale' => 'id',
        'shipping_method' => ['label' => 'Kurir toko'], 'subtotal' => 49880000, 'shipping_total' => 0, 'total' => 49880000, 'placed_at' => now(),
    ]);
    $item = fn (array $a) => OrderItem::query()->create([
        'order_id' => $order->id, 'unit_price' => 0, 'regular_unit_price' => 0, 'subtotal' => 0, 'total' => 0, 'quantity' => 1, ...$a,
    ]);
    $item(['variant_id' => $mug, 'name' => 'Bumi Reading Armchair', 'variant_title' => 'Sage Linen', 'unit_price' => 4200000, 'subtotal' => 4200000,
        'price_source' => ['type' => 'flash_sale', 'id' => 5, 'label' => 'Bedroom Flash Sale'], 'flash_sale_item_id' => null]);
    $item(['variant_id' => $mug, 'name' => 'Bumi Reading Armchair', 'variant_title' => 'Sage Linen', 'unit_price' => 5250000, 'subtotal' => 5250000,
        'price_source' => ['type' => 'base']]);
    $item(['name' => 'Nusa Fluted Sideboard', 'variant_title' => 'Smoked Teak / 200 cm', 'unit_price' => 10900000, 'subtotal' => 10900000,
        'price_source' => ['type' => 'base']]);
    $set = $item(['name' => 'Senja Living Set', 'quantity' => 2, 'unit_price' => 14765000, 'subtotal' => 29530000,
        'price_source' => ['type' => 'base'], 'meta' => ['line' => ['bundle' => [1]]]]);
    $item(['parent_id' => $set->id, 'name' => 'Senja Sofa', 'variant_title' => 'Oatmeal Linen / 2-Seater', 'quantity' => 2]);
    $item(['parent_id' => $set->id, 'name' => 'Lembah Coffee Table', 'variant_title' => 'Travertine', 'quantity' => 2]);

    return $order->fresh();
}

it('puts the variant on its own small line under the name in order emails, never in brackets', function () {
    $html = emailText((string) (new StoreEmail('order_received', linesOrder(), lang: 'en'))->toMail(null)->render());

    expect($html)->toMatch('~<div class="commerce-mail-lines__name"[^>]*>Nusa Fluted Sideboard</div>\s*<div class="commerce-mail-lines__note[^"]*" style="(?=[^"]*font-size: ?13px)(?=[^"]*color: ?#6b6b6b)[^"]*">Smoked Teak / 200 cm</div>~')
        ->not->toContain('(Smoked Teak / 200 cm)')
        ->not->toContain('(Sage Linen)')
        // No layout an email client can't render.
        ->not->toMatch('~display:\s*(flex|grid)~');
});

it('shows a line a flash sale split as one line, labelled like the cart', function () {
    $order = linesOrder();
    $lines = app(OrderLines::class)->for($order);
    expect($lines)->toHaveCount(3)
        ->and([$lines[0]->name, $lines[0]->variant, $lines[0]->sale, $lines[0]->quantity, $lines[0]->subtotal])
        ->toBe(['Bumi Reading Armchair', 'Sage Linen', 'Bedroom Flash Sale', 2, 9450000]);

    $html = emailText((string) (new StoreEmail('order_received', $order, lang: 'en'))->toMail(null)->render());
    expect(substr_count($html, '>Bumi Reading Armchair</div>'))->toBe(1)
        ->and($html)->toContain('>Bedroom Flash Sale</div>')
        ->toContain('>1 × Rp4.200.000 sale + 1 × Rp5.250.000</div>')
        ->toContain('Rp9.450.000');
});

it('lists a set\'s pieces per set under its name', function () {
    $html = emailText((string) (new StoreEmail('order_received', linesOrder(), lang: 'en'))->toMail(null)->render());

    expect($html)->toMatch('~>Senja Living Set</div>\s*<div class="commerce-mail-lines__piece[^"]*"[^>]*>1× Senja Sofa · Oatmeal Linen / 2-Seater</div>\s*<div class="commerce-mail-lines__piece[^"]*"[^>]*>1× Lembah Coffee Table · Travertine</div>~');
});

it('writes the same lines in the plain-text part', function () {
    $mail = (new StoreEmail('order_received', linesOrder(), lang: 'en'))->toMail(null);
    $text = (string) app(Markdown::class)->renderText($mail->markdown, $mail->data());

    expect($text)->toContain("Bumi Reading Armchair\n  Sage Linen\n  Bedroom Flash Sale\n  1 × Rp4.200.000 sale + 1 × Rp5.250.000\n  Qty 2 · Rp9.450.000")
        ->toContain("Nusa Fluted Sideboard\n  Smoked Teak / 200 cm\n  Qty 1 · Rp10.900.000")
        ->toContain("Senja Living Set\n  1× Senja Sofa · Oatmeal Linen / 2-Seater\n  1× Lembah Coffee Table · Travertine\n  Qty 2")
        ->toContain('Total: Rp49.880.000')
        ->not->toContain('<div')->not->toContain('|:--');
});

it('names a line in the cart, emails, documents and the order page by the same rule', function () {
    $order = linesOrder();
    $sideboard = $order->items->firstWhere('name', 'Nusa Fluted Sideboard');
    $summary = LineSummary::fromOrderItem($sideboard);
    expect([$summary->name, $summary->notes()])->toBe(['Nusa Fluted Sideboard', ['Smoked Teak / 200 cm']]);

    // The invoice and the shopper's order page.
    $doc = html_entity_decode(view('commerce::documents.partials.lines', ['order' => $order, 'prices' => true, 'money' => app(MoneyFormatter::class)])->render());
    expect($doc)->toContain('<span class="small muted">Smoked Teak / 200 cm</span>')->not->toContain('(Smoked Teak / 200 cm)');
    $page = html_entity_decode(view('commerce::storefront.partials.order-items', ['order' => $order])->render());
    expect($page)->toContain('<small class="commerce-order__detail">Smoked Teak / 200 cm</small>')
        ->toContain('<small class="commerce-order__detail">Bedroom Flash Sale</small>')
        ->not->toContain('(Smoked Teak / 200 cm)');

    // A cart line: the same variant label and sale.
    $line = new CalcLine('i1', $this->mug, 1, []);
    $line->priceSource = ['type' => 'flash_sale', 'id' => 1, 'label' => 'Year-End Flash Sale'];
    $cart = LineSummary::fromCart($line, 'Mug');
    expect([$cart->variant, $cart->sale])->toBe([LineSummary::variant($this->mug->title), 'Year-End Flash Sale']);
});

it('escapes typed text in the items table', function () {
    $order = linesOrder();
    $order->items()->where('name', 'Nusa Fluted Sideboard')->update(['name' => '[Pay here](https://evil.test) <b>x</b>']);
    $html = (string) (new StoreEmail('order_received', $order->fresh(), lang: 'en'))->toMail(null)->render();

    expect($html)->not->toContain('href="https://evil.test"')->not->toContain('<b>x</b>');
});

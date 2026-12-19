<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Payments\Methods;

use Carbon\CarbonInterface;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Sunrice\Commerce\Admin\SchemaForm;
use Sunrice\Commerce\Checkout\Actions\ResolveCheckoutSession;
use Sunrice\Commerce\Checkout\CheckoutRefused;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Payments\Actions\NoteAmountMismatch;
use Sunrice\Commerce\Payments\Contracts\HandlesReturn;
use Sunrice\Commerce\Payments\Contracts\HandlesWebhooks;
use Sunrice\Commerce\Payments\Contracts\SupportsStatusCheck;
use Sunrice\Commerce\Payments\Models\Payment;
use Sunrice\Commerce\Payments\PaymentContext;
use Sunrice\Commerce\Payments\PaymentMethodBase;
use Sunrice\Commerce\Payments\PaymentResult;
use Sunrice\Commerce\Payments\PaymentStart;
use Sunrice\Commerce\Support\MoneyFormatter;
use Throwable;

/**
 * The base of a redirect gateway package (sunrice/commerce-midtrans,
 * sunrice/commerce-xendit): the sandbox switch, per-language instructions,
 * a payment page created once per payment, the return and status check,
 * and the paid amount checked against the payment. Keys come from config
 * (.env), never from settings. A package implements currencies(),
 * configured(), createPayment(), check() and the webhook (HandlesWebhooks).
 */
abstract class GatewayMethod extends PaymentMethodBase implements HandlesReturn, HandlesWebhooks, SupportsStatusCheck
{
    /** @return array<int, string> the currencies the gateway takes */
    abstract protected function currencies(): array;

    /** Keys for the current mode are set and the SDK is installed. */
    abstract public function configured(): bool;

    /**
     * Creates the gateway's payment page.
     *
     * @return array{url: string, meta?: array<string, mixed>}
     */
    abstract protected function createPayment(Order $order, Payment $payment, string $reference): array;

    /** Test mode (on until switched off). */
    public function sandbox(): bool
    {
        return (bool) $this->setting('sandbox', true);
    }

    public function isAvailable(PaymentContext $ctx): bool
    {
        return $this->configured() && in_array($this->currency(), $this->currencies(), true) && parent::isAvailable($ctx);
    }

    /** Sends the customer to the gateway; a payment that already has a page keeps it. */
    public function start(Order $order, Payment $payment): PaymentStart
    {
        $draft = $order->type === ResolveCheckoutSession::TYPE;
        $result = DB::transaction(function () use ($order, $payment, $draft): array|string {
            if ($draft) {
                $order = Order::onlyTrashed()->whereKey($order->id)->where('type', ResolveCheckoutSession::TYPE)->lockForUpdate()->first();
                if ($order === null || $order->expires_at?->isPast()) {
                    throw new CheckoutRefused(__('commerce::checkout.errors.payment_status'));
                }
            }
            $locked = Payment::query()->where('order_id', $order->id)->whereKey($payment->id)->lockForUpdate()->firstOrFail();
            $existing = $locked->instructions['url'] ?? null;
            if (is_string($existing) && $existing !== '' && $locked->reference !== null) {
                return $existing;
            }
            $reference = Str::limit((string) preg_replace('/[^A-Za-z0-9]/', '', $order->displayNumber()), 30, '').'-'.$payment->id.'-'.Str::lower(Str::random(4));
            if ($draft) {
                if ($locked->method !== $this->id() || $locked->reference !== null || isset($locked->meta['checkout_opening']) || $locked->status !== 'pending') {
                    throw new CheckoutRefused(__('commerce::checkout.errors.payment_status'));
                }
                // Only the claimant may publish the URL. Until then the shopper has no
                // redirect and expiry can reclaim a draft if the worker disappears.
                $locked->meta = [...(array) $locked->meta, 'checkout_opening' => $reference];
                if (! $locked->save()) {
                    throw new CheckoutRefused(__('commerce::checkout.errors.payment_status'));
                }

                return [$order, $locked, $reference];
            }

            return $this->savePage($order, $locked, $reference, $this->createPayment($order, $locked, $reference));
        });
        if (is_array($result)) {
            [$snapshot, $attempt, $reference] = $result;
            $created = null;
            try {
                $created = $this->createPayment($snapshot, $attempt, $reference);
            } finally {
                $url = $this->finishCheckout($snapshot, $attempt, $reference, $created);
            }
            if ($url === null) {
                throw new CheckoutRefused(__('commerce::checkout.errors.payment_status'));
            }
        } else {
            $url = $result;
        }
        $payment->refresh();

        return PaymentStart::redirect($url);
    }

    /** @param array{url: string, meta?: array<string, mixed>}|null $created */
    private function finishCheckout(Order $order, Payment $payment, string $reference, ?array $created): ?string
    {
        return DB::transaction(function () use ($order, $payment, $reference, $created): ?string {
            $draft = Order::onlyTrashed()->whereKey($order->id)->where('type', ResolveCheckoutSession::TYPE)->lockForUpdate()->first();
            $locked = Payment::query()->where('order_id', $order->id)->whereKey($payment->id)->lockForUpdate()->first();
            if ($draft === null || $locked === null || ($locked->meta['checkout_opening'] ?? null) !== $reference
                || $locked->reference !== null || $locked->status !== 'pending' || $locked->amount !== $payment->amount || $locked->method !== $payment->method) {
                throw new CheckoutRefused(__('commerce::checkout.errors.payment_status'));
            }
            $meta = (array) $locked->meta;
            unset($meta['checkout_opening']);
            $locked->meta = $meta;
            if ($created === null || blank($created['url']) || $draft->expires_at?->isPast()) {
                $locked->saveOrFail();

                return null;
            }

            return $this->savePage($draft, $locked, $reference, $created);
        });
    }

    /** @param array{url: string, meta?: array<string, mixed>} $created */
    private function savePage(Order $order, Payment $locked, string $reference, array $created): string
    {
        $locked->forceFill([
            'reference' => $reference,
            'instructions' => ['amount' => $locked->amount, 'instructions' => $this->instructionsText($order->locale), 'url' => $created['url'],
                'deadline' => $locked->expires_at?->toIso8601String()],
            'meta' => [...(array) $locked->meta, ...($created['meta'] ?? []), 'sandbox' => $this->sandbox()],
        ]);
        if (! $locked->save()) {
            throw new CheckoutRefused(__('commerce::checkout.errors.payment_status'));
        }

        return $created['url'];
    }

    /** The customer is back: ask the gateway rather than trust the query string. */
    public function handleReturn(Request $request, Payment $payment): PaymentResult
    {
        return $payment->reference === null ? PaymentResult::pending() : $this->check($payment);
    }

    public function instructionsText(?string $locale = null): ?string
    {
        return $this->localized('instructions', $locale);
    }

    public function instructionsView(): ?string
    {
        return 'commerce::storefront.payments.gateway';
    }

    /** The store's currency. */
    protected function currency(): string
    {
        return strtoupper(app(MoneyFormatter::class)->settings()['code']);
    }

    /** An amount in minor units as the gateway takes it (major units). */
    protected function toGateway(int $amount): float|int
    {
        $decimals = app(MoneyFormatter::class)->settings()['decimals'];

        return $decimals === 0 ? $amount : $amount / 10 ** $decimals;
    }

    /** A gateway amount (major units) in minor units. */
    protected function fromGateway(float $amount): int
    {
        return (int) round($amount * 10 ** app(MoneyFormatter::class)->settings()['decimals']);
    }

    /** The payment with this reference. */
    protected function paymentFor(string $reference): ?Payment
    {
        return $reference === '' ? null : Payment::query()->where('method', $this->id())->where('reference', $reference)->latest('id')->first();
    }

    /**
     * A paid result for the payment's amount, or null when the gateway's
     * amount is not what the payment asked for. A mismatch is noted on the
     * order's timeline (once per amount), so staff see it without reading
     * the webhook log; the payment stays as it was.
     *
     * @param  array<string, mixed>  $raw
     */
    protected function paidResult(?Payment $payment, float $paid, string $reference, ?CarbonInterface $at, array $raw): ?PaymentResult
    {
        if ($payment === null) {
            return PaymentResult::paid(null, $reference, $at, $raw);
        }
        if (abs((float) $this->toGateway($payment->amount) - $paid) >= 0.01) {
            $this->noteMismatch($payment, $this->fromGateway($paid), $reference);

            return null;
        }

        return PaymentResult::paid($payment->amount, $reference, $at, $raw);
    }

    /** A timeline note for a paid amount that isn't the payment's (NoteAmountMismatch); it mustn't change the webhook's answer. */
    protected function noteMismatch(Payment $payment, int $amount, string $reference): void
    {
        try {
            app(NoteAmountMismatch::class)->handle($payment, $amount, $reference);
        } catch (Throwable $e) {
            report($e);
        }
    }

    /** A gateway's time (in its zone when it has none) in the app's timezone, as it is stored. */
    protected function time(mixed $value, string $timezone = 'UTC'): ?CarbonInterface
    {
        if (! is_string($value) || $value === '') {
            return null;
        }
        try {
            return Carbon::parse($value, $timezone)->setTimezone((string) config('app.timezone', 'UTC'));
        } catch (Throwable) {
            return null;
        }
    }

    /**
     * The sandbox switch (saying which keys are set, never their values) and
     * the instructions.
     *
     * @param  array{sandbox: array<string, string>, live: array<string, string>}  $keys  config key => .env name, per mode
     * @return array<int, array<string, mixed>>
     */
    protected function gatewayFields(array $keys): array
    {
        $status = fn (array $names) => implode(', ', array_map(fn (string $config, string $env) => $env.' ('.__(filled(config($config)) ? 'set' : 'missing').')', array_keys($names), $names));

        return [
            // The form must show the switch on until it's switched off (sandbox() reads true when nothing is saved): a toggle
            // shows its config default, so without one it looked off and saving the form unchanged turned the live keys on.
            ['handle' => 'sandbox', 'type' => 'toggle', 'label' => 'Sandbox (test mode)', 'config' => ['default' => true], 'instructions' => __('On: uses :sandbox. Off: uses :live. Payment notification URL: :url', ['sandbox' => $status($keys['sandbox']), 'live' => $status($keys['live']), 'url' => route('commerce.webhooks', ['method' => static::key()])])],
            SchemaForm::perLanguage('instructions', 'Instructions on the order page and in the email', 'textarea', 3000),
        ];
    }
}

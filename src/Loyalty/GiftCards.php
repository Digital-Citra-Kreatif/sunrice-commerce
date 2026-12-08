<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Loyalty;

use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Loyalty\Models\GiftCard;
use Sunrice\Commerce\Notifications\Notifier;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\Models\OrderItem;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Support\StoreTime;

/**
 * Gift cards as loyalty points: a code (issued when a gift card product is
 * paid, or made by staff) that a customer with an account redeems once in
 * My Account → Points. Redeeming credits its value as points (1 point is 1
 * unit of the store's currency), which then pay at checkout like any points.
 *
 * Settings: loyalty.gift_card_valid_days (a code can be redeemed for so
 * many days; 0: any time) and loyalty.gift_card_points_expiry_days (the
 * points it adds expire after so many days; 0: never).
 */
class GiftCards
{
    /** Letters and digits people don't confuse (no 0/O, 1/I/L). */
    protected const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

    public function __construct(protected StoreSettings $settings, protected Wallet $wallet) {}

    /** A new code: 12 characters, shown as ABCD-EFGH-JKLM. */
    public function code(): string
    {
        do {
            $code = '';
            for ($i = 0; $i < 12; $i++) {
                $code .= self::ALPHABET[random_int(0, strlen(self::ALPHABET) - 1)];
            }
        } while (GiftCard::query()->where('code', $code)->exists());

        return $code;
    }

    /** A code as typed ("abcd-efgh jklm"): capitals, no dashes or spaces. */
    public static function normalize(string $code): string
    {
        return strtoupper((string) preg_replace('/[^A-Za-z0-9]/', '', $code));
    }

    /** Make a gift card worth $value (minor units). */
    public function make(int $value, ?Order $order = null, ?OrderItem $item = null, ?string $note = null, ?int $userId = null, mixed $expiresAt = null): GiftCard
    {
        $days = (int) $this->settings->get('loyalty.gift_card_valid_days', 0);

        return GiftCard::query()->create([
            'code' => $this->code(), 'value' => $value, 'status' => GiftCard::ACTIVE,
            'expires_at' => $expiresAt ?? ($days > 0 ? StoreTime::endOfDay(StoreTime::local(now()->addDays($days))) : null),
            'order_id' => $order?->id, 'order_item_id' => $item?->id, 'note' => $note, 'user_id' => $userId,
        ]);
    }

    /**
     * The gift cards a paid order bought: one per unit of each gift card line, together worth
     * what the line cost after its discounts (a card bought at 20% off is worth what was paid,
     * so a discount can't be turned into points). Once per line (a second call issues nothing).
     *
     * @return list<GiftCard> the new ones
     */
    public function issueFor(Order $order): array
    {
        return DB::transaction(function () use ($order): array {
            /** @var Order $locked */
            $locked = Order::withTrashed()->whereKey($order->id)->lockForUpdate()->firstOrFail();
            $new = [];
            foreach ($locked->items()->whereNull('parent_id')->with('product')->get() as $item) {
                if (! ($item->product->gift_card ?? false) || GiftCard::query()->where('order_item_id', $item->id)->exists()) {
                    continue;
                }
                $paid = max(0, (int) $item->total);
                $recipient = (array) ($item->meta['line']['gift_card'] ?? []);
                for ($i = 0; $i < $item->quantity; $i++) {
                    // A total that doesn't divide evenly gives its remainder to the first cards.
                    $value = intdiv($paid, $item->quantity) + ($i < $paid % $item->quantity ? 1 : 0);
                    if ($value === 0) {
                        continue; // given away in full: nothing to redeem
                    }
                    $card = $this->make($value, $locked, $item);
                    if (is_string($recipient['email'] ?? null)) {
                        $card->forceFill(['recipient_name' => $recipient['name'] ?? null, 'recipient_email' => $recipient['email'], 'message' => $recipient['message'] ?? null])->save();
                    }
                    $new[] = $card;
                }
            }

            return $new;
        });
    }

    /**
     * Email a gift card to its recipient ("gift_card_received": the code, the buyer's name and message).
     * False when it has no recipient, or isn't redeemable any more.
     */
    public function send(GiftCard $card): bool
    {
        if ($card->recipient_email === null || ! $card->redeemable()) {
            return false;
        }
        $order = $card->order;
        $sent = app(Notifier::class)->sendTo('gift_card_received', $card->recipient_email, (string) ($order->locale ?? ''), null, [
            'gift_card' => $card, 'from' => $order?->customer_name ?: $order?->email,
        ]);
        if ($sent > 0) {
            $card->forceFill(['sent_at' => now()])->save();
        }

        return $sent > 0;
    }

    /**
     * The order was cancelled or refunded in full: its gift cards not redeemed yet stop working, and
     * the points of those already redeemed come back off the wallet that took them (takeBack()).
     *
     * @return int cards switched off
     */
    public function disableFor(Order $order): int
    {
        $disabled = GiftCard::query()->where('order_id', $order->id)->where('status', GiftCard::ACTIVE)->update(['status' => GiftCard::DISABLED]);
        foreach (GiftCard::query()->where('order_id', $order->id)->where('status', GiftCard::REDEEMED)->orderBy('id')->get() as $card) {
            $disabled += $this->takeBack($card) !== null ? 1 : 0;
        }

        return $disabled;
    }

    /**
     * Units of an order line were refunded: as many of its gift cards stop working, the ones not
     * redeemed yet first, then redeemed ones, whose points come back off the redeemer's wallet.
     * Without a limit: all of them.
     *
     * @return int cards switched off
     */
    public function disableForItem(int $orderItemId, ?int $limit = null): int
    {
        $active = GiftCard::query()->where('order_item_id', $orderItemId)->where('status', GiftCard::ACTIVE)->orderBy('id');
        $ids = ($limit === null ? $active : $active->limit(max(0, $limit)))->pluck('id');
        $disabled = $ids->isEmpty() ? 0 : GiftCard::query()->whereKey($ids)->update(['status' => GiftCard::DISABLED]);
        $left = $limit === null ? PHP_INT_MAX : max(0, $limit - $disabled);
        if ($left > 0) {
            foreach (GiftCard::query()->where('order_item_id', $orderItemId)->where('status', GiftCard::REDEEMED)->orderBy('id')->limit(min($left, 1000))->get() as $card) {
                $disabled += $this->takeBack($card) !== null ? 1 : 0;
            }
        }

        return $disabled;
    }

    /**
     * A redeemed card whose purchase was refunded: it is switched off and its value comes back off the
     * wallet that redeemed it, as far as the balance allows (points already spent stay spent). Once:
     * null when the card isn't redeemed (any more).
     *
     * @return int|null the points taken back
     */
    public function takeBack(GiftCard $card): ?int
    {
        return DB::transaction(function () use ($card): ?int {
            /** @var GiftCard|null $locked */
            $locked = GiftCard::query()->whereKey($card->id)->lockForUpdate()->first();
            if ($locked === null || $locked->status !== GiftCard::REDEEMED) {
                return null;
            }
            $locked->forceFill(['status' => GiftCard::DISABLED])->save();

            return $locked->redeemed_by === null ? 0
                : $this->wallet->debit($locked->redeemed_by, $locked->value, 'revoke', note: $locked->formatted(), all: false);
        });
    }

    /**
     * Redeem a code for a customer: its value as points, once.
     *
     * @throws ValidationException code: unknown, used, disabled or expired
     */
    public function redeem(Customer $customer, string $code): GiftCard
    {
        $code = self::normalize($code);

        return DB::transaction(function () use ($customer, $code): GiftCard {
            $card = GiftCard::query()->where('code', $code)->lockForUpdate()->first();
            if ($card === null || ! $card->redeemable()) {
                $reason = match (true) {
                    $card === null => 'unknown',
                    $card->status === GiftCard::REDEEMED => 'used',
                    $card->status === GiftCard::DISABLED => 'disabled',
                    default => 'expired',
                };
                throw ValidationException::withMessages(['code' => __("commerce::account.points.gift_card.{$reason}")]);
            }
            $days = (int) $this->settings->get('loyalty.gift_card_points_expiry_days', 0);
            $card->forceFill(['status' => GiftCard::REDEEMED, 'redeemed_by' => $customer->id, 'redeemed_at' => now()])->save();
            $this->wallet->credit($customer, $card->value, 'gift_card', note: $card->formatted(),
                expiresAt: $days > 0 ? StoreTime::endOfDay(StoreTime::local(now()->addDays($days))) : null, noExpiry: $days === 0);

            return $card;
        });
    }
}

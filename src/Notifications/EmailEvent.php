<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Notifications;

use Closure;
use Illuminate\Support\Str;
use Sunrice\Commerce\Orders\OrderStatus;
use Sunrice\Notifications\Definition;
use Sunrice\Notifications\Engine;
use Sunrice\Notifications\Registry;

/** One occurrence. The registry keeps only schema and synthetic examples, never this object. */
final class EmailEvent
{
    /** @var array<string,true> */
    public array $queued = [];

    public readonly string $identity;

    /** @param list<string> $addresses */
    public function __construct(public readonly StoreEmail $mail, public readonly array $addresses, public readonly bool $direct)
    {
        $this->identity = (string) ($mail->context['occurrence_id'] ?? Str::uuid());
    }

    public static function key(string $key): string
    {
        return 'commerce.'.(preg_match('/^[a-z][a-z0-9_-]*$/D', $key) && strlen($key) <= 110 ? $key : 'extension_'.hash('sha256', $key));
    }

    public static function definition(EmailDefinition $email): Definition
    {
        $sample = ['store' => 'Toko Contoh', ...match ($email->key) {
            'back_in_stock' => ['product' => 'Cangkir'],
            'staff_low_stock', 'staff_out_of_stock' => ['product' => 'Cangkir', 'quantity' => 2],
            'flash_sale_reminder' => ['sale' => 'Akhir pekan', 'ends' => '18.00'],
            'gift_card_received' => ['value' => 'Rp100.000'],
            'points_expiring' => ['points' => 100, 'date' => '12 April 2027'],
            'staff_campaign_missed' => ['campaign' => 'Koleksi baru', 'due' => '10.00'],
            default => ['number' => 'ORD-0001', 'name' => 'Ayu', 'total' => 'Rp125.000', 'total_minor' => 125000, 'paid' => false, 'pickup' => false, 'status' => 'pending', 'payment_status' => 'unpaid'],
        }, ...match ($email->key) {
            'balance_reminder', 'staff_balance_overdue' => ['balance' => 'Rp50.000', 'due_date' => '12 April 2027'],
            'order_shipped' => ['courier' => 'JNE'],
            'order_refunded' => ['refund' => 'Rp50.000'],
            'order_ready_for_pickup' => ['location' => 'Bandung'],
            'staff_order_cancelled' => ['who' => 'Ayu'],
            'points_earned' => ['points' => 100],
            'return_updated', 'staff_return_requested' => ['return' => 'RET-001'],
            default => [],
        }];
        $types = array_map(static fn ($v) => is_bool($v) ? 'boolean' : (is_int($v) ? 'number' : 'text'), $sample);
        $files = [];
        foreach ($email->attachments as $kind) {
            // Resolve the kind here. StoreEmail builds the actual files under the worker's tenant.
            $files[$kind] = static fn (): string => $kind;
        }

        return new Definition(
            key: self::key($email->key),
            label: 'Commerce · '.$email->label,
            types: $types,
            sample: $sample,
            values: static fn (self $event) => $event->values($sample),
            identity: static fn (self $event) => $event->identity,
            recipients: [$email->audience => static fn (self $event) => $event->addresses],
            messages: self::messages($email),
            attachments: $files,
            system: true,
            locked: $email->locked,
            locale: static fn (self $event) => $event->mail->lang,
            defaultFiles: $email->defaultAttachments,
            providersOnly: true,
            deliver: static fn (self $event, string $id, array $rule, array $values, string $locale, array $addresses) => $event->queue($id, $rule, $values, $locale, $addresses),
            prepare: static fn (array $payload, string $address): ?Closure => StoreDelivery::prepare($email->key, $payload, $address),
        );
    }

    /** @return array<string,array<string,string>> */
    private static function messages(EmailDefinition $email): array
    {
        static $copy = [];
        $messages = [];
        foreach (['id', 'en'] as $lang) {
            $copy[$lang] ??= require __DIR__."/../../resources/lang/$lang/emails.php";
            $lines = $copy[$lang][$email->key] ?? [];
            foreach (['subject', 'preheader', 'heading', 'body'] as $part) {
                $text = $lines[$part === 'body' ? 'intro' : $part] ?? ($part === 'preheader' ? '' : '{store}');
                $text = (string) preg_replace('/:([a-z_]+)/', '{$1}', $text);
                $messages[$lang][$part] = $part === 'body' ? '<p>'.e($text).'</p>' : $text;
            }
        }

        return $messages;
    }

    /**
     * @param  array<string,mixed>  $sample
     * @return array<string,mixed>
     */
    private function values(array $sample): array
    {
        $mail = $this->mail;
        $order = $mail->order;
        $stock = isset($sample['quantity']) && $mail->variant ? StockFacts::for($mail->variant, $mail->context, $mail->lang) : null;
        $fields = $mail->replacements($stock);
        $fields['total_minor'] = $order && ! $order->awaitsPrices() ? $order->total : 0;
        $fields['paid'] = $order?->payment_status === OrderStatus::PAID;
        $fields['pickup'] = $order?->isPickup() ?? false;
        $fields['status'] = (string) $order?->status;
        $fields['payment_status'] = (string) $order?->payment_status;
        $fields['quantity'] = (int) $fields['quantity'];
        $fields['points'] = (int) ($mail->context['points'] ?? 0);

        return array_intersect_key($fields, $sample);
    }

    /**
     * @param  array<string,mixed>  $rule
     * @param  array<string,mixed>  $values
     * @param  list<string>  $addresses
     */
    private function queue(string $id, array $rule, array $values, string $locale, array $addresses): void
    {
        $key = self::key($this->mail->key);
        $definition = app(Registry::class)->get($key);
        $system = $id === 'system:'.$key;
        // Unchanged fields inherit Commerce's translated, state-specific or merchant copy.
        $message = $rule['messages'][$locale] ?? ($system ? [] : reset($rule['messages']));
        $overrides = $system ? array_diff_assoc($message, $definition->messages[$locale] ?? []) : $message;
        $files = $system && $rule['files'] === $definition->defaultFiles ? null
            : array_map(static fn (string $kind) => ($definition->attachments[$kind])(), $rule['files']);
        $payload = StoreDelivery::snapshot($this->mail, $this->direct);
        $payload['copy'] = $overrides;
        $payload['values'] = $overrides ? $values : [];
        $payload['files'] = $files;
        foreach ($addresses as $address) {
            if (app(Engine::class)->enqueue($key, $this->identity, $id, $address, $payload)) {
                $this->queued[$address] = true;
            }
        }
    }
}

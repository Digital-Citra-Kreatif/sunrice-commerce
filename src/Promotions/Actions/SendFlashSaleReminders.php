<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions\Actions;

use Illuminate\Support\Collection;
use Sunrice\Commerce\Notifications\EmailSettings;
use Sunrice\Commerce\Notifications\Notifier;
use Sunrice\Commerce\Promotions\FlashSales\FlashSale;
use Sunrice\Commerce\Promotions\FlashSales\FlashSaleDates;
use Sunrice\Commerce\Promotions\FlashSales\FlashSaleReminder;
use Sunrice\Commerce\Storefront\StorefrontRoutes;
use Throwable;

/**
 * commerce:tick's "flash sale reminders" step (0.6.43): emails everyone who
 * asked to be reminded of a sale that is now running, once, in the
 * language they asked in, up to 200 a tick. A reminder is claimed before
 * its email is sent, so ticks running at once never send it twice, and
 * given back when sending fails. Reminders of a sale that ended (or was
 * switched off) before the tick reached them are dropped unsent.
 */
class SendFlashSaleReminders
{
    public const BATCH = 200;

    public function __construct(protected Notifier $notifier, protected EmailSettings $emails) {}

    public function handle(): int
    {
        // The email switched off (Settings → Emails): nothing is claimed, so the reminders wait for it.
        if (! $this->emails->enabled('flash_sale_reminder')) {
            return 0;
        }
        $sent = 0;
        FlashSaleReminder::query()->whereNull('notified_at')
            ->whereIn('flash_sale_id', FlashSale::query()->running()->select('id'))
            ->with('sale')
            ->chunkById(self::BATCH, function (Collection $reminders) use (&$sent): bool {
                foreach ($reminders as $reminder) {
                    /** @var FlashSaleReminder $reminder */
                    // Claimed before it's sent: a tick running at the same time skips it.
                    if (FlashSaleReminder::query()->whereKey($reminder->id)->whereNull('notified_at')->update(['notified_at' => now()]) === 0) {
                        continue;
                    }
                    $locale = (string) ($reminder->locale ?? '');
                    try {
                        $sent += $this->notifier->sendTo('flash_sale_reminder', $reminder->email, $locale, null, [
                            // Checked again when the queue sends it: not once the sale has ended (StoreEmail::shouldSend()).
                            'reminder_id' => $reminder->id,
                            'sale_id' => $reminder->sale->id,
                            'send_before' => $reminder->sale->ends_at->toIso8601String(),
                            'sale' => $reminder->sale->name,
                            'ends' => app()->getLocale() === $locale || $locale === '' ? FlashSaleDates::label($reminder->sale->ends_at) : $this->inLocale($locale, fn () => FlashSaleDates::label($reminder->sale->ends_at)),
                            'url' => StorefrontRoutes::url('commerce.flash-sale.show', ['sale' => $reminder->sale->slug], $locale !== '' ? $locale : null),
                        ]);
                    } catch (Throwable $e) {
                        // Not sent (the queue is down…): the next tick tries again.
                        FlashSaleReminder::query()->whereKey($reminder->id)->update(['notified_at' => null]);

                        throw $e;
                    }
                    if ($sent >= self::BATCH) {
                        return false;
                    }
                }

                return true;
            });

        return $sent;
    }

    /**
     * @template T
     *
     * @param  \Closure(): T  $callback
     * @return T
     */
    protected function inLocale(string $locale, \Closure $callback): mixed
    {
        $previous = app()->getLocale();
        app()->setLocale($locale);
        try {
            return $callback();
        } finally {
            app()->setLocale($previous);
        }
    }
}

<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Checkout\Jobs;

use Illuminate\Contracts\Queue\ShouldBeUnique;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Queue\Middleware\WithoutOverlapping;
use Sunrice\Commerce\Checkout\Actions\ResolveCheckoutSession;
use Sunrice\Commerce\Checkout\CheckoutRefused;
use Sunrice\Commerce\Orders\Models\Order;

final class ExpireCheckoutSession implements ShouldBeUnique, ShouldQueue
{
    use Queueable;

    public int $uniqueFor = 900;

    public int $tries = 3;

    public function __construct(public int $draftId) {}

    public function uniqueId(): string
    {
        return (string) $this->draftId;
    }

    /** @return list<WithoutOverlapping> */
    public function middleware(): array
    {
        // A delayed delivery can outlive the dispatch lock.
        return [(new WithoutOverlapping($this->uniqueId()))->dontRelease()->expireAfter(900)];
    }

    public function handle(ResolveCheckoutSession $resolver): void
    {
        // A webhook or shopper may have resolved the session since the tick.
        $draft = Order::onlyTrashed()->where('type', ResolveCheckoutSession::TYPE)
            ->where('expires_at', '<=', now())->find($this->draftId);
        if ($draft === null) {
            return;
        }

        try {
            $resolver->handle($draft);
        } catch (CheckoutRefused) {
            // Keep the reservation and let the next tick ask the gateway again.
        }
    }
}

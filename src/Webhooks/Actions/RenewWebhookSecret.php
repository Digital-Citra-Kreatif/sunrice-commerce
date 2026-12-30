<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Webhooks\Actions;

use Sunrice\Commerce\Support\ActivityRecorder;
use Sunrice\Commerce\Webhooks\Models\Webhook;
use Sunrice\Commerce\Webhooks\Webhooks;

/** Replaces a webhook's signing secret: from the next delivery on, the old one no longer matches. */
class RenewWebhookSecret
{
    /** @return string the new secret, to show once */
    public function handle(Webhook $webhook): string
    {
        $secret = Webhooks::newSecret();
        $webhook->forceFill(['secret' => $secret])->save();
        app(Webhooks::class)->flush();
        app(ActivityRecorder::class)->record('updated', "Webhook: {$webhook->name}", ['note' => 'Signing secret renewed'], 'webhook');

        return $secret;
    }
}

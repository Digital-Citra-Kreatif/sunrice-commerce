<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Marketing\Automations;

/**
 * A trigger that can show staff a realistic preview: the context of a
 * recent real case (the latest cart with products, a delivered order…),
 * so smart tags like {cart_items} aren't empty in the editor's preview.
 */
interface HasSampleContext
{
    /** @return array<string, mixed> a Recipient context, or [] when there is no case yet */
    public function sampleContext(): array;
}

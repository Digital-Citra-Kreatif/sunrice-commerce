<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Contracts;

/** A reverse geocoder whose terms require a credit wherever its suggestions are shown. */
interface AttributedReverseGeocoder extends ReverseGeocoder
{
    /**
     * The credit line shown under "Use my location": a translated lead-in (or null) and the required links.
     * A link with $translate false keeps its text as given (a brand name the browser mustn't translate).
     *
     * @return array{lead: string|null, links: list<array{label: string, url: string|null, translate: bool}>}
     */
    public function attribution(): array;
}

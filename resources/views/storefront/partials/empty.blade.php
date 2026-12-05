{{--
    An empty state: nothing in the cart, no results, no orders yet.
    $title, $text (optional), $action (optional: ['url' => …, 'label' => …, 'attributes' => extra HTML attributes (HtmlString)]), $icon (optional icon name),
    $suggestion (optional: ['url' => …, 'label' => …], a "Did you mean" link above the action).
--}}
<div class="commerce-empty">
    @if ($icon ?? null)
        <span class="commerce-empty__icon">@include(\Sunrice\Commerce\Storefront\Layout::view('partials.icon'), ['name' => $icon])</span>
    @endif
    <p class="commerce-empty__title">{{ $title }}</p>
    @if (filled($text ?? null))
        <p class="commerce-muted">{{ $text }}</p>
    @endif
    @if (! empty($suggestion['url']))
        <p class="commerce-empty__suggestion"><a class="commerce-link" href="{{ $suggestion['url'] }}">{{ $suggestion['label'] }}</a></p>
    @endif
    @if (! empty($action['url']))
        <p class="commerce-empty__actions"><a class="commerce-button commerce-button--primary" href="{{ $action['url'] }}" {{ $action['attributes'] ?? '' }}>{{ $action['label'] }}</a></p>
    @endif
</div>

{{-- $content: resolved optional size guide. --}}
@if (filled($guide = $content['size_guide']))
    @include(\Sunrice\Commerce\Storefront\Layout::view('product.information-block'), [
        'id' => 'size-guide',
        'title' => __('commerce::storefront.product.size_guide'),
        'html' => $guide,
        'presentation' => $content['size_guide_presentation'] ?? 'accordion',
        'class' => 'commerce-size-guide',
    ])
@endif

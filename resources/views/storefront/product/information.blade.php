{{-- $content: resolved product information blocks in editor order. --}}
@foreach ($content['information'] ?? [] as $block)
    @include(\Sunrice\Commerce\Storefront\Layout::view('product.information-block'), [
        'id' => 'commerce-information-'.$loop->iteration,
        'title' => $block['title'],
        'html' => $block['content'],
        'presentation' => $block['presentation'],
    ])
@endforeach

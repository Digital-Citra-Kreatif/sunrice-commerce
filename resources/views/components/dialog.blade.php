@props(['id', 'title'])

<dialog id="{{ $id }}" {{ $attributes->class(['commerce-dialog']) }} data-commerce-dialog aria-labelledby="{{ $id }}-title">
    <header class="commerce-dialog__header">
        <h2 id="{{ $id }}-title">{{ $title }}</h2>
        <button type="button" class="commerce-dialog__close" data-commerce-dialog-close aria-label="{{ __('commerce::storefront.dialog.close') }}" autofocus>@include(\Sunrice\Commerce\Storefront\Layout::view('partials.icon'), ['name' => 'close'])</button>
    </header>
    <div class="commerce-dialog__body" data-commerce-dialog-body tabindex="0" role="region" aria-labelledby="{{ $id }}-title">{{ $slot }}</div>
</dialog>

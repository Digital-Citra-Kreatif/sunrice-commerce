{{--
    The popup shell (docs/dialogs.md): the title left, the close × right, the slot scrolling in the body and an
    optional footer slot (<x-slot:footer>, e.g. one full-width Close or Cancel + the primary action). Full screen
    on phones; add class="commerce-dialog--sheet" for short content, which becomes a bottom sheet.
--}}
@props(['id', 'title', 'footer' => null])

<dialog id="{{ $id }}" {{ $attributes->class(['commerce-dialog']) }} data-commerce-dialog aria-labelledby="{{ $id }}-title">
    <header class="commerce-dialog__header">
        <h2 id="{{ $id }}-title">{{ $title }}</h2>
        <button type="button" class="commerce-dialog__close" data-commerce-dialog-close aria-label="{{ __('commerce::storefront.dialog.close') }}" autofocus>@include(\Sunrice\Commerce\Storefront\Layout::view('partials.icon'), ['name' => 'close'])</button>
    </header>
    <div class="commerce-dialog__body" data-commerce-dialog-body tabindex="0" role="region" aria-labelledby="{{ $id }}-title">{{ $slot }}</div>
    @if ($footer)
        <footer {{ $footer->attributes->class(['commerce-dialog__footer']) }}>{{ $footer }}</footer>
    @endif
</dialog>

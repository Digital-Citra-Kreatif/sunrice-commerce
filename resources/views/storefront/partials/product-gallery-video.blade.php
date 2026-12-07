{{--
    The product video as a gallery slide (0.6.81, partials.product-gallery): $video (ProductContent's
    `video`), $index (its place in the gallery), $eager (the page opens on it) and $fallback (the first
    photo, the poster when there's no cover image and no YouTube thumbnail). A link to the video, so it
    works without JavaScript; commerce.js plays it in place on a tap (data-commerce-video: youtube,
    local or external — an external link just opens). Nothing loads from YouTube before that tap.
--}}
@php($poster = $video['poster'] ?? $fallback?->url())
<a href="{{ $video['link'] }}" @class(['commerce-gallery__slide', 'commerce-gallery__video', 'commerce-gallery__video--wide' => $video['type'] === 'youtube' && ! $video['cover']]) id="commerce-image-{{ $index }}" data-commerce-gallery-image data-commerce-video="{{ $video['type'] }}" @if ($video['type'] === 'youtube') data-src="{{ $video['url'] }}" @endif @if ($video['type'] === 'external') rel="external noopener" target="_blank" @endif aria-label="{{ __('commerce::storefront.product.play_video') }}" data-commerce-video-title="{{ __('commerce::storefront.product.video') }}">
    @if ($poster)<img src="{{ $poster }}" alt="" loading="{{ $eager ? 'eager' : 'lazy' }}" width="600" height="750">@endif
    <span class="commerce-gallery__play" aria-hidden="true"></span>
</a>

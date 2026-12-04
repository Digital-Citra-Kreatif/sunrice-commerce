{{--
    $shareUrl (null while private), $sharedNotice and $sharesName. A quiet "Share" action for the
    wishlist header, a "Shared" state, and the link in a share dialog (a bottom sheet on phones).
    Without JavaScript the Share button posts the form and the link shows in the page instead.
    Hooks: data-commerce-wishlist-share (the dialog ID), data-commerce-share-trigger,
    -status, -link, -copy, -native, -live, -stop, -stop-ask, -stop-confirm and -stop-cancel.
--}}
@php($dialogId = 'commerce-wishlist-share-dialog')
@php($justShared = $shareUrl && session('commerce.success') === __('commerce::storefront.wishlist.shared'))
<div class="commerce-wishlist-share" data-commerce-wishlist-share="{{ $dialogId }}" data-commerce-shared="{{ $shareUrl ? 'true' : 'false' }}"
    data-failed="{{ __('commerce::storefront.wishlist.share_failed') }}"
    @if ($justShared) data-commerce-share-open @endif>
    <div class="commerce-wishlist-share__actions">
        <span class="commerce-wishlist-share__status" data-commerce-share-status @unless ($shareUrl) hidden @endunless>
            @include(\Sunrice\Commerce\Storefront\Layout::view('partials.icon'), ['name' => 'link'])
            {{ __('commerce::storefront.wishlist.shared_status') }}
        </span>
        <form method="POST" action="{{ commerce_url('commerce.wishlist.share') }}" class="commerce-wishlist-share__create">
            @csrf
            <input type="hidden" name="on" value="1">
            <button type="submit" class="commerce-link commerce-link--action commerce-wishlist-share__trigger" data-commerce-share-trigger
                @if ($shareUrl) data-commerce-dialog-open="{{ $dialogId }}" @endif aria-describedby="commerce-wishlist-share-notice">
                @include(\Sunrice\Commerce\Storefront\Layout::view('partials.icon'), ['name' => 'share'])
                <span>{{ __('commerce::storefront.wishlist.share_action') }}</span>
            </button>
        </form>
    </div>
    <section class="commerce-wishlist-share__fallback" data-commerce-dialog-fallback="{{ $dialogId }}" aria-label="{{ __('commerce::storefront.wishlist.share_title') }}"
        @unless ($shareUrl) hidden @endunless>
        <div class="commerce-wishlist-share__panel" data-commerce-dialog-content>
            <p class="commerce-wishlist-share__note" id="commerce-wishlist-share-notice">{{ $sharedNotice }}</p>
            <label class="commerce-wishlist-share__label" for="commerce-share-link">{{ __('commerce::storefront.wishlist.share_link') }}</label>
            <input id="commerce-share-link" class="commerce-wishlist-share__link" type="url" readonly value="{{ $shareUrl }}"
                aria-describedby="commerce-wishlist-share-notice" data-commerce-share-link>
            <div class="commerce-wishlist-share__buttons">
                <button type="button" class="commerce-button commerce-button--primary commerce-wishlist-share__copy" data-commerce-share-copy
                    data-copied="{{ __('commerce::payments.copied') }}" data-announce="{{ __('commerce::storefront.wishlist.link_copied') }}"
                    data-copy-manual="{{ __('commerce::payments.copy_manual') }}" hidden>
                    <span data-commerce-share-copy-label>{{ __('commerce::storefront.wishlist.copy_link') }}</span>
                </button>
                <button type="button" class="commerce-button commerce-button--secondary commerce-wishlist-share__native" data-commerce-share-native hidden>
                    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.icon'), ['name' => 'share'])
                    {{ __('commerce::storefront.wishlist.share_via') }}
                </button>
            </div>
            <p class="commerce-wishlist-share__hint" data-commerce-share-hint hidden></p>
            <p class="commerce-visually-hidden" role="status" data-commerce-share-live></p>
            <form method="POST" action="{{ commerce_url('commerce.wishlist.share') }}" class="commerce-wishlist-share__stop" data-commerce-share-stop>
                @csrf
                <input type="hidden" name="on" value="0">
                <button type="submit" class="commerce-link commerce-link--action commerce-wishlist-share__stop-ask" data-commerce-share-stop-ask>{{ __('commerce::storefront.wishlist.stop_sharing') }}</button>
                <div class="commerce-wishlist-share__confirm" data-commerce-share-stop-confirm hidden>
                    <p class="commerce-wishlist-share__confirm-text" id="commerce-wishlist-share-confirm">{{ __('commerce::storefront.wishlist.stop_confirm') }}</p>
                    <button type="submit" class="commerce-button commerce-button--danger" aria-describedby="commerce-wishlist-share-confirm">{{ __('commerce::storefront.wishlist.stop_sharing') }}</button>
                    <button type="button" class="commerce-link commerce-link--action" data-commerce-share-stop-cancel>{{ __('commerce::storefront.wishlist.keep_sharing') }}</button>
                </div>
            </form>
        </div>
    </section>
    <x-commerce::dialog :id="$dialogId" :title="__('commerce::storefront.wishlist.share_title')" class="commerce-dialog--sheet commerce-wishlist-share__dialog" />
</div>

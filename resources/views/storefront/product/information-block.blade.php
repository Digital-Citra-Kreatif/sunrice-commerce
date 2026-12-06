{{-- $id, $title, $html (hydrated CMS rich text), $presentation and optional $class. The popup is a compact card
     sized to its content on phones too (.commerce-dialog--compact, 0.6.36), not a full screen. --}}
@if ($presentation === 'popup')
    <div id="{{ $id }}" @class(['commerce-information', $class ?? null])>
        <button type="button" class="commerce-link commerce-link--action commerce-information__trigger" data-commerce-dialog-open="{{ $id }}-dialog" hidden>{{ $title }}</button>
        <details class="commerce-accordion" data-commerce-dialog-fallback="{{ $id }}-dialog">
            <summary>{{ $title }}</summary>
            <div class="commerce-prose commerce-information__content" data-commerce-dialog-content>{!! $html !!}</div>
        </details>
        <x-commerce::dialog :id="$id.'-dialog'" :title="$title" class="commerce-dialog--compact" />
    </div>
@else
    <details id="{{ $id }}" @class(['commerce-accordion', $class ?? null])>
        <summary>{{ $title }}</summary>
        <div class="commerce-prose commerce-information__content">{!! $html !!}</div>
    </details>
@endif

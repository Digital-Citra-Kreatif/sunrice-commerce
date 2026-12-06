{{--
    <x-commerce::deferred name="…" id="…">: View\Components\Deferred (docs/performance.md#deferred-sections).
    Nothing for an empty slot; the slot between marks on the ?deferred=1 request; the slot in place when the
    pattern is off or the visitor just sent a form; else an empty placeholder commerce.js fills.
--}}
@if (trim((string) $slot) !== '')
@if ($fragment){!! $start !!}{{ $slot }}{!! $end !!}@elseif (! \Sunrice\Commerce\View\Components\Deferred::defers($attributes->get('data-commerce-disable'))){{ $slot }}@else<div class="commerce-deferred" data-commerce-deferred="{{ $name }}" data-commerce-deferred-url="{{ $url }}" @if (filled($id)) id="{{ $id }}" @endif aria-busy="true"></div>@endif
@endif

{{--
    A field's validation message, right under the field. $name: the field name (dot notation);
    $id: the message's id (default commerce_field_error_id($name)). Give the input
    {{ commerce_field_error_attributes($name) }} so it is marked aria-invalid and described by
    this message. It is not a live region: after a failed submit commerce.js moves focus to the first
    invalid field, which reads its message.
--}}
@error($name)
    <span class="commerce-field__error" id="{{ $id ?? commerce_field_error_id($name) }}" data-commerce-field-error>{{ $message }}</span>
@enderror

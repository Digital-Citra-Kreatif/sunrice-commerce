<?php

declare(strict_types=1);

return [
    // Field messages for the storefront forms (Validator `$messages` keys: field, then rule).
    // `*` matches any prefix: `*address.name` is shipping_address.name, billing_address.name and
    // the address book's address.name. An app's own validation.custom.<field>.<rule> wins.
    'fields' => [
        'email' => ['required' => 'Enter your email address.', 'email' => 'Enter an email address like name@example.com.'],
        'name' => ['required' => 'Enter your name.'],
        'phone' => ['required' => 'Enter your phone number.'],
        'terms' => ['accepted' => 'Tick the box to agree to the terms.', 'required' => 'Tick the box to agree to the terms.'],
        '*address.name' => ['required' => 'Enter the recipient\'s name.'],
        '*address.phone' => ['required' => 'Enter a phone number for the courier.'],
        '*address.company' => ['required' => 'Enter the company name.'],
        '*address.country' => ['required' => 'Choose a country.'],
        '*address.province_code' => ['required' => 'Choose a province.', 'required_if' => 'Choose a province.'],
        '*address.city_code' => ['required' => 'Choose a city.', 'required_if' => 'Choose a city.'],
        '*address.district_code' => ['required' => 'Choose a district.', 'required_if' => 'Choose a district.'],
        '*address.village_code' => ['required' => 'Choose a village.', 'required_if' => 'Choose a village.'],
        '*address.city' => ['required' => 'Enter the city.', 'required_unless' => 'Enter the city.'],
        '*address.line1' => ['required' => 'Enter the street address.'],
        '*address.postal_code' => ['required' => 'Enter the postal code.'],
        'dropship.name' => ['required' => 'Enter the sender\'s name.'],
        'dropship.phone' => ['required' => 'Enter the sender\'s phone number.'],
        'rating' => ['required' => 'Choose a rating from 1 to 5 stars.'],
        'body' => ['required' => 'Write a few words about the product.', 'min' => 'Write at least :min characters.'],
        'sender_name' => ['required' => 'Enter the name on the sending account.'],
        'amount' => ['required' => 'Enter the amount you transferred.'],
        'transferred_at' => ['required' => 'Enter the date of the transfer.', 'before_or_equal' => 'The transfer date can\'t be in the future.'],
        'account' => ['required' => 'Choose the account you paid into.'],
        'proof' => ['required' => 'Add a photo or PDF of the transfer receipt.'],
        'variant' => ['required' => 'Choose an option.'],
        'code' => ['required' => 'Enter the code.'],
        'gift_card.email' => ['email' => 'Enter an email address like name@example.com.'],
    ],
    // Any field: the wording Laravel's defaults get wrong for a shopper ("… when shipping address.country is ID").
    'rules' => [
        'required_if' => 'Fill in :attribute.',
        'required_unless' => 'Fill in :attribute.',
    ],
    'country' => 'Choose a country from the list.',
    'region' => 'Choose the province, city, district and village again: they don\'t match.',
    'voucher' => [
        'not_found' => "The code :code doesn't exist.",
        'inactive' => 'This code is no longer valid.',
        'not_started' => 'This code is valid from :date.',
        'expired' => 'This code has expired.',
        'sign_in' => 'Sign in to use this code.',
        'audience' => "This code isn't for your account.",
        'first_order' => 'This code is for a first order only.',
        'usage_limit' => 'This code has been used up.',
        'customer_limit' => 'You have already used this code.',
        'destination' => "This code isn't valid for your shipping address.",
        'payment_method' => "This code isn't valid with the chosen payment method.",
        'shipping_method' => "This code isn't valid with the chosen shipping.",
        'no_eligible_items' => 'No product in your cart qualifies for this code.',
        'min_subtotal' => 'Spend at least :amount to use this code (:missing more).',
        'max_subtotal' => 'This code is for orders up to :amount.',
        'min_quantity' => 'Buy at least :count items to use this code.',
        'not_combinable' => "This code can't be combined with :code.",
        'conditional' => ':code applies at checkout if :conditions match.',
        'condition_destination' => 'the shipping address',
        'condition_payment_method' => 'the payment method',
        'condition_shipping_method' => 'the shipping method',
        'too_many_attempts' => 'Too many attempts. Try again in a minute.',
    ],
];

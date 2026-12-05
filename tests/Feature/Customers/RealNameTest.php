<?php

use Sunrice\Commerce\Customers\Models\Customer;

it('treats a name taken from the email as no name', function (?string $name, string $email, ?string $expected) {
    $customer = new Customer;
    $customer->forceFill(['name' => $name, 'email' => $email]);

    expect($customer->realName())->toBe($expected);
})->with([
    'email first part' => ['arisman.henry', 'arisman.henry@gmail.com', null],
    'different case' => ['Arisman.Henry', 'arisman.henry@gmail.com', null],
    'a real name' => ['Henry Arisman', 'arisman.henry@gmail.com', 'Henry Arisman'],
    'empty' => ['', 'a@b.test', null],
    'null' => [null, 'a@b.test', null],
    'trimmed' => ['  sari  ', 'sari@b.test', null],
    'a capitalised name that matches the email' => ['Sari', 'sari@b.test', 'Sari'],
    'email with digits' => ['Budi88', 'budi88@b.test', null],
    'no email' => ['Sari', '', 'Sari'],
]);

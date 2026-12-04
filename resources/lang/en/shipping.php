<?php

declare(strict_types=1);

return [
    'distance' => [
        'type' => 'Road distance',
        'price_per_km' => 'Price per kilometer',
        'base_fee' => 'Base fee (optional)',
        'minimum_fee' => 'Minimum shipping fee (optional)',
        'minimum_help' => 'Raise lower quotes to this amount. Leave blank or enter zero for no minimum.',
        'max_distance' => 'Maximum delivery distance (km, optional)',
        'max_help' => 'Use a decimal point and up to three decimal places, for example 12.500. Leave blank for no limit.',
        'invalid_max' => 'Enter a positive distance in kilometers with up to three decimal places.',
        'rate' => ':title (:price/km)',
    ],
];

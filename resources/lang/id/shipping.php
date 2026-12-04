<?php

declare(strict_types=1);

return [
    'distance' => [
        'type' => 'Jarak tempuh',
        'price_per_km' => 'Tarif per kilometer',
        'base_fee' => 'Biaya dasar (opsional)',
        'minimum_fee' => 'Biaya kirim minimum (opsional)',
        'minimum_help' => 'Ongkos kirim yang lebih rendah akan dinaikkan ke jumlah ini. Kosongkan atau isi nol jika tanpa minimum.',
        'max_distance' => 'Jarak pengantaran maksimum (km, opsional)',
        'max_help' => 'Gunakan titik desimal dan maksimal tiga angka desimal, misalnya 12.500. Kosongkan jika tanpa batas.',
        'invalid_max' => 'Masukkan jarak positif dalam kilometer dengan maksimal tiga angka desimal.',
        'rate' => ':title (:price/km)',
    ],
];

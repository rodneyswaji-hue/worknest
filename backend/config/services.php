<?php

return [

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'stripe' => [
        'key'             => env('STRIPE_KEY'),
        'secret'          => env('STRIPE_SECRET'),
        'webhook_secret'  => env('STRIPE_WEBHOOK_SECRET'),
        'price_starter'   => env('STRIPE_PRICE_STARTER'),
        'price_growth'    => env('STRIPE_PRICE_GROWTH'),
    ],

];

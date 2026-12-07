<?php

return [
    'plans' => [
        'free' => [
            'label' => 'Free',
            'monthly_price_pence' => 0,
            'monitor_limit' => 2,
            'minimum_interval_seconds' => 300,
            'advanced_workspace_features' => false,
            'downtime_webhooks' => false,
            'stripe_price_id' => null,
        ],
        'premium' => [
            'label' => 'Premium',
            'monthly_price_pence' => 2500,
            'monitor_limit' => 25,
            'minimum_interval_seconds' => 60,
            'advanced_workspace_features' => true,
            'downtime_webhooks' => true,
            'stripe_price_id' => env('STRIPE_PREMIUM_PRICE_ID'),
        ],
        'ultra' => [
            'label' => 'Ultra',
            'monthly_price_pence' => 6000,
            'monitor_limit' => 200,
            'minimum_interval_seconds' => 60,
            'advanced_workspace_features' => true,
            'downtime_webhooks' => true,
            'stripe_price_id' => env('STRIPE_ULTRA_PRICE_ID'),
        ],
    ],
];

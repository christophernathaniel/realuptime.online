<?php

use Inertia\Testing\AssertableInertia as Assert;

test('marketing pages render successfully', function () {
    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('marketing/home')->has('canRegister'));

    $this->get(route('features.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('marketing/features')->has('canRegister'));

    $this->get(route('features.show', ['slug' => 'website-monitoring']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('marketing/feature-show')->where('slug', 'website-monitoring')->has('canRegister'));

    $this->get(route('pricing'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('marketing/pricing')->has('canRegister'));

    $this->get(route('about'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('marketing/about')->has('canRegister'));

    $this->get(route('careers'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('marketing/careers')->has('canRegister'));

    $this->get(route('privacy-policy'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('marketing/privacy')->has('canRegister'));

    $this->get(route('terms-and-conditions'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('marketing/terms')->has('canRegister'));
});

test('public plan comparisons reflect the configured membership limits and prices', function (string $route) {
    config([
        'membership.plans.free.monitor_limit' => 3,
        'membership.plans.premium.monthly_price_pence' => 2750,
        'realuptime.dispatch.minimum_interval_seconds' => 120,
    ]);

    $this->get(route($route))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('plans', 3)
            ->where('plans.0.monitorLimit', 3)
            ->where('plans.1.monthlyPricePence', 2750)
            ->where('plans.1.intervalSeconds', 120)
        );
})->with(['home', 'pricing']);

test('invalid feature pages return not found', function () {
    $this->get(route('features.show', ['slug' => 'not-a-feature']))
        ->assertNotFound()
        ->assertInertia(fn (Assert $page) => $page->component('errors/not-found')->has('canRegister'));
});

test('plans route redirects to pricing', function () {
    $this->get(route('plans'))
        ->assertRedirect(route('pricing'));
});

test('sitemap route renders public marketing urls', function () {
    $this->get(route('sitemap'))
        ->assertOk()
        ->assertHeader('Content-Type', 'application/xml')
        ->assertSee(route('home'), false)
        ->assertSee(route('pricing'), false)
        ->assertSee(route('features.show', ['slug' => 'website-monitoring']), false);
});

test('unknown web routes render the custom not found page', function () {
    $this->get('/this-page-does-not-exist')
        ->assertNotFound()
        ->assertInertia(fn (Assert $page) => $page->component('errors/not-found')
            ->where('auth.user', null)
            ->where('appUrl', config('app.url'))
            ->has('canRegister'));
});

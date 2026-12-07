<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

it('renders the membership settings page', function () {
    $user = User::factory()->premium()->create();

    $this->actingAs($user)
        ->get('/settings/membership')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('settings/membership')
            ->where('membership.currentPlan.value', 'premium')
            ->where('membership.currentPlan.priceLabel', '£25.00 / month')
            ->where('membership.currentPlan.monitorLimit', 25)
            ->where('membership.plans.0.monitorLimit', 2)
            ->where('membership.plans.1.priceLabel', '£25.00 / month')
            ->where('membership.plans.1.monitorLimit', 25)
            ->where('membership.plans.2.priceLabel', '£60.00 / month')
            ->where('membership.plans.2.monitorLimit', 200)
            ->where('membership.currentPlan.advancedFeaturesUnlocked', true));
});

it('renders the actual membership plan for platform admins', function () {
    $user = User::factory()->admin()->create();
    config()->set('realuptime.admin.main_admin_email', $user->email);

    $this->actingAs($user)
        ->get('/settings/membership')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('settings/membership')
            ->where('membership.currentPlan.label', 'Free')
            ->where('membership.currentPlan.monitorLimitLabel', '2')
            ->where('membership.currentPlan.priceLabel', 'Free')
            ->where('membership.currentPlan.isAdmin', true));
});

it('rejects unsigned Stripe webhooks when signature verification is configured', function () {
    config()->set('cashier.webhook.secret', 'whsec_test');

    $this->postJson('/stripe/webhook', [
        'type' => 'customer.subscription.updated',
    ])->assertForbidden();
});

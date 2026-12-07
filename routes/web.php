<?php

use App\Http\Controllers\Admin\AdminUserController;
use App\Http\Controllers\Admin\AdminUserSubscriptionController;
use App\Http\Controllers\Auth\OAuthController;
use App\Http\Controllers\MarketingPageController;
use App\Http\Controllers\Monitoring\ApiTokenController;
use App\Http\Controllers\Monitoring\HeartbeatController;
use App\Http\Controllers\Monitoring\IncidentController;
use App\Http\Controllers\Monitoring\MaintenanceWindowController;
use App\Http\Controllers\Monitoring\MonitorController;
use App\Http\Controllers\Monitoring\MonitoringSectionController;
use App\Http\Controllers\Monitoring\NotificationContactController;
use App\Http\Controllers\Monitoring\PublicStatusPageController;
use App\Http\Controllers\Monitoring\StatusPageController;
use App\Http\Controllers\Monitoring\StatusPageIncidentController;
use App\Http\Controllers\Monitoring\WorkspaceIntegrationController;
use App\Http\Controllers\Monitoring\WorkspaceMembershipController;
use Illuminate\Support\Facades\Route;

Route::get('/', [MarketingPageController::class, 'home'])->name('home');
Route::get('/features', [MarketingPageController::class, 'features'])->name('features.index');
Route::get('/features/{slug}', [MarketingPageController::class, 'feature'])->name('features.show');
Route::get('/pricing', [MarketingPageController::class, 'pricing'])->name('pricing');
Route::get('/plans', [MarketingPageController::class, 'plans'])->name('plans');
Route::get('/about', [MarketingPageController::class, 'about'])->name('about');
Route::get('/careers', [MarketingPageController::class, 'careers'])->name('careers');
Route::get('/privacy-policy', [MarketingPageController::class, 'privacy'])->name('privacy-policy');
Route::get('/terms-and-conditions', [MarketingPageController::class, 'terms'])->name('terms-and-conditions');
Route::get('/sitemap.xml', [MarketingPageController::class, 'sitemap'])->name('sitemap');

Route::post('heartbeat/{token}', [HeartbeatController::class, 'store'])
    ->middleware('throttle:heartbeat')
    ->whereUlid('token')
    ->name('heartbeat.store');
Route::get('auth/{provider}/redirect', [OAuthController::class, 'redirect'])
    ->middleware('recent.auth:900')
    ->name('oauth.redirect');
Route::get('auth/{provider}/callback', [OAuthController::class, 'callback'])->name('oauth.callback');
Route::get('status/{ownerKey}/{statusPage}', [PublicStatusPageController::class, 'show'])
    ->name('public-status-pages.show');

Route::middleware(['auth'])->group(function () {
    Route::get('workspace-invitations/{token}', [WorkspaceMembershipController::class, 'show'])
        ->whereUuid('token')
        ->name('workspace-invitations.show');
    Route::post('workspace-invitations/{token}', [WorkspaceMembershipController::class, 'accept'])
        ->middleware('throttle:6,1')
        ->whereUuid('token')
        ->name('workspace-invitations.accept');
    Route::post('workspaces/switch', [WorkspaceMembershipController::class, 'switch'])->name('workspaces.switch');
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', [MonitorController::class, 'index'])->name('dashboard');
    Route::get('monitors', [MonitorController::class, 'index'])->name('monitors.index');
    Route::get('monitors/create', [MonitorController::class, 'create'])->name('monitors.create');
    Route::post('monitors', [MonitorController::class, 'store'])->name('monitors.store');
    Route::get('monitors/{monitor:public_id}', [MonitorController::class, 'show'])->name('monitors.show');
    Route::get('monitors/{monitor:public_id}/edit', [MonitorController::class, 'edit'])->name('monitors.edit');
    Route::put('monitors/{monitor:public_id}', [MonitorController::class, 'update'])->name('monitors.update');
    Route::post('monitors/{monitor:public_id}/toggle', [MonitorController::class, 'toggle'])->name('monitors.toggle');
    Route::post('monitors/{monitor:public_id}/run-now', [MonitorController::class, 'runNow'])->name('monitors.run-now');
    Route::post('monitors/{monitor:public_id}/test-notification', [MonitorController::class, 'testNotification'])
        ->middleware('throttle:6,1')
        ->name('monitors.test-notification');
    Route::delete('monitors/{monitor:public_id}', [MonitorController::class, 'destroy'])->name('monitors.destroy');

    Route::middleware('workspace.feature:advanced')->group(function () {
        Route::get('workspace/monitor-options', [MonitoringSectionController::class, 'monitorOptions'])->name('workspace.monitor-options');
        Route::post('notification-contacts', [NotificationContactController::class, 'store'])->name('notification-contacts.store');
        Route::put('notification-contacts/{notificationContact}', [NotificationContactController::class, 'update'])->name('notification-contacts.update');
        Route::delete('notification-contacts/{notificationContact}', [NotificationContactController::class, 'destroy'])->name('notification-contacts.destroy');
        Route::post('workspace-integrations', [WorkspaceIntegrationController::class, 'store'])->name('workspace-integrations.store');
        Route::put('workspace-integrations/{workspaceIntegration}', [WorkspaceIntegrationController::class, 'update'])->name('workspace-integrations.update');
        Route::post('workspace-integrations/{workspaceIntegration}/test', [WorkspaceIntegrationController::class, 'test'])
            ->middleware('throttle:6,1')
            ->name('workspace-integrations.test');
        Route::delete('workspace-integrations/{workspaceIntegration}', [WorkspaceIntegrationController::class, 'destroy'])->name('workspace-integrations.destroy');
        Route::post('api-tokens', [ApiTokenController::class, 'store'])
            ->middleware('recent.auth:900')
            ->name('api-tokens.store');
        Route::delete('api-tokens/{apiToken}', [ApiTokenController::class, 'destroy'])
            ->middleware('recent.auth:900')
            ->name('api-tokens.destroy');

        Route::post('status-pages', [StatusPageController::class, 'store'])->name('status-pages.store');
        Route::put('status-pages/{statusPage}', [StatusPageController::class, 'update'])->name('status-pages.update');
        Route::delete('status-pages/{statusPage}', [StatusPageController::class, 'destroy'])->name('status-pages.destroy');
        Route::post('status-pages/{statusPage}/incidents', [StatusPageIncidentController::class, 'store'])->name('status-pages.incidents.store');
        Route::post('status-page-incidents/{statusPageIncident}/updates', [StatusPageIncidentController::class, 'storeUpdate'])->name('status-page-incidents.updates.store');
        Route::delete('status-page-incidents/{statusPageIncident}', [StatusPageIncidentController::class, 'destroy'])->name('status-page-incidents.destroy');

        Route::post('maintenance-windows', [MaintenanceWindowController::class, 'store'])->name('maintenance-windows.store');
        Route::put('maintenance-windows/{maintenanceWindow}', [MaintenanceWindowController::class, 'update'])->name('maintenance-windows.update');
        Route::delete('maintenance-windows/{maintenanceWindow}', [MaintenanceWindowController::class, 'destroy'])->name('maintenance-windows.destroy');

        Route::get('incidents', [MonitoringSectionController::class, 'incidents'])->name('incidents.index');
        Route::get('incidents/{incident}', [IncidentController::class, 'show'])->name('incidents.show');
        Route::put('incidents/{incident}', [IncidentController::class, 'update'])->name('incidents.update');
        Route::delete('incidents/{incident}', [IncidentController::class, 'destroy'])->name('incidents.destroy');
        Route::get('status-pages', [MonitoringSectionController::class, 'statusPages'])->name('status-pages.index');
        Route::get('maintenance', [MonitoringSectionController::class, 'maintenance'])->name('maintenance.index');
        Route::get('team-members', [MonitoringSectionController::class, 'team'])->name('team-members.index');
        Route::post('team-members/invitations', [WorkspaceMembershipController::class, 'store'])
            ->middleware('throttle:6,1')
            ->name('team-members.invitations.store');
        Route::delete('team-members/invitations/{workspaceMembership}', [WorkspaceMembershipController::class, 'destroy'])->name('team-members.invitations.destroy');
        Route::get('integrations', [MonitoringSectionController::class, 'integrations'])->name('integrations.index');
    });
});

Route::middleware(['auth', 'verified', 'admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('users', [AdminUserController::class, 'index'])->name('users.index');
    Route::get('users/{user}', [AdminUserController::class, 'show'])->name('users.show');

    Route::middleware('recent.auth:900')->group(function () {
        Route::post('users', [AdminUserController::class, 'store'])->name('users.store');
        Route::patch('users/{user}', [AdminUserController::class, 'update'])->name('users.update');
        Route::patch('users/{user}/subscription', [AdminUserSubscriptionController::class, 'update'])->name('users.subscription.update');
        Route::post('users/{user}/subscription/reactivate', [AdminUserSubscriptionController::class, 'reactivate'])->name('users.subscription.reactivate');
        Route::delete('users/{user}/subscription', [AdminUserSubscriptionController::class, 'destroy'])->name('users.subscription.destroy');
        Route::patch('users/{user}/membership', [AdminUserController::class, 'updateMembership'])->name('users.membership.update');
        Route::patch('users/{user}/support-extension', [AdminUserController::class, 'extendSupportMembership'])->name('users.support-extension.extend');
        Route::delete('users/{user}/support-extension', [AdminUserController::class, 'clearSupportMembership'])->name('users.support-extension.clear');
        Route::delete('users/{user}', [AdminUserController::class, 'destroy'])->name('users.destroy');
    });
});

require __DIR__.'/settings.php';

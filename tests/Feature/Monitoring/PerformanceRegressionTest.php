<?php

use App\Http\Middleware\HandleInertiaRequests;
use App\Jobs\RefreshMonitorMetadataJob;
use App\Jobs\RunMonitorCheckJob;
use App\Models\CheckResult;
use App\Models\Monitor;
use App\Models\StatusPage;
use App\Models\User;
use App\Services\Monitoring\MonitorPresenter;
use App\Services\Monitoring\MonitorRunner;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Queue;

uses(RefreshDatabase::class);

it('queues an on-demand check from the monitor screen', function () {
    Queue::fake();

    $user = User::factory()->create();
    $monitor = Monitor::query()->create([
        'user_id' => $user->id,
        'name' => 'Main website',
        'type' => Monitor::TYPE_HTTP,
        'status' => Monitor::STATUS_UP,
        'target' => 'https://example.com',
        'request_method' => 'GET',
        'interval_seconds' => 300,
        'timeout_seconds' => 30,
        'retry_limit' => 2,
        'region' => 'North America',
    ]);

    $this->actingAs($user)
        ->post(route('monitors.run-now', $monitor))
        ->assertRedirect()
        ->assertSessionHas('success', 'Queued an on-demand check for Main website.');

    Queue::assertPushed(
        RunMonitorCheckJob::class,
        fn (RunMonitorCheckJob $job) => $job->monitorId === $monitor->id
    );

    $this->actingAs($user)
        ->post(route('monitors.run-now', $monitor))
        ->assertRedirect()
        ->assertSessionHas('error', 'This monitor already ran or was queued within its allowed check interval.');

    Queue::assertPushed(RunMonitorCheckJob::class, 1);
});

it('queues metadata refresh work after a successful https check', function () {
    Queue::fake();
    Http::fake([
        'https://example.com/health' => Http::response('ok', 200),
    ]);

    $user = User::factory()->premium()->create();
    $monitor = Monitor::query()->create([
        'user_id' => $user->id,
        'name' => 'Secure API',
        'type' => Monitor::TYPE_HTTP,
        'status' => Monitor::STATUS_UP,
        'target' => 'https://example.com/health',
        'request_method' => 'GET',
        'interval_seconds' => 60,
        'timeout_seconds' => 5,
        'retry_limit' => 1,
        'follow_redirects' => true,
        'region' => 'North America',
        'last_status_changed_at' => now()->subMinutes(10),
    ]);

    $outcome = app(MonitorRunner::class)->runMonitor($monitor->fresh(['notificationContacts', 'user']));

    expect($outcome->status)->toBe('up');

    Queue::assertPushed(
        RefreshMonitorMetadataJob::class,
        fn (RefreshMonitorMetadataJob $job) => $job->monitorId === $monitor->id
    );
});

it('builds monitor detail history from current-monitor aggregate queries', function () {
    CarbonImmutable::setTestNow('2026-03-10 12:00:00');

    $user = User::factory()->create();
    $monitor = Monitor::query()->create([
        'user_id' => $user->id,
        'name' => 'Primary API',
        'type' => Monitor::TYPE_HTTP,
        'status' => Monitor::STATUS_UP,
        'target' => 'https://example.com/health',
        'request_method' => 'GET',
        'interval_seconds' => 60,
        'timeout_seconds' => 5,
        'retry_limit' => 1,
        'region' => 'Europe',
        'last_checked_at' => now()->subMinute(),
        'last_status_changed_at' => now()->subDay(),
    ]);
    $otherMonitor = Monitor::query()->create([
        'user_id' => $user->id,
        'name' => 'Noisy API',
        'type' => Monitor::TYPE_HTTP,
        'status' => Monitor::STATUS_DOWN,
        'target' => 'https://noise.example.com/health',
        'request_method' => 'GET',
        'interval_seconds' => 60,
        'timeout_seconds' => 5,
        'retry_limit' => 1,
        'region' => 'North America',
        'last_checked_at' => now()->subMinute(),
        'last_status_changed_at' => now()->subDay(),
    ]);

    $rows = [];

    foreach (range(0, 143) as $index) {
        $checkedAt = now()->subMinutes(($index * 10) + 1);
        $rows[] = [
            'monitor_id' => $monitor->id,
            'status' => $index % 12 === 0 ? 'down' : 'up',
            'checked_at' => $checkedAt,
            'attempts' => 1,
            'response_time_ms' => 100 + $index,
            'http_status_code' => $index % 12 === 0 ? 500 : 200,
            'meta' => json_encode(['slow' => $index % 15 === 0]),
            'created_at' => $checkedAt,
            'updated_at' => $checkedAt,
        ];
        $rows[] = [
            'monitor_id' => $otherMonitor->id,
            'status' => 'down',
            'checked_at' => $checkedAt,
            'attempts' => 1,
            'response_time_ms' => 9999,
            'http_status_code' => 500,
            'meta' => json_encode(['slow' => true]),
            'created_at' => $checkedAt,
            'updated_at' => $checkedAt,
        ];
    }

    foreach (array_chunk($rows, 100) as $chunk) {
        DB::table('check_results')->insert($chunk);
    }

    DB::flushQueryLog();
    DB::enableQueryLog();

    $history = app(MonitorPresenter::class)
        ->showHistory($monitor->fresh(), 'day', '1h')['monitorHistory'];

    $queries = collect(DB::getQueryLog())->pluck('query')->implode("\n");

    DB::disableQueryLog();
    CarbonImmutable::setTestNow();

    expect($history['responseTimeSignals']['sampleCount'])->toBe(144);
    expect($history['responseTimeSignals']['failedChecks'])->toBe(12);
    expect($history['responseTimeSignals']['slowChecks'])->toBe(10);
    expect($history['responseTimeStats']['average'])->toBe(172);
    expect($history['responseTimeStats']['median'])->toBe(172);
    expect($history['responseTimeStats']['p95'])->toBe(236);
    expect($history['responseTimeChart'])->toHaveCount(24);
    expect($queries)->not->toContain('"response_time_ms", "meta" from "check_results"');
});

it('builds reliability and latency detail payloads independently', function () {
    $user = User::factory()->create();
    $monitor = Monitor::query()->create([
        'user_id' => $user->id,
        'name' => 'Independent API',
        'type' => Monitor::TYPE_HTTP,
        'status' => Monitor::STATUS_UP,
        'target' => 'https://example.com/independent',
        'request_method' => 'GET',
        'interval_seconds' => 300,
        'timeout_seconds' => 30,
        'retry_limit' => 1,
        'region' => 'Europe',
    ]);
    $monitor->checkResults()->create([
        'status' => 'up',
        'checked_at' => now()->subMinute(),
        'attempts' => 1,
        'response_time_ms' => 150,
        'http_status_code' => 200,
    ]);

    $presenter = app(MonitorPresenter::class);
    $reliability = $presenter->showReliability($monitor->fresh())['monitorReliability'];
    $latency = $presenter->showLatency($monitor->fresh(), 'day', '1h')['monitorLatency'];

    expect($reliability)
        ->toHaveKeys(['last24Bars', 'last24Stats', 'last365Days', 'mtbf'])
        ->not->toHaveKey('responseTimeChart');
    expect($latency)
        ->toHaveKeys(['responseTimeChart', 'responseTimeStats', 'responseTimeSignals'])
        ->not->toHaveKey('last24Bars');
});

it('keeps monitor core query count flat across attached status pages', function () {
    $user = User::factory()->create();
    $monitor = Monitor::query()->create([
        'user_id' => $user->id,
        'name' => 'Status page API',
        'type' => Monitor::TYPE_HTTP,
        'status' => Monitor::STATUS_UP,
        'target' => 'https://example.com/status',
        'request_method' => 'GET',
        'interval_seconds' => 300,
        'timeout_seconds' => 30,
        'retry_limit' => 1,
        'region' => 'Europe',
    ]);

    foreach (range(1, 12) as $index) {
        $statusPage = StatusPage::query()->create([
            'user_id' => $user->id,
            'name' => "Status {$index}",
            'slug' => "status-{$index}",
            'published' => true,
        ]);
        $statusPage->monitors()->attach($monitor);
    }

    DB::flushQueryLog();
    DB::enableQueryLog();

    $payload = app(MonitorPresenter::class)->showPage($monitor->fresh());
    $queries = collect(DB::getQueryLog());

    DB::disableQueryLog();

    $userQueries = $queries->filter(fn (array $query) => str_contains($query['query'], 'from "users"'));

    expect($payload['monitor']['statusPages'])->toHaveCount(12);
    expect($userQueries)->toHaveCount(2);
});

it('groups fallback chart queries across monitors and keeps their failed hours separate', function () {
    $user = User::factory()->create();
    $now = now()->startOfSecond();
    $this->travelTo($now);

    foreach ([1, 5, 10, 15] as $offset) {
        $monitor = $user->monitors()->create([
            'name' => "API $offset",
            'type' => Monitor::TYPE_HTTP,
            'status' => Monitor::STATUS_UP,
            'last_checked_at' => $now->copy()->subMinutes(3),
        ]);
        foreach (['up' => 20, 'down' => $offset] as $status => $hours) {
            $monitor->checkResults()->create([
                'status' => $status,
                'checked_at' => $now->copy()->subHours($hours)->subMinute(),
            ]);
        }
    }

    DB::enableQueryLog();
    $data = app(MonitorPresenter::class)->indexPage($user);
    $historyQueries = collect(DB::getQueryLog())->filter(fn ($entry) => str_contains($entry['query'], 'check_results'));
    DB::disableQueryLog();

    expect($historyQueries)->toHaveCount(2);
    foreach ($data['monitors'] as $item) {
        $offset = (int) substr($item['name'], 4);
        expect($item['uptimePercentLabel'])->toBe('50%')
            ->and($item['bars'][23 - $offset])->toBe('down')
            ->and($item['bars'][3])->toBe('up')
            ->and($item['bars'][23])->toBe('unknown');
    }
});

it('loads public uptime percentages without hydrating individual check results', function () {
    $user = User::factory()->create();
    $page = $user->statusPages()->create(['name' => 'Services', 'slug' => 'services', 'published' => true]);
    $monitor = $user->monitors()->create([
        'name' => 'API',
        'type' => Monitor::TYPE_HTTP,
        'status' => Monitor::STATUS_UP,
        'last_checked_at' => now()->subMinute(),
    ]);
    $page->monitors()->attach($monitor);
    foreach (['up', 'up', 'down', 'up'] as $index => $status) {
        $monitor->checkResults()->create(['status' => $status, 'checked_at' => now()->subMinutes($index + 1)]);
    }

    $hydrated = 0;
    CheckResult::retrieved(function () use (&$hydrated): void {
        $hydrated++;
    });

    $props = app(MonitorPresenter::class)->publicStatusPage($page);
    expect($props['statusPage']['monitors'][0]['uptimeLabel'])->toBe('75%')
        ->and($hydrated)->toBe(0);
});

it('skips unrelated core and workspace queries during deferred capability requests', function (bool $detail) {
    $user = User::factory()->create();
    $monitor = $user->monitors()->create(['name' => 'API', 'type' => Monitor::TYPE_HTTP]);
    $url = $detail ? route('monitors.show', $monitor) : route('monitors.index');
    $component = $detail ? 'monitors/show' : 'monitors/index';
    $prop = $detail ? 'monitorCapabilities' : 'capabilities';

    DB::enableQueryLog();
    $this->actingAs($user)->get($url, [
        'X-Inertia' => 'true',
        'X-Inertia-Version' => app(HandleInertiaRequests::class)->version(request()) ?? '',
        'X-Inertia-Partial-Component' => $component,
        'X-Inertia-Partial-Data' => $prop,
    ])->assertOk()->assertJsonPath("props.$prop", [])->assertJsonMissingPath('props.workspace');
    $queries = collect(DB::getQueryLog())->pluck('query')->implode("\n");
    DB::disableQueryLog();

    expect($queries)->not->toContain('notification_logs', 'heartbeat_events', 'check_results', 'workspace_memberships');
})->with(['monitor list' => false, 'monitor detail' => true]);

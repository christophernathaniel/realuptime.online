<?php

namespace App\Http\Controllers\Monitoring;

use App\Http\Controllers\Controller;
use App\Services\Monitoring\MonitorPresenter;
use App\Support\WorkspaceResolver;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MonitoringSectionController extends Controller
{
    public function __construct(
        protected MonitorPresenter $presenter,
        protected WorkspaceResolver $workspaces,
    ) {}

    public function monitorOptions(Request $request): JsonResponse
    {
        $input = $request->validate([
            'monitor_query' => ['nullable', 'string', 'max:255'],
            'monitor_page' => ['sometimes', 'integer', 'min:1', 'max:1000000'],
        ]);

        return response()->json($this->presenter->searchMonitorOptions(
            $this->workspaces->current($request),
            trim($input['monitor_query'] ?? ''),
            (int) ($input['monitor_page'] ?? 1),
        ));
    }

    public function incidents(Request $request): Response
    {
        return Inertia::render('monitoring/incidents', $this->presenter->incidents(
            $this->workspaces->current($request),
            max(1, $request->integer('page', 1)),
            $request->string('status')->toString(),
        ));
    }

    public function statusPages(Request $request): Response
    {
        return Inertia::render('monitoring/status-pages', $this->presenter->statusPages(
            $this->workspaces->current($request),
            max(1, $request->integer('page', 1)),
            (string) $request->query('monitor_query', ''),
            max(1, $request->integer('monitor_page', 1)),
        ));
    }

    public function maintenance(Request $request): Response
    {
        $focusMonitor = (string) $request->query('monitor', '');
        $legacyFocusMonitorId = $request->integer('monitor_id');

        return Inertia::render('monitoring/maintenance', $this->presenter->maintenance(
            $this->workspaces->current($request),
            $focusMonitor !== '' ? $focusMonitor : ($legacyFocusMonitorId > 0 ? (string) $legacyFocusMonitorId : null),
            max(1, $request->integer('history_page', 1)),
            (string) $request->query('monitor_query', ''),
            max(1, $request->integer('monitor_page', 1)),
        ));
    }

    public function team(Request $request): Response
    {
        return Inertia::render('monitoring/team', $this->presenter->team(
            $request->user(),
            $this->workspaces->current($request),
        ));
    }

    public function integrations(Request $request): Response
    {
        return Inertia::render('monitoring/integrations', $this->presenter->integrations(
            $this->workspaces->current($request),
            max(1, $request->integer('logs_page', 1)),
        ));
    }
}

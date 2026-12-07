<?php

namespace App\Services\Monitoring;

use App\Models\Incident;
use App\Models\NotificationLog;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class MonitoringDataPruner
{
    public function __construct(
        protected CheckResultRollupCompactor $compactor,
    ) {}

    /**
     * @return array{
     *     notification_logs_deleted: int,
     *     degraded_incidents_deleted: int,
     *     raw_results_rolled: int,
     *     fine_rollups_written: int,
     *     fine_rollups_compacted: int,
     *     daily_rollups_written: int,
     *     expired_raw_results_deleted: int,
     *     expired_rollups_deleted: int
     * }
     */
    public function prune(?CarbonImmutable $now = null): array
    {
        $now ??= CarbonImmutable::now()->startOfSecond();
        $notificationLogRetentionDays = max(1, (int) config('realuptime.retention.notification_logs_days', 30));
        $degradedIncidentLimit = max(1, (int) config('realuptime.retention.degraded_incidents_per_account', 100));
        $chunkSize = max(100, (int) config('realuptime.retention.prune_chunk_size', 1000));
        $notificationLogCutoff = $now->subDays($notificationLogRetentionDays);
        $deletedLogs = 0;

        NotificationLog::query()
            ->select('id')
            ->where('created_at', '<', $notificationLogCutoff)
            ->orderBy('id')
            ->chunkById($chunkSize, function (Collection $logs) use (&$deletedLogs): void {
                $logIds = $logs->pluck('id')->all();

                if ($logIds === []) {
                    return;
                }

                $deletedLogs += NotificationLog::query()
                    ->whereKey($logIds)
                    ->delete();
            });

        return [
            'notification_logs_deleted' => $deletedLogs,
            'degraded_incidents_deleted' => $this->pruneResolvedDegradedIncidents($degradedIncidentLimit, $chunkSize),
            ...$this->compactor->compact($now),
        ];
    }

    protected function pruneResolvedDegradedIncidents(int $limit, int $chunkSize): int
    {
        $deletedIncidents = 0;
        $rankedIncidents = Incident::query()
            ->join('monitors', 'monitors.id', '=', 'incidents.monitor_id')
            ->where('incidents.type', Incident::TYPE_DEGRADED_PERFORMANCE)
            ->whereNotNull('incidents.resolved_at')
            ->select('incidents.id')
            ->selectRaw(
                'ROW_NUMBER() OVER (PARTITION BY monitors.user_id ORDER BY incidents.started_at DESC, incidents.id DESC) AS retention_rank'
            );

        DB::query()
            ->fromSub($rankedIncidents, 'ranked_incidents')
            ->select('id')
            ->where('retention_rank', '>', $limit)
            ->orderBy('id')
            ->chunkById($chunkSize, function (Collection $incidents) use (&$deletedIncidents): void {
                $incidentIds = $incidents->pluck('id')->all();

                if ($incidentIds === []) {
                    return;
                }

                $deletedIncidents += Incident::query()
                    ->whereKey($incidentIds)
                    ->delete();
            });

        return $deletedIncidents;
    }
}

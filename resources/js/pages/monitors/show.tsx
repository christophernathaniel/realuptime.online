import {
    Deferred,
    Head,
    Link,
    router,
    useForm,
    usePage,
} from '@inertiajs/react';
import {
    BellRing,
    CalendarDays,
    ExternalLink,
    Pause,
    Pencil,
    Play,
    Trash2,
} from 'lucide-react';
import type { ChangeEvent } from 'react';
import { useState } from 'react';
import { confirmAction } from '@/components/monitoring/confirm-action';
import { CopyValueButton } from '@/components/monitoring/copy-value-button';
import { PageCard } from '@/components/monitoring/page-card';
import { RegionMap } from '@/components/monitoring/region-map';
import { ResponseTimeChart } from '@/components/monitoring/response-time-chart';
import { StatusChip, StatusDot } from '@/components/monitoring/status-chip';
import { UptimeBars } from '@/components/monitoring/uptime-bars';
import { WorkspacePageHeader } from '@/components/monitoring/workspace-page-header';
import { WorkspaceViews } from '@/components/monitoring/workspace-views';
import { usePageAutoRefresh } from '@/hooks/use-page-auto-refresh';
import MonitoringLayout from '@/layouts/monitoring-layout';
import type {
    CapabilityHealth,
    DetailedMonitor,
    MaintenanceFormData,
    MonitorLatency,
    MonitorReliability,
} from '@/types/monitoring';

const refreshProps = ['monitor'];
const monitorViews = [
    { key: 'overview', label: 'Overview' },
    { key: 'performance', label: 'Performance' },
    { key: 'activity', label: 'Activity' },
    { key: 'configuration', label: 'Configuration' },
];

type MonitorShowProps = {
    monitor: DetailedMonitor;
    monitorReliability?: MonitorReliability;
    monitorLatency?: MonitorLatency;
    monitorCapabilities?: CapabilityHealth[];
};

function StatBlock({
    label,
    value,
    subtext,
    valueClassName = 'text-positive',
}: {
    label: string;
    value: string;
    subtext: string;
    valueClassName?: string;
}) {
    return (
        <div>
            <div className="text-xs font-semibold text-muted-foreground">
                {label}
            </div>
            <div
                className={`mt-1.5 text-2xl font-semibold tracking-tight tabular-nums ${valueClassName}`}
            >
                {value}
            </div>
            <div className="mt-1 text-sm text-muted-foreground">{subtext}</div>
        </div>
    );
}

function MetricPanel({
    title,
    value,
    caption,
}: {
    title: string;
    value: string;
    caption: string;
}) {
    return (
        <div>
            <div className="text-sm font-semibold text-muted-foreground">
                {title}
            </div>
            <div className="mt-2 text-[30px] font-semibold tracking-tight text-foreground lg:text-[34px]">
                {value}
            </div>
            <div className="text-sm text-muted-foreground">{caption}</div>
        </div>
    );
}

function SignalWindowCard({
    title,
    uptimeLabel,
    bars,
    incidentsCount,
    downtimeLabel,
    note,
}: {
    title: string;
    uptimeLabel: string;
    bars: MonitorReliability['last24Bars'];
    incidentsCount: number;
    downtimeLabel: string;
    note: string;
}) {
    return (
        <PageCard className="p-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-sm font-semibold text-muted-foreground">
                    {title}
                </div>
                <div className="text-[22px] font-semibold tracking-tight text-foreground">
                    {uptimeLabel}
                </div>
            </div>
            <div className="mt-5">
                <UptimeBars bars={bars} />
            </div>
            <div className="mt-3 text-[13px] text-muted-foreground">{note}</div>
            <div className="mt-4 text-sm text-muted-foreground">
                {incidentsCount} incidents, {downtimeLabel}
            </div>
        </PageCard>
    );
}

function InfoTile({
    label,
    value,
    hint,
}: {
    label: string;
    value: string;
    hint: string;
}) {
    return (
        <div className="rounded-xl border border-border bg-muted px-4 py-4">
            <div className="text-[13px] tracking-[0.1em] text-muted-foreground uppercase">
                {label}
            </div>
            <div className="mt-2 text-[16px] font-semibold tracking-[-0.03em] break-words text-foreground sm:text-[18px]">
                {value}
            </div>
            <div className="mt-1 text-[14px] break-words text-muted-foreground">
                {hint}
            </div>
        </div>
    );
}

function LoadingPanel({
    title,
    description,
    className = 'p-6',
}: {
    title: string;
    description: string;
    className?: string;
}) {
    return (
        <PageCard className={className}>
            <div className="text-xl font-semibold tracking-tight text-foreground">
                {title}
            </div>
            <div className="mt-2 text-sm text-muted-foreground">
                {description}
            </div>
        </PageCard>
    );
}

function formatMilliseconds(value: number | null) {
    return value !== null ? `${value} ms` : 'N/A';
}

function formatPercentage(value: number | null) {
    if (value === null) {
        return 'N/A';
    }

    return `${value.toFixed(value % 1 === 0 ? 0 : 2)}%`;
}

export default function MonitorShow({
    monitor,
    monitorReliability,
    monitorLatency,
    monitorCapabilities,
}: MonitorShowProps) {
    const [pending, setPending] = useState('');
    const {
        url,
        props: { workspace },
    } = usePage<{
        workspace?: {
            current?: {
                membership?: {
                    advancedFeaturesUnlocked: boolean;
                    manageUrl: string | null;
                };
            };
        };
    }>();
    const requestedView = new URL(url, 'http://localhost').searchParams.get(
        'view',
    );
    const section =
        monitorViews.find((view) => view.key === requestedView)?.key ??
        'overview';
    const membership = workspace?.current?.membership;
    const advanced = Boolean(membership?.advancedFeaturesUnlocked);
    const runAction = (action: 'run-now' | 'test-notification' | 'toggle') => {
        setPending(action);
        router.post(
            `/monitors/${monitor.publicId}/${action}`,
            {},
            { preserveScroll: true, onFinish: () => setPending('') },
        );
    };
    const actionClass =
        'inline-flex min-h-9 items-center justify-center gap-2 rounded-full border border-border bg-card px-3.5 text-sm font-semibold text-foreground hover:bg-muted disabled:opacity-50';
    const statusColor =
        monitor.status === 'down'
            ? 'text-negative'
            : monitor.status === 'up'
              ? 'text-positive'
              : 'text-muted-foreground';
    const [showMaintenanceForm, setShowMaintenanceForm] = useState(false);
    const maintenanceForm = useForm<MaintenanceFormData>(
        monitor.maintenanceDefaults,
    );

    usePageAutoRefresh({ only: refreshProps });

    const updateResponseRange = (event: ChangeEvent<HTMLSelectElement>) => {
        if (!monitorLatency) {
            return;
        }

        router.get(
            `/monitors/${monitor.publicId}`,
            {
                view: 'performance',
                response_range: event.target.value,
                response_granularity: monitorLatency.responseTimeGranularity,
            },
            {
                only: ['monitorLatency'],
                preserveScroll: true,
                preserveState: true,
                replace: true,
            },
        );
    };

    const updateResponseGranularity = (
        event: ChangeEvent<HTMLSelectElement>,
    ) => {
        if (!monitorLatency) {
            return;
        }

        router.get(
            `/monitors/${monitor.publicId}`,
            {
                view: 'performance',
                response_range: monitorLatency.responseTimeRange,
                response_granularity: event.target.value,
            },
            {
                only: ['monitorLatency'],
                preserveScroll: true,
                preserveState: true,
                replace: true,
            },
        );
    };

    return (
        <MonitoringLayout>
            <Head title={monitor.name} />
            <div className="mx-auto max-w-[90rem] space-y-4 sm:space-y-5">
                <WorkspacePageHeader
                    title={monitor.name}
                    back={{ href: '/monitors', label: 'Monitors' }}
                    description={
                        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span
                                className={`inline-flex items-center gap-1.5 font-semibold ${statusColor}`}
                            >
                                <StatusDot status={monitor.status} />
                                {monitor.currentStatusLabel}
                            </span>
                            <span aria-hidden>·</span>
                            <span>{monitor.typeLabel}</span>
                            <span aria-hidden>·</span>
                            <span>{monitor.region}</span>
                        </span>
                    }
                    actions={
                        <>
                            <Link
                                href={`/monitors/${monitor.publicId}/edit`}
                                className={actionClass}
                            >
                                <Pencil aria-hidden className="size-3.5" />
                                Edit monitor
                            </Link>
                            {monitor.status === 'paused' ? (
                                <button
                                    type="button"
                                    className="workspace-primary-action"
                                    disabled={Boolean(pending)}
                                    onClick={() => runAction('toggle')}
                                >
                                    <Play aria-hidden className="size-4" />
                                    {pending === 'toggle'
                                        ? 'Resuming…'
                                        : 'Resume monitor'}
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    className="workspace-primary-action"
                                    disabled={Boolean(pending)}
                                    onClick={() => runAction('run-now')}
                                >
                                    <Play aria-hidden className="size-4" />
                                    {pending === 'run-now'
                                        ? 'Queuing…'
                                        : 'Run check'}
                                </button>
                            )}
                        </>
                    }
                />
                <WorkspaceViews
                    label="Monitor sections"
                    current={section}
                    views={monitorViews}
                />
                {section === 'overview' && (
                    <div className="space-y-4">
                        <PageCard className="p-5 sm:p-6">
                            <h2 className="text-xl font-semibold tracking-tight">
                                Current status
                            </h2>
                            {monitor.target &&
                            /^https?:\/\//i.test(monitor.target) ? (
                                <a
                                    className="mt-1 inline-flex items-center gap-1.5 text-sm break-all text-brand-ink hover:underline"
                                    href={monitor.target}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    {monitor.target}
                                    <ExternalLink
                                        aria-hidden
                                        className="size-3.5 shrink-0"
                                    />
                                </a>
                            ) : (
                                <p className="mt-1 text-sm break-all text-muted-foreground">
                                    {monitor.targetLabel}
                                </p>
                            )}
                            <div className="mt-4 grid gap-4 border-t border-border pt-4 sm:grid-cols-3">
                                <StatBlock
                                    label="Live state"
                                    value={monitor.currentStatusLabel}
                                    subtext={monitor.currentStatusDurationLabel}
                                    valueClassName={statusColor}
                                />
                                <StatBlock
                                    label="Last check"
                                    value={monitor.lastCheckLabel}
                                    subtext={`Scheduled every ${monitor.checkedEveryLabel}`}
                                    valueClassName="text-foreground"
                                />
                                <StatBlock
                                    label="Probe region"
                                    value={monitor.lastProbeRegion}
                                    subtext={`Last queue lag: ${monitor.lastQueueLagLabel}`}
                                    valueClassName="text-foreground"
                                />
                            </div>
                        </PageCard>
                        <Deferred
                            data="monitorReliability"
                            fallback={
                                <div className="grid gap-4 md:grid-cols-3">
                                    <LoadingPanel
                                        title="Last 6 hours"
                                        description="Loading recent uptime segments…"
                                        className="p-5"
                                    />
                                    <LoadingPanel
                                        title="Last 24 hours"
                                        description="Loading daily uptime segments…"
                                        className="p-5"
                                    />
                                    <LoadingPanel
                                        title="Last 7 days"
                                        description="Loading weekly uptime segments…"
                                        className="p-5"
                                    />
                                </div>
                            }
                        >
                            {monitorReliability ? (
                                <div className="grid gap-4 md:grid-cols-3">
                                    <SignalWindowCard
                                        title="Last 6 hours"
                                        uptimeLabel={
                                            monitorReliability.last6Hours
                                                .uptimeLabel
                                        }
                                        bars={monitorReliability.last6Bars}
                                        incidentsCount={
                                            monitorReliability.last6Hours
                                                .incidentsCount
                                        }
                                        downtimeLabel={
                                            monitorReliability.last6Hours
                                                .downtimeLabel
                                        }
                                        note="Twelve 30-minute segments"
                                    />
                                    <SignalWindowCard
                                        title="Last 24 hours"
                                        uptimeLabel={
                                            monitorReliability.last24Stats
                                                .uptimeLabel
                                        }
                                        bars={monitorReliability.last24Bars}
                                        incidentsCount={
                                            monitorReliability.last24Stats
                                                .incidentsCount
                                        }
                                        downtimeLabel={
                                            monitorReliability.last24Stats
                                                .downtimeLabel
                                        }
                                        note="Twenty-four 1-hour segments"
                                    />
                                    <SignalWindowCard
                                        title="Last 7 days"
                                        uptimeLabel={
                                            monitorReliability.last7Days
                                                .uptimeLabel
                                        }
                                        bars={monitorReliability.last7Bars}
                                        incidentsCount={
                                            monitorReliability.last7Days
                                                .incidentsCount
                                        }
                                        downtimeLabel={
                                            monitorReliability.last7Days
                                                .downtimeLabel
                                        }
                                        note="Four segments per day"
                                    />
                                </div>
                            ) : null}
                        </Deferred>
                        {monitor.heartbeatUrl ? (
                            <PageCard className="p-6">
                                <div className="flex items-center justify-between gap-3">
                                    <h2 className="text-[24px] font-semibold tracking-tight text-foreground lg:text-[26px]">
                                        Heartbeat endpoint
                                    </h2>
                                    <CopyValueButton
                                        value={monitor.heartbeatUrl}
                                        label="Copy endpoint"
                                    />
                                </div>
                                <div className="mt-5 rounded-xl bg-muted px-4 py-3.5">
                                    <div className="text-xs tracking-[0.12em] text-muted-foreground uppercase">
                                        POST URL
                                    </div>
                                    <code className="mt-3 block text-[15px] break-all text-foreground">
                                        {monitor.heartbeatUrl}
                                    </code>
                                </div>
                                <div className="mt-5 grid gap-4 md:grid-cols-2">
                                    <div className="rounded-xl bg-muted px-4 py-3.5">
                                        <div className="text-sm text-muted-foreground">
                                            Last heartbeat
                                        </div>
                                        <div className="mt-2 text-[20px] font-semibold text-foreground">
                                            {monitor.lastHeartbeatLabel}
                                        </div>
                                    </div>
                                    <div className="rounded-xl bg-muted px-4 py-3.5">
                                        <div className="text-sm text-muted-foreground">
                                            Next expected deadline
                                        </div>
                                        <div className="mt-2 text-[20px] font-semibold text-foreground">
                                            {monitor.nextHeartbeatDeadlineLabel ??
                                                'Waiting for first ping'}
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-5 rounded-xl border border-border bg-muted px-4 py-3.5 text-[14px] text-muted-foreground">
                                    Send a `POST` request from your cron job or
                                    worker after it completes:
                                    <code className="mt-2 block break-all text-foreground">{`curl -X POST "${monitor.heartbeatUrl}"`}</code>
                                </div>
                            </PageCard>
                        ) : null}
                        <Deferred data="monitorCapabilities" fallback={null}>
                            {(() => {
                                const capabilities = monitorCapabilities ?? [];

                                if (capabilities.length === 0) {
                                    return null;
                                }

                                return (
                                    <PageCard className="p-6">
                                        <div className="flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
                                            <div>
                                                <div className="text-xl font-semibold tracking-tight text-foreground">
                                                    Customer-facing capabilities
                                                </div>
                                                <div className="mt-1 text-sm text-muted-foreground">
                                                    Use capabilities to
                                                    understand which customer
                                                    workflows are impacted when
                                                    this check changes state.
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mt-5 grid gap-4 xl:grid-cols-2">
                                            {capabilities.map((capability) => (
                                                <div
                                                    key={capability.id}
                                                    className="rounded-xl border border-border bg-muted px-4 py-4"
                                                >
                                                    <div className="flex items-start justify-between gap-3">
                                                        <div>
                                                            <div className="text-[18px] font-semibold text-foreground">
                                                                {
                                                                    capability.name
                                                                }
                                                            </div>
                                                            <div className="mt-1 text-sm text-muted-foreground">
                                                                {
                                                                    capability.regions
                                                                }
                                                            </div>
                                                        </div>
                                                        <span
                                                            className={
                                                                capability.tone ===
                                                                'up'
                                                                    ? 'rounded-full bg-positive/15 px-3 py-1 text-xs font-medium text-positive'
                                                                    : capability.tone ===
                                                                        'down'
                                                                      ? 'rounded-full bg-negative/15 px-3 py-1 text-xs font-medium text-negative'
                                                                      : capability.tone ===
                                                                          'maintenance'
                                                                        ? 'rounded-full bg-muted-foreground/15 px-3 py-1 text-xs font-medium text-muted-foreground'
                                                                        : 'rounded-full bg-primary/25 px-3 py-1 text-xs font-medium text-warning'
                                                            }
                                                        >
                                                            {capability.status}
                                                        </span>
                                                    </div>
                                                    <div className="mt-3 text-sm text-foreground">
                                                        {
                                                            capability.customerImpact
                                                        }
                                                    </div>
                                                    <div className="mt-3 text-sm text-muted-foreground">
                                                        {capability.summary}
                                                    </div>
                                                    <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted-foreground">
                                                        <span className="rounded-full bg-muted px-3 py-1">
                                                            {
                                                                capability.linkedChecks
                                                            }{' '}
                                                            linked checks
                                                        </span>
                                                        <span className="rounded-full bg-muted px-3 py-1">
                                                            {
                                                                capability.openIncidents
                                                            }{' '}
                                                            open incidents
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </PageCard>
                                );
                            })()}
                        </Deferred>
                    </div>
                )}
                {section === 'performance' && (
                    <div className="space-y-4">
                        {' '}
                        <Deferred
                            data="monitorLatency"
                            fallback={
                                <LoadingPanel
                                    title="Latency profile."
                                    description="Loading response-time history…"
                                />
                            }
                        >
                            {monitorLatency ? (
                                <PageCard className="p-6">
                                    <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                                        <div>
                                            <h2 className="text-[26px] font-semibold tracking-tight text-foreground lg:text-[28px]">
                                                Latency profile
                                            </h2>
                                        </div>
                                        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
                                            <label className="inline-flex w-full items-center justify-between gap-3 rounded-lg border border-border bg-muted px-3 py-2 text-sm text-foreground sm:w-auto sm:justify-start">
                                                <span className="text-muted-foreground">
                                                    Window
                                                </span>
                                                <select
                                                    value={
                                                        monitorLatency.responseTimeRange
                                                    }
                                                    onChange={
                                                        updateResponseRange
                                                    }
                                                    className="bg-transparent text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink"
                                                >
                                                    {monitorLatency.responseTimeRangeOptions.map(
                                                        (option) => (
                                                            <option
                                                                key={
                                                                    option.value
                                                                }
                                                                value={
                                                                    option.value
                                                                }
                                                                className="bg-muted"
                                                            >
                                                                {option.label}
                                                            </option>
                                                        ),
                                                    )}
                                                </select>
                                            </label>
                                            <label className="inline-flex w-full items-center justify-between gap-3 rounded-lg border border-border bg-muted px-3 py-2 text-sm text-foreground sm:w-auto sm:justify-start">
                                                <span className="text-muted-foreground">
                                                    Bucket
                                                </span>
                                                <select
                                                    value={
                                                        monitorLatency.responseTimeGranularity
                                                    }
                                                    onChange={
                                                        updateResponseGranularity
                                                    }
                                                    className="bg-transparent text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink"
                                                >
                                                    {monitorLatency.responseTimeGranularityOptions.map(
                                                        (option) => (
                                                            <option
                                                                key={
                                                                    option.value
                                                                }
                                                                value={
                                                                    option.value
                                                                }
                                                                className="bg-muted"
                                                            >
                                                                {option.label}
                                                            </option>
                                                        ),
                                                    )}
                                                </select>
                                            </label>
                                        </div>
                                    </div>

                                    <ResponseTimeChart
                                        points={
                                            monitorLatency.responseTimeChart
                                        }
                                    />

                                    <div className="mt-7 grid gap-5 md:grid-cols-2 xl:grid-cols-5">
                                        <MetricPanel
                                            title="Average"
                                            value={formatMilliseconds(
                                                monitorLatency.responseTimeStats
                                                    .average,
                                            )}
                                            caption={`Across ${monitorLatency.responseTimeRangeLabel.toLowerCase()} in ${monitorLatency.responseTimeGranularityLabel.toLowerCase()} buckets`}
                                        />
                                        <MetricPanel
                                            title="Median"
                                            value={formatMilliseconds(
                                                monitorLatency.responseTimeStats
                                                    .median,
                                            )}
                                            caption={`Middle response across ${monitorLatency.responseTimeRangeLabel.toLowerCase()}`}
                                        />
                                        <MetricPanel
                                            title="Minimum"
                                            value={formatMilliseconds(
                                                monitorLatency.responseTimeStats
                                                    .minimum,
                                            )}
                                            caption={`Best observed in ${monitorLatency.responseTimeRangeLabel.toLowerCase()}`}
                                        />
                                        <MetricPanel
                                            title="Maximum"
                                            value={formatMilliseconds(
                                                monitorLatency.responseTimeStats
                                                    .maximum,
                                            )}
                                            caption={`Slowest observed in ${monitorLatency.responseTimeRangeLabel.toLowerCase()}`}
                                        />
                                        <MetricPanel
                                            title="95th percentile"
                                            value={formatMilliseconds(
                                                monitorLatency.responseTimeStats
                                                    .p95,
                                            )}
                                            caption={`Tail latency for ${monitorLatency.responseTimeRangeLabel.toLowerCase()}`}
                                        />
                                    </div>

                                    <div className="mt-7 grid gap-4 border-t border-border pt-6 md:grid-cols-2 xl:grid-cols-4">
                                        <MetricPanel
                                            title="Samples"
                                            value={monitorLatency.responseTimeSignals.sampleCount.toString()}
                                            caption={`Checks captured in ${monitorLatency.responseTimeRangeLabel.toLowerCase()}`}
                                        />
                                        <MetricPanel
                                            title="Failed checks"
                                            value={monitorLatency.responseTimeSignals.failedChecks.toString()}
                                            caption="Down results in the selected range"
                                        />
                                        <MetricPanel
                                            title="Slow checks"
                                            value={monitorLatency.responseTimeSignals.slowChecks.toString()}
                                            caption="Checks flagged above the latency threshold"
                                        />
                                        <MetricPanel
                                            title="Success rate"
                                            value={formatPercentage(
                                                monitorLatency
                                                    .responseTimeSignals
                                                    .successRate,
                                            )}
                                            caption="Healthy checks versus total samples"
                                        />
                                        <MetricPanel
                                            title="Downtime"
                                            value={
                                                monitorLatency.responseTimeStats
                                                    .downtimeLabel
                                            }
                                            caption={`Total downtime in ${monitorLatency.responseTimeRangeLabel.toLowerCase()}`}
                                        />
                                    </div>
                                </PageCard>
                            ) : null}
                        </Deferred>
                        <Deferred
                            data="monitorReliability"
                            fallback={
                                <LoadingPanel
                                    title="Historical reliability"
                                    description="Loading longer-range uptime summaries…"
                                />
                            }
                        >
                            {monitorReliability ? (
                                <PageCard className="grid gap-5 p-6 sm:grid-cols-2 2xl:grid-cols-5">
                                    <StatBlock
                                        label="Last 30 days"
                                        value={
                                            monitorReliability.last30Days
                                                .uptimeLabel
                                        }
                                        subtext={`${monitorReliability.last30Days.incidentsCount} incidents, ${monitorReliability.last30Days.downtimeLabel}`}
                                        valueClassName="text-foreground"
                                    />
                                    <StatBlock
                                        label="Last 365 days"
                                        value={
                                            monitorReliability.last365Days
                                                .uptimeLabel
                                        }
                                        subtext={`${monitorReliability.last365Days.incidentsCount} incidents, ${monitorReliability.last365Days.downtimeLabel}`}
                                        valueClassName="text-foreground"
                                    />
                                    <StatBlock
                                        label="Last 14 days"
                                        value={
                                            monitorReliability.customRange
                                                .uptimeLabel
                                        }
                                        subtext={`${monitorReliability.customRange.incidentsCount} incidents, ${monitorReliability.customRange.downtimeLabel}`}
                                        valueClassName="text-foreground"
                                    />
                                    <div>
                                        <div className="text-xs font-semibold text-muted-foreground">
                                            MTBF
                                        </div>
                                        <div className="mt-3 text-3xl font-semibold tracking-tight text-foreground tabular-nums">
                                            {monitorReliability.mtbf}
                                        </div>
                                        <div className="mt-1 text-sm text-muted-foreground">
                                            Last 7 days
                                        </div>
                                    </div>
                                    <div className="rounded-2xl border border-border bg-muted px-4 py-4">
                                        <div className="text-xs font-semibold text-muted-foreground">
                                            Current mix
                                        </div>
                                        <div className="mt-4 flex items-center gap-3">
                                            <StatusChip
                                                status={monitor.status}
                                            />
                                            <div>
                                                <div className="text-[18px] font-semibold text-foreground">
                                                    {monitor.statusLabel}
                                                </div>
                                                <div className="text-[14px] text-muted-foreground">
                                                    {monitor.checkedEveryLabel}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </PageCard>
                            ) : null}
                        </Deferred>
                    </div>
                )}
                {section === 'activity' && (
                    <div className="grid items-start gap-4 xl:grid-cols-2">
                        {' '}
                        <PageCard className="p-6">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <h2 className="text-[24px] font-semibold tracking-tight text-foreground lg:text-[26px]">
                                    Recent incidents
                                </h2>
                                {advanced && (
                                    <Link
                                        href="/incidents"
                                        className="text-[15px] text-positive lg:text-[16px]"
                                    >
                                        View all incidents
                                    </Link>
                                )}
                            </div>
                            <div className="mt-5 space-y-4">
                                {monitor.recentIncidents.length === 0 ? (
                                    <div className="rounded-xl border border-dashed border-border bg-muted px-5 py-6 text-sm text-muted-foreground">
                                        No incidents recorded for this check.
                                    </div>
                                ) : (
                                    monitor.recentIncidents.map((incident) => (
                                        <div
                                            key={incident.id}
                                            className="block rounded-xl border border-border bg-muted px-4 py-4 transition hover:border-brand-ink/25 hover:bg-secondary"
                                        >
                                            <div className="flex flex-col gap-3 text-[15px] text-foreground sm:flex-row sm:flex-wrap sm:items-center sm:justify-between lg:text-[16px]">
                                                <div className="flex flex-wrap items-center gap-3">
                                                    {advanced ? (
                                                        <Link
                                                            className="font-semibold text-brand-ink hover:underline"
                                                            href={
                                                                incident.showUrl
                                                            }
                                                        >
                                                            {incident.reason}
                                                        </Link>
                                                    ) : (
                                                        <span>
                                                            {incident.reason}
                                                        </span>
                                                    )}
                                                    <span className="rounded-full bg-muted px-3 py-1 text-[12px] text-muted-foreground">
                                                        {incident.typeLabel}
                                                    </span>
                                                    <span className="rounded-full bg-negative/10 px-3 py-1 text-[12px] text-negative">
                                                        {incident.severityLabel}
                                                    </span>
                                                </div>
                                                <div className="text-muted-foreground">
                                                    {incident.duration}
                                                </div>
                                            </div>
                                            <div className="mt-2 text-[16px] break-words text-muted-foreground">
                                                {incident.startedAt} to{' '}
                                                {incident.endedAt} •{' '}
                                                {incident.statusLabel}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </PageCard>
                        <PageCard className="p-6">
                            <div className="flex items-center justify-between gap-3">
                                <div className="text-xl font-semibold tracking-tight text-foreground">
                                    Delivery log
                                </div>
                                <button
                                    type="button"
                                    className={actionClass}
                                    disabled={Boolean(pending)}
                                    onClick={() =>
                                        runAction('test-notification')
                                    }
                                >
                                    <BellRing aria-hidden className="size-4" />
                                    {pending === 'test-notification'
                                        ? 'Queuing…'
                                        : 'Test alert'}
                                </button>
                            </div>
                            <div className="mt-5 space-y-4">
                                {monitor.notificationLog.length === 0 ? (
                                    <div className="text-sm text-muted-foreground">
                                        No delivery attempts have been recorded
                                        yet.
                                    </div>
                                ) : (
                                    monitor.notificationLog.map((entry) => (
                                        <div
                                            key={`${entry.time}-${entry.subject}`}
                                            className="rounded-xl bg-muted px-4 py-4"
                                        >
                                            <div className="flex flex-col gap-2 text-[15px] text-foreground sm:flex-row sm:items-center sm:justify-between">
                                                <span>{entry.type}</span>
                                                <span className="text-positive">
                                                    {entry.status}
                                                </span>
                                            </div>
                                            <div className="mt-2 flex items-center gap-2 text-[12px] tracking-[0.1em] text-muted-foreground uppercase">
                                                <span>{entry.channel}</span>
                                            </div>
                                            <div className="mt-2 text-[14px] text-muted-foreground">
                                                {entry.subject}
                                            </div>
                                            {entry.recipient ? (
                                                <div className="mt-1 text-sm text-muted-foreground">
                                                    {entry.recipient}
                                                </div>
                                            ) : null}
                                            <div className="mt-1 text-sm text-muted-foreground">
                                                {entry.time}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </PageCard>
                    </div>
                )}
                {section === 'configuration' && (
                    <div className="space-y-4">
                        <PageCard className="flex flex-wrap items-center justify-between gap-3 p-5">
                            <div>
                                <h2 className="text-lg font-semibold tracking-tight">
                                    Monitoring schedule
                                </h2>
                                <p className="text-sm text-muted-foreground">
                                    {monitor.status === 'paused'
                                        ? 'Scheduled checks are paused.'
                                        : `Runs every ${monitor.checkedEveryLabel}.`}
                                </p>
                            </div>
                            <button
                                type="button"
                                className={actionClass}
                                disabled={Boolean(pending)}
                                onClick={() => runAction('toggle')}
                            >
                                {monitor.status === 'paused' ? (
                                    <Play aria-hidden className="size-4" />
                                ) : (
                                    <Pause aria-hidden className="size-4" />
                                )}
                                {pending === 'toggle'
                                    ? 'Updating…'
                                    : monitor.status === 'paused'
                                      ? 'Resume monitor'
                                      : 'Pause monitor'}
                            </button>
                        </PageCard>
                        <div className="grid items-start gap-4 lg:grid-cols-2">
                            <div className="space-y-4">
                                <PageCard className="p-6">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="text-xl font-semibold tracking-tight text-foreground">
                                            Maintenance
                                        </div>
                                        <CalendarDays className="size-4 text-muted-foreground" />
                                    </div>
                                    <div className="mt-5 text-sm text-muted-foreground">
                                        {monitor.nextMaintenance}
                                    </div>
                                    {advanced ? (
                                        <div className="mt-5 flex flex-wrap gap-2">
                                            <button
                                                type="button"
                                                className={actionClass}
                                                onClick={() =>
                                                    setShowMaintenanceForm(
                                                        (current) => !current,
                                                    )
                                                }
                                            >
                                                {showMaintenanceForm
                                                    ? 'Hide form'
                                                    : 'Set up maintenance'}
                                            </button>
                                            <Link
                                                href={`/maintenance?monitor=${monitor.publicId}`}
                                                className={actionClass}
                                            >
                                                Manage all
                                            </Link>
                                        </div>
                                    ) : membership?.manageUrl ? (
                                        <Link
                                            href={membership.manageUrl}
                                            className="mt-3 inline-block text-sm font-semibold text-brand-ink hover:underline"
                                        >
                                            View plans for scheduled maintenance
                                        </Link>
                                    ) : null}
                                    {advanced && showMaintenanceForm ? (
                                        <form
                                            className="mt-5 space-y-4 rounded-xl bg-muted px-4 py-3.5"
                                            onSubmit={(event) => {
                                                event.preventDefault();
                                                maintenanceForm.post(
                                                    '/maintenance-windows',
                                                    {
                                                        preserveScroll: true,
                                                        onSuccess: () => {
                                                            maintenanceForm.reset();
                                                            setShowMaintenanceForm(
                                                                false,
                                                            );
                                                        },
                                                    },
                                                );
                                            }}
                                        >
                                            {Object.values(
                                                maintenanceForm.errors,
                                            ).length > 0 ? (
                                                <div
                                                    role="alert"
                                                    className="rounded-lg border border-negative/20 bg-negative/10 px-3 py-3 text-sm text-negative"
                                                >
                                                    {Object.values(
                                                        maintenanceForm.errors,
                                                    ).join(' ')}
                                                </div>
                                            ) : null}
                                            <label className="block space-y-2">
                                                <span className="text-sm text-foreground">
                                                    Title
                                                </span>
                                                <input
                                                    value={
                                                        maintenanceForm.data
                                                            .title
                                                    }
                                                    onChange={(event) =>
                                                        maintenanceForm.setData(
                                                            'title',
                                                            event.target.value,
                                                        )
                                                    }
                                                    className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink"
                                                    placeholder={`Maintenance for ${monitor.name}`}
                                                />
                                            </label>
                                            <div className="grid gap-3">
                                                <label className="block space-y-2">
                                                    <span className="text-sm text-foreground">
                                                        Starts at
                                                    </span>
                                                    <input
                                                        type="datetime-local"
                                                        value={
                                                            maintenanceForm.data
                                                                .starts_at
                                                        }
                                                        onChange={(event) =>
                                                            maintenanceForm.setData(
                                                                'starts_at',
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink"
                                                    />
                                                </label>
                                                <label className="block space-y-2">
                                                    <span className="text-sm text-foreground">
                                                        Ends at
                                                    </span>
                                                    <input
                                                        type="datetime-local"
                                                        value={
                                                            maintenanceForm.data
                                                                .ends_at
                                                        }
                                                        onChange={(event) =>
                                                            maintenanceForm.setData(
                                                                'ends_at',
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink"
                                                    />
                                                </label>
                                            </div>
                                            <label className="block space-y-2">
                                                <span className="text-sm text-foreground">
                                                    Message
                                                </span>
                                                <textarea
                                                    value={
                                                        maintenanceForm.data
                                                            .message
                                                    }
                                                    onChange={(event) =>
                                                        maintenanceForm.setData(
                                                            'message',
                                                            event.target.value,
                                                        )
                                                    }
                                                    className="min-h-[88px] w-full rounded-lg border border-border bg-background px-3 py-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink"
                                                />
                                            </label>
                                            <label className="flex items-center gap-3 rounded-lg bg-muted px-3 py-3 text-sm text-foreground">
                                                <input
                                                    type="checkbox"
                                                    checked={
                                                        maintenanceForm.data
                                                            .notify_contacts
                                                    }
                                                    onChange={(event) =>
                                                        maintenanceForm.setData(
                                                            'notify_contacts',
                                                            event.target
                                                                .checked,
                                                        )
                                                    }
                                                    className="size-4 rounded border-border bg-muted"
                                                />
                                                Notify email contacts
                                            </label>
                                            <button
                                                type="submit"
                                                disabled={
                                                    maintenanceForm.processing
                                                }
                                                className="inline-flex w-full items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:brightness-95 disabled:opacity-60"
                                            >
                                                Schedule maintenance
                                            </button>
                                        </form>
                                    ) : null}
                                    {monitor.maintenanceWindows.length > 0 ? (
                                        <div className="mt-5 space-y-3">
                                            {monitor.maintenanceWindows.map(
                                                (window) => (
                                                    <div
                                                        key={window.id}
                                                        className="rounded-xl bg-muted px-4 py-3.5"
                                                    >
                                                        <div className="flex flex-col gap-2 text-[14px] text-foreground sm:flex-row sm:items-center sm:justify-between">
                                                            <span>
                                                                {window.title}
                                                            </span>
                                                            <span className="text-positive">
                                                                {window.status}
                                                            </span>
                                                        </div>
                                                        <div className="mt-2 text-[13px] text-muted-foreground">
                                                            {window.startsAt} to{' '}
                                                            {window.endsAt}
                                                        </div>
                                                    </div>
                                                ),
                                            )}
                                        </div>
                                    ) : null}
                                </PageCard>
                                <PageCard className="p-6">
                                    <div className="text-xl font-semibold tracking-tight text-foreground">
                                        Published status
                                    </div>
                                    <div className="mt-5 space-y-3">
                                        {monitor.statusPages.length === 0 ? (
                                            <div className="text-[15px] text-muted-foreground">
                                                This check is not currently
                                                published on any status page.
                                            </div>
                                        ) : (
                                            monitor.statusPages.map((page) => (
                                                <a
                                                    key={page.slug}
                                                    href={page.publicUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="block rounded-xl bg-muted px-4 py-4 transition hover:bg-secondary"
                                                >
                                                    <div className="flex flex-col gap-2 text-[15px] text-foreground sm:flex-row sm:items-center sm:justify-between">
                                                        <span>{page.name}</span>
                                                        <ExternalLink className="size-4 text-muted-foreground" />
                                                    </div>
                                                    <div className="mt-1 text-[13px] text-muted-foreground">
                                                        {page.published
                                                            ? 'Published'
                                                            : 'Draft'}
                                                    </div>
                                                </a>
                                            ))
                                        )}
                                    </div>
                                </PageCard>
                            </div>
                            <div className="space-y-4">
                                <PageCard className="p-6">
                                    <div className="text-xl font-semibold tracking-tight text-foreground">
                                        Coverage region
                                    </div>
                                    <div className="mt-5 rounded-2xl bg-muted p-4">
                                        <RegionMap region={monitor.region} />
                                    </div>
                                    <div className="mt-4 text-[30px] font-semibold tracking-tight text-foreground lg:text-[34px]">
                                        {monitor.region}
                                    </div>
                                    <div className="mt-5 space-y-3">
                                        <InfoTile
                                            label="Accepted statuses"
                                            value={monitor.acceptedHttpStatuses}
                                            hint="HTTP responses matching this policy are treated as healthy."
                                        />
                                        <InfoTile
                                            label="Last probe region"
                                            value={monitor.lastProbeRegion}
                                            hint="The most recent region that actually executed a check."
                                        />
                                        <InfoTile
                                            label="Queue lag"
                                            value={monitor.lastQueueLagLabel}
                                            hint="Delay between dispatch and execution on the last completed check."
                                        />
                                    </div>
                                    {monitor.recoveryConfirmation ? (
                                        <div className="mt-5 rounded-xl border border-brand-ink/30 bg-primary/15 px-4 py-4 text-[14px] text-brand-ink">
                                            <div className="text-[13px] tracking-[0.1em] text-muted-foreground uppercase">
                                                Recovery confirmation
                                            </div>
                                            <div className="mt-2 text-[16px] font-semibold text-foreground">
                                                {
                                                    monitor.recoveryConfirmation
                                                        .status
                                                }
                                            </div>
                                            <div className="mt-2 break-words text-muted-foreground">
                                                Waiting on{' '}
                                                {
                                                    monitor.recoveryConfirmation
                                                        .regions
                                                }{' '}
                                                since{' '}
                                                {
                                                    monitor.recoveryConfirmation
                                                        .requestedAt
                                                }
                                                .
                                            </div>
                                        </div>
                                    ) : null}
                                </PageCard>
                            </div>
                        </div>{' '}
                        <PageCard className="p-6">
                            <div className="text-xl font-semibold tracking-tight text-foreground">
                                Domain and certificate
                            </div>
                            <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                                <InfoTile
                                    label="Endpoint"
                                    value={monitor.targetLabel}
                                    hint="Configured target for this check"
                                />
                                <InfoTile
                                    label="Observed host"
                                    value={monitor.domainSsl.host}
                                    hint="Resolved host currently being evaluated"
                                />
                                <InfoTile
                                    label="Registrar"
                                    value={monitor.domainSsl.domainRegistrar}
                                    hint={monitor.domainSsl.domainCheckedAt}
                                />
                                <InfoTile
                                    label="Domain expiry"
                                    value={monitor.domainSsl.domainValidUntil}
                                    hint={monitor.domainSsl.domainDaysRemaining}
                                />
                                <InfoTile
                                    label="Domain refresh"
                                    value={monitor.domainSsl.domainCheckedAt}
                                    hint={`Collected on a ${monitor.checkedEveryLabel} cadence`}
                                />
                                <InfoTile
                                    label="Certificate issuer"
                                    value={monitor.domainSsl.issuer}
                                    hint="Issuer on the latest successful TLS fetch"
                                />
                                <InfoTile
                                    label="Certificate expiry"
                                    value={monitor.domainSsl.sslValidUntil}
                                    hint={monitor.domainSsl.sslDaysRemaining}
                                />
                                <InfoTile
                                    label="TLS refresh"
                                    value={monitor.domainSsl.sslCheckedAt}
                                    hint="Certificate metadata refresh status"
                                />
                            </div>
                        </PageCard>
                        <PageCard className="p-6">
                            <div className="text-xl font-semibold tracking-tight text-foreground">
                                Delete monitor
                            </div>
                            <div className="mt-3 text-[14px] text-muted-foreground">
                                Deleting this check removes its checks,
                                incidents, and notification history.
                            </div>
                            <button
                                type="button"
                                className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl border border-negative/25 bg-negative/10 px-5 py-3 text-sm font-medium text-negative"
                                onClick={async () => {
                                    if (
                                        await confirmAction({
                                            title: 'Delete monitor?',
                                            description: `Stop monitoring “${monitor.name}” and permanently remove its check history.`,
                                            confirmLabel: 'Delete monitor',
                                            destructive: true,
                                        })
                                    ) {
                                        router.delete(
                                            `/monitors/${monitor.publicId}`,
                                        );
                                    }
                                }}
                            >
                                <Trash2 className="size-4" />
                                Delete monitor
                            </button>
                        </PageCard>
                    </div>
                )}
            </div>
        </MonitoringLayout>
    );
}

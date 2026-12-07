import { Deferred, Head, Link, usePage, useRemember } from '@inertiajs/react';
import {
    Activity,
    ArrowDownUp,
    ArrowRight,
    ChevronRight,
    Globe,
    Network,
    Clock3,
    Plus,
    RadioTower,
    Search,
} from 'lucide-react';
import { useMemo } from 'react';
import { PageCard } from '@/components/monitoring/page-card';
import { StatusChip } from '@/components/monitoring/status-chip';
import { UptimeBars } from '@/components/monitoring/uptime-bars';
import { usePageAutoRefresh } from '@/hooks/use-page-auto-refresh';
import MonitoringLayout from '@/layouts/monitoring-layout';
import { cn } from '@/lib/utils';
import type {
    AggregateWindowStats,
    CapabilityHealth,
    MonitorListItem,
    MonitorSummary,
} from '@/types/monitoring';

type MonitorsIndexProps = {
    summary: MonitorSummary;
    last24Hours: AggregateWindowStats;
    capabilities?: CapabilityHealth[];
    monitors: MonitorListItem[];
};

const refreshProps = ['summary', 'last24Hours', 'monitors'];
const columns =
    'lg:grid lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1.1fr)_minmax(0,0.8fr)_minmax(0,1.1fr)_1rem] lg:items-center lg:gap-5';
const healthColors = {
    up: 'bg-positive/10 text-positive',
    down: 'bg-negative/10 text-negative',
    warning: 'bg-warning/10 text-warning',
    maintenance: 'bg-muted text-muted-foreground',
};
const statuses = [
    { value: 'up', label: 'Up', dot: 'bg-positive' },
    { value: 'down', label: 'Down', dot: 'bg-negative' },
    { value: 'paused', label: 'Paused', dot: 'bg-muted-foreground' },
] as const;

function AvailabilityChart({ monitors }: { monitors: MonitorListItem[] }) {
    const hours = useMemo(
        () =>
            Array.from({ length: 24 }, (_, index) => {
                let up = 0;
                let down = 0;
                for (const monitor of monitors) {
                    if (monitor.bars[index] === 'up') up++;
                    if (monitor.bars[index] === 'down') down++;
                }
                return { up, down, unknown: monitors.length - up - down };
            }),
        [monitors],
    );

    return (
        <figure
            className="min-w-0"
            aria-label="Hourly monitor history for the last 24 hours"
        >
            <figcaption className="mb-2 flex items-center justify-between gap-2 text-xs font-medium text-muted-foreground">
                <span>Hourly monitor history</span>
                <span className="flex flex-wrap justify-end gap-x-2 text-[0.65rem]">
                    <span className="flex items-center gap-1">
                        <span
                            aria-hidden
                            className="size-2 rounded-sm bg-[#68baad]"
                        />
                        Up
                    </span>
                    <span className="flex items-center gap-1">
                        <span
                            aria-hidden
                            className="size-2 rounded-sm bg-negative"
                        />
                        Down
                    </span>
                    <span className="flex items-center gap-1">
                        <span
                            aria-hidden
                            className="size-2 rounded-sm border border-border bg-muted"
                        />
                        No data
                    </span>
                </span>
            </figcaption>
            <ol
                className="grid h-9 gap-[3px] sm:h-11 sm:gap-1"
                style={{ gridTemplateColumns: 'repeat(24,minmax(0,1fr))' }}
            >
                {hours.map(({ up, down, unknown }, index) => {
                    const label = `${24 - index}–${23 - index} hours ago: ${up} up, ${down} down, ${unknown} without data`;
                    return (
                        <li
                            key={index}
                            title={label}
                            aria-label={label}
                            className="flex flex-col-reverse overflow-hidden rounded-[3px] bg-muted"
                        >
                            {up > 0 && (
                                <span
                                    className="bg-[#68baad] dark:bg-[#73cbb8]"
                                    style={{ flexGrow: up }}
                                />
                            )}
                            {down > 0 && (
                                <span
                                    className="bg-negative"
                                    style={{ flexGrow: down }}
                                />
                            )}
                            {unknown > 0 && (
                                <span
                                    className="bg-muted"
                                    style={{ flexGrow: unknown }}
                                />
                            )}
                        </li>
                    );
                })}
            </ol>
            <div
                aria-hidden
                className="mt-1.5 flex justify-between text-[0.68rem] text-muted-foreground"
            >
                <span>24h ago</span>
                <span>12h ago</span>
                <span>Now</span>
            </div>
        </figure>
    );
}

export default function MonitorsIndex({
    summary,
    last24Hours,
    capabilities,
    monitors,
}: MonitorsIndexProps) {
    const { workspace } = usePage<{
        workspace?: {
            current?: { membership?: { manageUrl: string | null } };
        } | null;
    }>().props;
    const manageUrl = workspace?.current?.membership?.manageUrl;
    const [view, setView] = useRemember(
        { search: '', status: 'all', sort: 'down' },
        'Monitors:filters',
    );
    usePageAutoRefresh({ only: refreshProps });

    const filtered = useMemo(() => {
        const query = view.search.trim().toLowerCase();
        return monitors
            .filter(
                (monitor) =>
                    (view.status === 'all' || monitor.status === view.status) &&
                    [monitor.name, monitor.target, monitor.type].some((value) =>
                        value?.toLowerCase().includes(query),
                    ),
            )
            .sort((left, right) => {
                if (
                    view.sort === 'down' &&
                    (left.status === 'down') !== (right.status === 'down')
                )
                    return left.status === 'down' ? -1 : 1;
                return left.name.localeCompare(right.name);
            });
    }, [view, monitors]);

    const unknown = summary.total - summary.up - summary.down - summary.paused;
    const statusFilters = [
        { value: 'all', label: 'All', count: summary.total },
        ...statuses.map((status) => ({
            ...status,
            count: summary[status.value],
        })),
        ...(unknown > 0 &&
        monitors.some((monitor) => monitor.status === 'unknown')
            ? [
                  {
                      value: 'unknown',
                      label: 'Unknown',
                      count: monitors.filter(
                          (monitor) => monitor.status === 'unknown',
                      ).length,
                  },
              ]
            : []),
    ];
    const hasHistory = monitors.some((monitor) =>
        monitor.bars.some((state) => state !== 'unknown'),
    );

    return (
        <MonitoringLayout>
            <Head title="Monitors" />
            <div className="mx-auto max-w-[90rem] space-y-4 sm:space-y-5">
                <header className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 pb-1">
                    <h1 className="text-[2rem] leading-tight font-semibold tracking-[-0.055em] sm:text-[2.75rem]">
                        Monitors
                    </h1>
                    {monitors.length > 0 && summary.canCreate ? (
                        <Link
                            href="/monitors/create"
                            className="workspace-primary-action"
                        >
                            <Plus aria-hidden className="size-4" />
                            New monitor
                        </Link>
                    ) : !summary.canCreate && manageUrl ? (
                        <Link
                            href={manageUrl}
                            className="workspace-primary-action"
                        >
                            Manage plan
                            <ArrowRight aria-hidden className="size-4" />
                        </Link>
                    ) : null}
                </header>
                {monitors.length === 0 ? (
                    <PageCard className="p-5 sm:p-7">
                        <h2 className="text-[1.45rem] font-semibold tracking-tight">
                            {summary.canCreate
                                ? 'Create your first monitor'
                                : 'No monitors yet'}
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {summary.canCreate
                                ? 'Choose what you want to check.'
                                : 'Your workspace has reached its monitor allowance.'}
                        </p>
                        {summary.canCreate && (
                            <div className="mt-5 grid gap-3 md:grid-cols-3">
                                {[
                                    {
                                        type: 'http',
                                        title: 'Website or API',
                                        description: 'Check an HTTP response.',
                                        Icon: Globe,
                                    },
                                    {
                                        type: 'ping',
                                        title: 'Host availability',
                                        description: 'Ping a hostname or IP.',
                                        Icon: RadioTower,
                                    },
                                    {
                                        type: 'port',
                                        title: 'Network port',
                                        description: 'Test a TCP connection.',
                                        Icon: Network,
                                    },
                                ].map(({ type, title, description, Icon }) => (
                                    <Link
                                        key={type}
                                        href={`/monitors/create?type=${type}`}
                                        className="group flex min-w-0 items-center gap-3 rounded-2xl border border-border p-4 hover:border-brand-ink/50 hover:bg-accent"
                                    >
                                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-brand-ink">
                                            <Icon
                                                aria-hidden
                                                className="size-5"
                                            />
                                        </span>
                                        <span className="min-w-0">
                                            <span className="block text-sm font-semibold">
                                                {title}
                                            </span>
                                            <span className="block text-xs text-muted-foreground">
                                                {description}
                                            </span>
                                        </span>
                                        <ChevronRight
                                            aria-hidden
                                            className="ml-auto size-4 shrink-0 text-muted-foreground"
                                        />
                                    </Link>
                                ))}
                            </div>
                        )}
                        <p className="mt-5 border-t border-border pt-3 text-xs text-muted-foreground">
                            {summary.usageLabel}
                        </p>
                    </PageCard>
                ) : (
                    <>
                        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
                            <PageCard className="flex flex-col justify-between gap-4 rounded-[1.65rem] p-5 sm:px-7 sm:py-6">
                                <div className="flex items-center justify-between gap-4">
                                    <h2 className="text-xl font-semibold tracking-[-0.035em]">
                                        Monitor health
                                    </h2>
                                    <Activity
                                        aria-hidden
                                        className="size-5 text-brand-ink"
                                        strokeWidth={1.75}
                                    />
                                </div>
                                <dl className="flex flex-wrap gap-x-8 gap-y-2">
                                    {statuses.map(({ value, label, dot }) => (
                                        <div
                                            key={value}
                                            className="flex flex-col-reverse gap-0.5"
                                        >
                                            <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                                <span
                                                    aria-hidden
                                                    className={cn(
                                                        'size-2 rounded-full',
                                                        dot,
                                                    )}
                                                />
                                                {label}
                                            </dt>
                                            <dd className="text-3xl leading-tight font-semibold tracking-[-0.05em] tabular-nums">
                                                {summary[value]}
                                            </dd>
                                        </div>
                                    ))}
                                    {unknown > 0 && (
                                        <div className="flex flex-col-reverse gap-0.5">
                                            <dt className="text-xs font-medium text-muted-foreground">
                                                Other states
                                            </dt>
                                            <dd className="text-3xl leading-tight font-semibold tabular-nums">
                                                {unknown}
                                            </dd>
                                        </div>
                                    )}
                                </dl>
                                <AvailabilityChart monitors={monitors} />
                            </PageCard>
                            <section
                                aria-labelledby="uptime-title"
                                className="flex min-w-0 flex-col justify-between gap-4 rounded-[1.65rem] bg-[#20232b] p-5 text-white sm:p-6"
                            >
                                <header className="flex items-center justify-between gap-4">
                                    <h2
                                        id="uptime-title"
                                        className="text-xl font-semibold tracking-tight"
                                    >
                                        Workspace uptime
                                    </h2>
                                    <Clock3
                                        aria-hidden
                                        className="size-5 text-[#ffad8b]"
                                        strokeWidth={1.75}
                                    />
                                </header>
                                <div>
                                    <p className="text-[2.7rem] leading-none font-semibold tracking-[-0.06em] tabular-nums sm:text-[3.05rem]">
                                        {hasHistory
                                            ? last24Hours.uptimeLabel
                                            : '—'}
                                    </p>
                                    <p className="mt-1.5 text-sm text-slate-300">
                                        {hasHistory
                                            ? 'Over the last 24 hours'
                                            : 'Awaiting check results'}
                                    </p>
                                </div>
                                <dl className="grid grid-cols-2 gap-3 border-t border-white/15 pt-3">
                                    <div className="flex flex-col-reverse">
                                        <dt className="text-xs text-slate-300">
                                            Incidents in 24h
                                        </dt>
                                        <dd className="text-lg font-semibold">
                                            {last24Hours.incidentsCount}
                                        </dd>
                                    </div>
                                    <div className="flex flex-col-reverse">
                                        <dt className="text-xs text-slate-300">
                                            Time without incidents
                                        </dt>
                                        <dd className="text-lg font-semibold">
                                            {hasHistory
                                                ? last24Hours.withoutIncidentsLabel
                                                : '—'}
                                        </dd>
                                    </div>
                                </dl>
                            </section>
                        </div>

                        <PageCard className="overflow-hidden rounded-[1.65rem]">
                            <header className="flex flex-wrap items-center justify-between gap-2 px-4 pt-5 sm:px-7 sm:pt-6">
                                <h2 className="text-[1.4rem] font-semibold tracking-[-0.04em]">
                                    Monitor list
                                </h2>
                                <span className="text-xs font-medium text-muted-foreground">
                                    {summary.usageLabel}
                                </span>
                            </header>
                            {!summary.canCreate && (
                                <p className="mx-4 mt-3 rounded-lg bg-warning/10 px-3 py-2 text-sm text-warning sm:mx-7">
                                    Monitor limit reached. Remove a monitor to
                                    free a slot
                                    {manageUrl && (
                                        <>
                                            {' '}
                                            or{' '}
                                            <Link
                                                href={manageUrl}
                                                className="underline"
                                            >
                                                compare plans
                                            </Link>
                                        </>
                                    )}
                                    .
                                </p>
                            )}
                            <div className="mt-3 flex flex-col-reverse gap-x-4 border-b border-border px-4 sm:px-7 xl:flex-row xl:items-end xl:justify-between">
                                <div
                                    role="group"
                                    aria-label="Filter monitors by status"
                                    className="flex max-w-full items-center gap-3 overflow-x-auto sm:gap-5"
                                >
                                    {statusFilters.map(
                                        ({ value, label, count }) => (
                                            <button
                                                type="button"
                                                key={value}
                                                aria-pressed={
                                                    view.status === value
                                                }
                                                onClick={() =>
                                                    setView({
                                                        ...view,
                                                        status: value,
                                                    })
                                                }
                                                className={cn(
                                                    'flex min-h-11 shrink-0 items-center gap-1.5 border-b-2 text-sm font-semibold',
                                                    view.status === value
                                                        ? 'border-foreground text-foreground'
                                                        : 'border-transparent text-muted-foreground hover:text-foreground',
                                                )}
                                            >
                                                {label}
                                                <span className="rounded-full bg-muted px-1.5 text-xs tabular-nums">
                                                    {count}
                                                </span>
                                            </button>
                                        ),
                                    )}
                                </div>
                                <div className="flex flex-wrap items-center gap-2 pb-1">
                                    <label className="flex h-9 min-w-32 flex-1 items-center gap-2 rounded-full bg-muted px-3 focus-within:outline-2 focus-within:outline-ring xl:w-52">
                                        <Search
                                            aria-hidden
                                            className="size-4 shrink-0 text-muted-foreground"
                                        />
                                        <span className="sr-only">
                                            Search monitors by name, target or
                                            type
                                        </span>
                                        <input
                                            className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                                            type="search"
                                            placeholder="Search monitors"
                                            value={view.search}
                                            onChange={(event) =>
                                                setView({
                                                    ...view,
                                                    search: event.target.value,
                                                })
                                            }
                                        />
                                    </label>
                                    <label className="flex h-9 items-center gap-1.5 rounded-full px-2 text-xs font-medium text-muted-foreground hover:bg-muted">
                                        <ArrowDownUp
                                            aria-hidden
                                            className="size-3.5"
                                        />
                                        <span className="sr-only">
                                            Sort monitors
                                        </span>
                                        <select
                                            className="bg-transparent text-foreground"
                                            value={view.sort}
                                            onChange={(event) =>
                                                setView({
                                                    ...view,
                                                    sort: event.target.value,
                                                })
                                            }
                                        >
                                            <option value="down">
                                                Down first
                                            </option>
                                            <option value="name">
                                                Name A–Z
                                            </option>
                                        </select>
                                    </label>
                                </div>
                            </div>
                            <p aria-live="polite" className="sr-only">
                                {filtered.length} matching monitors
                            </p>
                            {filtered.length ? (
                                <>
                                    <div
                                        aria-hidden
                                        className={cn(
                                            'hidden bg-muted/50 px-7 py-2.5 text-xs font-semibold text-muted-foreground',
                                            columns,
                                        )}
                                    >
                                        <span>Monitor</span>
                                        <span>Last checked</span>
                                        <span>Response</span>
                                        <span>24h uptime</span>
                                    </div>
                                    <ul className="divide-y divide-border">
                                        {filtered.map((monitor) => (
                                            <li key={monitor.id}>
                                                <Link
                                                    href={monitor.showUrl}
                                                    className={cn(
                                                        'group grid grid-cols-2 gap-2.5 px-4 py-3.5 transition hover:bg-muted/60 focus-visible:-outline-offset-2 sm:px-7',
                                                        columns,
                                                    )}
                                                >
                                                    <div className="col-span-2 flex min-w-0 items-center gap-3 lg:col-span-1">
                                                        <StatusChip
                                                            status={
                                                                monitor.status
                                                            }
                                                        />
                                                        <div className="min-w-0">
                                                            <p className="truncate text-sm font-semibold text-foreground">
                                                                {monitor.name}
                                                            </p>
                                                            <p className="truncate text-xs text-muted-foreground">
                                                                {monitor.type} ·{' '}
                                                                {
                                                                    monitor.statusSummary
                                                                }
                                                            </p>
                                                        </div>
                                                        <ChevronRight
                                                            aria-hidden
                                                            className="ml-auto size-4 shrink-0 text-muted-foreground lg:hidden"
                                                        />
                                                    </div>
                                                    <div className="min-w-0 text-sm">
                                                        <span className="block text-xs text-muted-foreground lg:hidden">
                                                            Last checked
                                                        </span>
                                                        {
                                                            monitor.lastCheckedLabel
                                                        }
                                                        <span className="block text-xs text-muted-foreground">
                                                            Every{' '}
                                                            {
                                                                monitor.intervalLabel
                                                            }
                                                        </span>
                                                    </div>
                                                    <div className="min-w-0 text-sm tabular-nums">
                                                        <span className="block text-xs text-muted-foreground lg:hidden">
                                                            Response
                                                        </span>
                                                        {
                                                            monitor.responseTimeLabel
                                                        }
                                                    </div>
                                                    <div className="col-span-2 flex min-w-0 items-center gap-2 lg:col-span-1 lg:block">
                                                        <span className="shrink-0 text-xs text-muted-foreground lg:hidden">
                                                            24h uptime
                                                        </span>
                                                        <div className="max-w-32 flex-1">
                                                            <UptimeBars
                                                                bars={
                                                                    monitor.bars
                                                                }
                                                                compact
                                                            />
                                                        </div>
                                                        <span className="text-xs font-semibold tabular-nums">
                                                            {
                                                                monitor.uptimePercentLabel
                                                            }
                                                        </span>
                                                    </div>
                                                    <ChevronRight
                                                        aria-hidden
                                                        className="hidden size-4 text-muted-foreground group-hover:text-foreground lg:block"
                                                    />
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </>
                            ) : (
                                <div className="flex flex-col items-center gap-2 px-4 py-10 text-center sm:py-12">
                                    <span className="mb-1 grid size-11 place-items-center rounded-2xl bg-accent text-brand-ink">
                                        <Search
                                            aria-hidden
                                            className="size-5"
                                        />
                                    </span>
                                    <h3 className="text-lg font-semibold">
                                        No matching monitors
                                    </h3>
                                    <p className="text-sm text-muted-foreground">
                                        Try a different search or status.
                                    </p>
                                    <button
                                        type="button"
                                        className="mt-1 text-sm font-semibold text-brand-ink hover:underline"
                                        onClick={() =>
                                            setView({
                                                ...view,
                                                search: '',
                                                status: 'all',
                                            })
                                        }
                                    >
                                        Clear filters
                                    </button>
                                </div>
                            )}
                            {hasHistory && (
                                <div className="border-t border-border px-4 py-3 text-xs text-muted-foreground sm:px-7">
                                    Mean time between failures over the last 24
                                    hours: {last24Hours.mtbfLabel}
                                </div>
                            )}
                        </PageCard>
                    </>
                )}
                <Deferred data="capabilities" fallback={null}>
                    {capabilities && capabilities.length > 0 && (
                        <PageCard className="rounded-[1.65rem] px-4 py-5 sm:px-7">
                            <h2 className="text-xl font-semibold tracking-tight">
                                Customer-facing capabilities
                            </h2>
                            <ul className="mt-3 divide-y divide-border">
                                {capabilities.map((capability) => (
                                    <li
                                        key={capability.id}
                                        className="grid items-start gap-2 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_auto] sm:gap-5"
                                    >
                                        <div>
                                            <h3 className="text-sm font-semibold">
                                                {capability.name}
                                            </h3>
                                            <p className="text-xs text-muted-foreground">
                                                {capability.regions} ·{' '}
                                                {capability.linkedChecks} linked
                                                checks
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm">
                                                {capability.customerImpact}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {capability.summary} ·{' '}
                                                {capability.openIncidents} open
                                                incidents
                                            </p>
                                        </div>
                                        <span
                                            className={cn(
                                                'w-fit rounded-full px-2.5 py-1 text-xs font-semibold',
                                                healthColors[capability.tone],
                                            )}
                                        >
                                            {capability.status}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </PageCard>
                    )}
                </Deferred>
            </div>
        </MonitoringLayout>
    );
}

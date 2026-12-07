import { Head, Link } from '@inertiajs/react';
import { Activity, ArrowUpRight, ChevronRight } from 'lucide-react';
import { PageCard } from '@/components/monitoring/page-card';
import { PaginationStrip } from '@/components/monitoring/pagination-strip';
import { WorkspaceEmpty } from '@/components/monitoring/workspace-empty';
import { WorkspacePageHeader } from '@/components/monitoring/workspace-page-header';
import MonitoringLayout from '@/layouts/monitoring-layout';
import { cn } from '@/lib/utils';
import type { PaginatedData } from '@/types/monitoring';
type IncidentsPageProps = {
    statusFilter: 'all' | 'open' | 'resolved';
    summary: {
        open: number;
        resolved: number;
        last7Days: number;
    };
    incidents: PaginatedData<{
        id: number;
        monitor: string;
        monitorUrl: string;
        showUrl: string;
        startedAt: string;
        endedAt: string;
        duration: string;
        reason: string;
        status: string;
        typeLabel: string;
        severityLabel: string;
        capabilities: string[];
    }>;
};

export default function IncidentsPage({
    summary,
    statusFilter,
    incidents,
}: IncidentsPageProps) {
    const views = [
        {
            key: 'all',
            label: 'All incidents',
            count: summary.open + summary.resolved,
        },
        { key: 'open', label: 'Open', count: summary.open },
        { key: 'resolved', label: 'Resolved', count: summary.resolved },
    ];
    return (
        <MonitoringLayout>
            <Head title="Incidents" />
            <div className="space-y-6">
                <WorkspacePageHeader
                    title="Incidents"
                    description="Investigate monitoring failures, review recovery, and record what happened."
                />
                <nav
                    aria-label="Incident status"
                    className="flex flex-wrap gap-x-5 border-b border-border sm:gap-x-7"
                >
                    {views.map((view) => (
                        <Link
                            key={view.key}
                            preserveScroll
                            href={
                                view.key === 'all'
                                    ? '/incidents'
                                    : `/incidents?status=${view.key}`
                            }
                            aria-current={
                                statusFilter === view.key ? 'page' : undefined
                            }
                            className={cn(
                                '-mb-px flex min-h-11 items-center gap-1.5 border-b-2 border-transparent text-sm font-medium text-muted-foreground hover:text-foreground',
                                statusFilter === view.key &&
                                    'border-foreground text-foreground',
                            )}
                        >
                            {view.label}
                            <span className="rounded-full bg-muted px-1.5 py-0.5 text-[11px] tabular-nums">
                                {view.count}
                            </span>
                        </Link>
                    ))}
                </nav>
                {incidents.data.length ? (
                    <PageCard className="overflow-hidden">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
                            <h2 className="font-semibold">Incident history</h2>
                            <span className="text-xs text-muted-foreground">
                                {summary.last7Days} started in the last 7 days
                            </span>
                        </div>
                        <ol className="divide-y divide-border">
                            {incidents.data.map((incident) => {
                                const resolved = incident.status === 'Resolved';
                                return (
                                    <li
                                        key={incident.id}
                                        className="grid gap-3 px-5 py-4 md:grid-cols-[minmax(0,1fr)_auto]"
                                    >
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span
                                                    className={cn(
                                                        'inline-flex items-center gap-1.5 rounded-full border border-border px-2 py-0.5 text-xs font-medium',
                                                        resolved
                                                            ? 'text-positive'
                                                            : 'text-negative',
                                                    )}
                                                >
                                                    <span
                                                        aria-hidden
                                                        className="size-1.5 rounded-full bg-current"
                                                    />
                                                    {incident.status}
                                                </span>
                                                <span className="text-xs text-muted-foreground">
                                                    {incident.typeLabel} ·{' '}
                                                    {incident.severityLabel}
                                                </span>
                                            </div>
                                            <Link
                                                href={incident.showUrl}
                                                className="mt-2 inline-flex items-center gap-1 rounded text-sm font-semibold break-words hover:underline"
                                            >
                                                {incident.reason ||
                                                    incident.typeLabel}
                                                <ChevronRight
                                                    aria-hidden
                                                    className="size-3.5 shrink-0"
                                                />
                                            </Link>
                                            <div>
                                                <Link
                                                    href={incident.monitorUrl}
                                                    className="mt-1 inline-flex items-center gap-1 rounded text-xs text-muted-foreground hover:text-foreground"
                                                >
                                                    {incident.monitor}
                                                    <ArrowUpRight
                                                        aria-hidden
                                                        className="size-3"
                                                    />
                                                </Link>
                                            </div>
                                            {incident.capabilities.length >
                                                0 && (
                                                <p className="mt-1 text-xs text-muted-foreground">
                                                    {incident.capabilities.join(
                                                        ' · ',
                                                    )}
                                                </p>
                                            )}
                                        </div>
                                        <div className="text-xs leading-5 text-muted-foreground md:text-right">
                                            <p>Started {incident.startedAt}</p>
                                            {resolved && (
                                                <p>
                                                    Recovered {incident.endedAt}{' '}
                                                    · {incident.duration}
                                                </p>
                                            )}
                                        </div>
                                    </li>
                                );
                            })}
                        </ol>
                        <PaginationStrip {...incidents} className="px-5 pb-4" />
                    </PageCard>
                ) : (
                    <WorkspaceEmpty
                        icon={Activity}
                        title={
                            statusFilter === 'open'
                                ? 'No open incidents'
                                : statusFilter === 'resolved'
                                  ? 'No resolved incidents'
                                  : 'No incidents recorded'
                        }
                        description={
                            statusFilter === 'resolved'
                                ? 'Recovered incidents and their timelines appear here.'
                                : 'When a monitor detects a failure, you can investigate its cause and track recovery here.'
                        }
                    />
                )}
            </div>
        </MonitoringLayout>
    );
}

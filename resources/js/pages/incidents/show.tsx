import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowUpRight, Save, Trash2 } from 'lucide-react';
import { confirmAction } from '@/components/monitoring/confirm-action';
import { PageCard } from '@/components/monitoring/page-card';
import { WorkspacePageHeader } from '@/components/monitoring/workspace-page-header';
import MonitoringLayout from '@/layouts/monitoring-layout';
import { cn } from '@/lib/utils';
import type { IncidentCheckSummary, IncidentDetail } from '@/types/monitoring';

type IncidentShowProps = {
    incident: IncidentDetail;
};

function CheckSummaryCard({
    title,
    check,
}: {
    title: string;
    check: IncidentCheckSummary | null;
}) {
    return (
        <PageCard className="p-5">
            <div className="text-[17px] text-foreground">{title}</div>
            {check ? (
                <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                    <div className="text-[18px] font-semibold text-foreground">
                        {check.status}
                    </div>
                    <div>{check.checkedAt}</div>
                    <div>Response time: {check.responseTime}</div>
                    <div>HTTP status: {check.httpStatus ?? 'n/a'}</div>
                    <div>{check.error ?? 'No error recorded.'}</div>
                </div>
            ) : (
                <div className="mt-4 text-sm text-muted-foreground">
                    No check recorded.
                </div>
            )}
        </PageCard>
    );
}

export default function IncidentShow({ incident }: IncidentShowProps) {
    const form = useForm({
        operator_notes: incident.operatorNotes,
        root_cause_summary: incident.rootCauseSummary,
    });

    return (
        <MonitoringLayout>
            <Head title={`${incident.typeLabel} incident`} />
            <div className="space-y-5">
                <WorkspacePageHeader
                    title={incident.typeLabel + ' incident'}
                    back={{ href: '/incidents', label: 'Incidents' }}
                    description={
                        <div className="space-y-2">
                            <p className="text-base text-foreground">
                                {incident.reason}
                            </p>
                            <div className="flex flex-wrap items-center gap-2">
                                <span
                                    className={cn(
                                        'rounded-full border border-border px-2.5 py-1 text-xs font-medium',
                                        incident.statusLabel === 'Resolved'
                                            ? 'text-positive'
                                            : 'text-negative',
                                    )}
                                >
                                    {incident.statusLabel}
                                </span>
                                <span>
                                    {incident.severityLabel} · Started{' '}
                                    {incident.startedAt}
                                </span>
                                {incident.statusLabel === 'Resolved' && (
                                    <span>
                                        · Recovered {incident.endedAt} ·{' '}
                                        {incident.duration}
                                    </span>
                                )}
                            </div>
                            <Link
                                href={incident.monitorUrl}
                                className="inline-flex items-center gap-1 py-1 text-sm text-foreground hover:underline"
                            >
                                {incident.monitorName ?? 'Monitor'}
                                <ArrowUpRight
                                    aria-hidden
                                    className="size-3.5"
                                />
                            </Link>
                        </div>
                    }
                    actions={
                        <button
                            type="button"
                            className="inline-flex items-center gap-2 self-start rounded-lg border border-negative/25 bg-negative/10 px-4 py-2.5 text-sm font-medium text-negative"
                            onClick={async () => {
                                if (
                                    await confirmAction({
                                        title: 'Delete incident?',
                                        description: `Remove the incident record for ${incident.monitorName ?? 'this monitor'} and its notes.`,
                                        confirmLabel: 'Delete incident',
                                        destructive: true,
                                    })
                                ) {
                                    router.delete(`/incidents/${incident.id}`);
                                }
                            }}
                        >
                            <Trash2 className="size-4" />
                            Delete incident
                        </button>
                    }
                />

                <div className="grid gap-3 md:grid-cols-3">
                    <CheckSummaryCard
                        title="First failed check"
                        check={incident.firstFailedCheck}
                    />
                    <CheckSummaryCard
                        title="Last good check"
                        check={incident.lastGoodCheck}
                    />
                    <CheckSummaryCard
                        title="Latest check"
                        check={incident.latestCheck}
                    />
                </div>

                <PageCard className="p-5">
                    <div className="flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
                        <div>
                            <h2 className="text-lg font-semibold text-foreground">
                                Customer impact
                            </h2>
                            <div className="mt-2 text-[15px] text-foreground">
                                {incident.customerImpact}
                            </div>
                        </div>
                    </div>

                    {incident.capabilities.length > 0 ? (
                        <div className="mt-5 grid gap-4 xl:grid-cols-2">
                            {incident.capabilities.map((capability) => (
                                <div
                                    key={capability.id}
                                    className="rounded-xl bg-muted px-4 py-4"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <div className="text-[17px] font-semibold text-foreground">
                                                {capability.name}
                                            </div>
                                            <div className="mt-1 text-sm text-muted-foreground">
                                                {capability.regions}
                                            </div>
                                        </div>
                                        <span
                                            className={
                                                capability.tone === 'up'
                                                    ? 'rounded-full bg-positive/15 px-3 py-1 text-xs font-medium text-positive'
                                                    : capability.tone === 'down'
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
                                        {capability.customerImpact}
                                    </div>
                                    <div className="mt-3 text-sm text-muted-foreground">
                                        {capability.summary}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="mt-5 rounded-xl bg-muted px-4 py-4 text-sm text-muted-foreground">
                            This incident is not linked to a named
                            customer-facing capability yet.
                        </div>
                    )}
                </PageCard>

                <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
                    <section className="space-y-5">
                        <PageCard className="p-5 sm:p-5">
                            <h2 className="text-xl font-semibold tracking-tight text-foreground">
                                Retry timeline
                            </h2>
                            <div className="mt-5 space-y-4">
                                {incident.timeline.length === 0 ? (
                                    <div className="rounded-xl bg-muted px-5 py-5 text-sm text-muted-foreground">
                                        No retry data recorded for this
                                        incident.
                                    </div>
                                ) : (
                                    incident.timeline.map((entry) => (
                                        <div
                                            key={`${entry.checkedAt}-${entry.attemptLabel}`}
                                            className="rounded-xl bg-muted px-5 py-5"
                                        >
                                            <div className="flex flex-wrap items-center justify-between gap-3">
                                                <div className="text-[16px] font-semibold text-foreground">
                                                    {entry.attemptLabel}
                                                </div>
                                                <div className="text-sm text-muted-foreground">
                                                    {entry.checkedAt}
                                                </div>
                                            </div>
                                            <div className="mt-3 grid gap-2 text-sm text-muted-foreground md:grid-cols-2">
                                                <div>
                                                    Status: {entry.status}
                                                </div>
                                                <div>
                                                    Response time:{' '}
                                                    {entry.responseTime}
                                                </div>
                                                <div>
                                                    HTTP status:{' '}
                                                    {entry.httpStatus ?? 'n/a'}
                                                </div>
                                                <div>
                                                    {entry.error ??
                                                        'No error recorded.'}
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </PageCard>

                        <PageCard className="p-5 sm:p-5">
                            <h2 className="text-xl font-semibold tracking-tight text-foreground">
                                Notes &amp; root cause
                            </h2>
                            <form
                                className="mt-5 space-y-4"
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    form.put(`/incidents/${incident.id}`, {
                                        preserveScroll: true,
                                    });
                                }}
                            >
                                <label className="block space-y-2">
                                    <span className="text-sm text-foreground">
                                        Operator notes
                                    </span>
                                    <textarea
                                        value={form.data.operator_notes}
                                        onChange={(event) =>
                                            form.setData(
                                                'operator_notes',
                                                event.target.value,
                                            )
                                        }
                                        className="min-h-[140px] w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink"
                                    />
                                </label>
                                <label className="block space-y-2">
                                    <span className="text-sm text-foreground">
                                        Root cause summary
                                    </span>
                                    <textarea
                                        value={form.data.root_cause_summary}
                                        onChange={(event) =>
                                            form.setData(
                                                'root_cause_summary',
                                                event.target.value,
                                            )
                                        }
                                        className="min-h-[140px] w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink"
                                    />
                                </label>
                                {Object.values(form.errors).length > 0 ? (
                                    <div
                                        role="alert"
                                        className="rounded-lg border border-negative/20 bg-negative/10 px-3 py-3 text-sm text-negative"
                                    >
                                        {Object.values(form.errors).join(' ')}
                                    </div>
                                ) : null}
                                <button
                                    type="submit"
                                    disabled={form.processing || !form.isDirty}
                                    className="workspace-primary-action"
                                >
                                    <Save className="size-4" />
                                    Save notes
                                </button>
                            </form>
                        </PageCard>
                    </section>

                    <aside className="space-y-5">
                        <PageCard className="p-5">
                            <h2 className="text-lg font-semibold text-foreground">
                                Notification history
                            </h2>
                            <div className="mt-5 space-y-4">
                                {incident.notificationHistory.length === 0 ? (
                                    <div className="text-sm text-muted-foreground">
                                        No notifications were recorded for this
                                        incident.
                                    </div>
                                ) : (
                                    incident.notificationHistory.map(
                                        (entry) => (
                                            <div
                                                key={`${entry.sentAt}-${entry.subject}`}
                                                className="rounded-xl bg-muted px-4 py-4"
                                            >
                                                <div className="flex items-center justify-between gap-3 text-sm text-foreground">
                                                    <span>{entry.type}</span>
                                                    <span className="text-brand-ink">
                                                        {entry.status}
                                                    </span>
                                                </div>
                                                <div className="mt-2 text-sm text-foreground">
                                                    {entry.subject}
                                                </div>
                                                <div className="mt-2 text-xs text-muted-foreground">
                                                    {entry.contact}
                                                </div>
                                                <div className="mt-1 text-xs text-muted-foreground">
                                                    {entry.sentAt}
                                                </div>
                                            </div>
                                        ),
                                    )
                                )}
                            </div>
                        </PageCard>
                    </aside>
                </div>
            </div>
        </MonitoringLayout>
    );
}

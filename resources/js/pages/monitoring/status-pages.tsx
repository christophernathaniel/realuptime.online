import { Head, router, useForm } from '@inertiajs/react';
import { ExternalLink, Globe2, Save, Trash2 } from 'lucide-react';
import type { FormEvent } from 'react';
import { confirmAction } from '@/components/monitoring/confirm-action';
import { EditorDisclosure } from '@/components/monitoring/editor-disclosure';
import { PageCard } from '@/components/monitoring/page-card';
import { PaginationStrip } from '@/components/monitoring/pagination-strip';
import { WorkspaceEmpty } from '@/components/monitoring/workspace-empty';
import { WorkspaceMonitorPicker } from '@/components/monitoring/workspace-monitor-picker';
import { WorkspacePageHeader } from '@/components/monitoring/workspace-page-header';
import MonitoringLayout from '@/layouts/monitoring-layout';
import type {
    MonitorOption,
    PaginatedData,
    StatusPageFormData,
    StatusPageIncidentFormData,
    StatusPageIncidentItem,
    StatusPageIncidentUpdateFormData,
    StatusPageItem,
} from '@/types/monitoring';

const incidentStatuses = [
    { value: 'investigating', label: 'Investigating' },
    { value: 'identified', label: 'Identified' },
    { value: 'monitoring', label: 'Monitoring' },
    { value: 'resolved', label: 'Resolved' },
];

const incidentImpacts = [
    { value: 'minor', label: 'Minor' },
    { value: 'major', label: 'Major' },
    { value: 'critical', label: 'Critical' },
];

function StatusPageIncidentCard({
    incident,
}: {
    incident: StatusPageIncidentItem;
}) {
    const form = useForm<StatusPageIncidentUpdateFormData>({
        status: incident.isResolved ? 'resolved' : incident.status,
        message: '',
    });
    const errors = Object.values(form.errors);

    return (
        <div className="space-y-4 rounded-xl border border-border bg-muted px-5 py-5">
            <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
                <div>
                    <div className="flex flex-wrap items-center gap-3 text-[18px] font-semibold text-foreground">
                        <span>{incident.title}</span>
                        <span className="rounded-full bg-muted px-3 py-1 text-[12px] text-brand-ink">
                            {incident.statusLabel}
                        </span>
                        <span className="rounded-full bg-negative/10 px-3 py-1 text-[12px] text-negative">
                            {incident.impactLabel}
                        </span>
                    </div>
                    <div className="mt-2 text-[14px] text-muted-foreground">
                        Started {incident.startedAt ?? 'Unknown'}
                        {incident.resolvedAt
                            ? ` • Resolved ${incident.resolvedAt}`
                            : ''}
                    </div>
                    <div className="mt-2 text-[15px] text-foreground">
                        {incident.message}
                    </div>
                    <div className="mt-2 text-[13px] break-words text-muted-foreground">
                        Affected monitors: {incident.monitorNames.join(', ')}
                    </div>
                </div>
                <button
                    type="button"
                    className="inline-flex items-center gap-2 rounded-lg border border-negative/25 bg-negative/10 px-4 py-2.5 text-sm text-negative"
                    onClick={async () => {
                        if (
                            await confirmAction({
                                title: 'Delete incident post?',
                                description: `Remove “${incident.title}” and its updates from the status page.`,
                                confirmLabel: 'Delete post',
                                destructive: true,
                            })
                        ) {
                            router.delete(
                                `/status-page-incidents/${incident.id}`,
                                { preserveScroll: true },
                            );
                        }
                    }}
                >
                    <Trash2 className="size-4" />
                    Delete
                </button>
            </div>

            <div className="space-y-3">
                {incident.updates.map((update) => (
                    <div
                        key={update.id}
                        className="rounded-lg bg-muted px-4 py-4"
                    >
                        <div className="flex flex-col gap-2 text-[14px] text-foreground sm:flex-row sm:items-center sm:justify-between">
                            <span>{update.statusLabel}</span>
                            <span className="text-muted-foreground">
                                {update.createdAt}
                            </span>
                        </div>
                        <div className="mt-2 text-[14px] text-foreground">
                            {update.message}
                        </div>
                    </div>
                ))}
            </div>

            <EditorDisclosure label="Add incident update">
                {(close) => (
                    <form
                        className="grid gap-4"
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.post(
                                `/status-page-incidents/${incident.id}/updates`,
                                {
                                    preserveScroll: true,
                                    onSuccess: () => {
                                        form.reset('message');
                                        close();
                                    },
                                },
                            );
                        }}
                    >
                        {errors.length > 0 ? (
                            <div
                                role="alert"
                                className="rounded-lg border border-negative/20 bg-negative/10 px-4 py-3 text-sm text-negative"
                            >
                                {errors.join(' ')}
                            </div>
                        ) : null}
                        <div className="grid gap-4 lg:grid-cols-[220px_minmax(0,1fr)]">
                            <label className="space-y-2">
                                <span className="text-[14px] text-foreground">
                                    Status
                                </span>
                                <select
                                    value={form.data.status}
                                    onChange={(event) =>
                                        form.setData(
                                            'status',
                                            event.target.value,
                                        )
                                    }
                                    className="h-11 w-full rounded-lg border border-border bg-muted px-4 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink"
                                >
                                    {incidentStatuses.map((status) => (
                                        <option
                                            key={status.value}
                                            value={status.value}
                                            className="bg-muted"
                                        >
                                            {status.label}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label className="space-y-2">
                                <span className="text-[14px] text-foreground">
                                    Manual update
                                </span>
                                <textarea
                                    value={form.data.message}
                                    onChange={(event) =>
                                        form.setData(
                                            'message',
                                            event.target.value,
                                        )
                                    }
                                    className="min-h-[88px] w-full rounded-lg border border-border bg-muted px-4 py-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink"
                                    placeholder="Post an update to the public timeline"
                                />
                            </label>
                        </div>
                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="workspace-primary-action"
                            >
                                <Save className="size-4" />
                                Publish update
                            </button>
                        </div>
                    </form>
                )}
            </EditorDisclosure>
        </div>
    );
}

function StatusPageEditor({
    page,
    monitorOptions,
}: {
    page: StatusPageItem;
    monitorOptions: MonitorOption[];
}) {
    const form = useForm<StatusPageFormData>({
        name: page.name,
        slug: page.slug,
        headline: page.headline ?? page.name,
        description: page.description ?? '',
        published: page.published,
        monitor_ids: page.monitorIds,
    });
    const incidentForm = useForm<StatusPageIncidentFormData>(
        page.incidentDefaults,
    );
    const errors = Object.values(form.errors);
    const incidentErrors = Object.values(incidentForm.errors);
    const availableMonitors = monitorOptions.filter((monitor) =>
        page.monitorIds.includes(monitor.id),
    );

    return (
        <PageCard className="space-y-6 p-6">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                <div>
                    <div className="flex flex-wrap items-center gap-2 text-lg font-semibold break-words text-foreground">
                        {page.name}
                        <span className="rounded-full border border-border px-2 py-0.5 text-xs font-medium">
                            {page.published ? 'Published' : 'Draft'}
                        </span>
                    </div>
                    <div className="mt-2 text-[15px] text-muted-foreground">
                        {page.monitorCount > 0 && <>{page.statusLabel} · </>}
                        {page.monitorCount}{' '}
                        {page.monitorCount === 1 ? 'monitor' : 'monitors'} ·
                        Updated {page.updatedLabel}
                    </div>
                </div>
                <div className="flex flex-wrap gap-3">
                    {page.published && (
                        <a
                            href={page.publicUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-lg border border-border bg-muted px-4 py-2.5 text-sm text-foreground"
                        >
                            <ExternalLink className="size-4" />
                            Open public page
                        </a>
                    )}
                    <button
                        type="button"
                        className="inline-flex items-center gap-2 rounded-lg border border-negative/25 bg-negative/10 px-4 py-2.5 text-sm text-negative"
                        onClick={async () => {
                            if (
                                await confirmAction({
                                    title: 'Delete status page?',
                                    description: `The public link for “${page.name}” will stop working.`,
                                    confirmLabel: 'Delete status page',
                                    destructive: true,
                                })
                            ) {
                                router.delete(`/status-pages/${page.id}`, {
                                    preserveScroll: true,
                                });
                            }
                        }}
                    >
                        <Trash2 className="size-4" />
                        Delete
                    </button>
                </div>
            </div>

            <EditorDisclosure label="Edit page settings">
                {(close) => (
                    <form
                        className="grid gap-4"
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.put(`/status-pages/${page.id}`, {
                                preserveScroll: true,
                                onSuccess: close,
                            });
                        }}
                    >
                        {errors.length > 0 ? (
                            <div
                                role="alert"
                                className="rounded-xl border border-negative/20 bg-negative/10 px-4 py-3 text-sm text-negative"
                            >
                                {errors.join(' ')}
                            </div>
                        ) : null}
                        <div className="grid gap-4 sm:grid-cols-2">
                            <label className="space-y-2">
                                <span className="text-[15px] text-foreground">
                                    Name
                                </span>
                                <input
                                    value={form.data.name}
                                    onChange={(event) =>
                                        form.setData('name', event.target.value)
                                    }
                                    className="h-11 w-full rounded-lg border border-input bg-background px-4 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink"
                                />
                            </label>
                            <label className="space-y-2">
                                <span className="text-[15px] text-foreground">
                                    Slug
                                </span>
                                <input
                                    value={form.data.slug}
                                    onChange={(event) =>
                                        form.setData('slug', event.target.value)
                                    }
                                    className="h-11 w-full rounded-lg border border-input bg-background px-4 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink"
                                />
                            </label>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <label className="space-y-2">
                                <span className="text-[15px] text-foreground">
                                    Headline
                                </span>
                                <input
                                    value={form.data.headline}
                                    onChange={(event) =>
                                        form.setData(
                                            'headline',
                                            event.target.value,
                                        )
                                    }
                                    className="h-11 w-full rounded-lg border border-input bg-background px-4 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink"
                                />
                            </label>
                            <label className="flex items-center gap-3 rounded-xl border border-border bg-muted px-4 py-3 text-sm text-foreground">
                                <input
                                    type="checkbox"
                                    checked={form.data.published}
                                    onChange={(event) =>
                                        form.setData(
                                            'published',
                                            event.target.checked,
                                        )
                                    }
                                    className="size-4 rounded border-border bg-muted"
                                />
                                Published and publicly accessible
                            </label>
                        </div>

                        <label className="space-y-2">
                            <span className="text-[15px] text-foreground">
                                Description
                            </span>
                            <textarea
                                value={form.data.description}
                                onChange={(event) =>
                                    form.setData(
                                        'description',
                                        event.target.value,
                                    )
                                }
                                className="min-h-[96px] w-full rounded-lg border border-input bg-background px-4 py-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink"
                            />
                        </label>

                        <WorkspaceMonitorPicker
                            value={form.data.monitor_ids}
                            onChange={(ids) => form.setData('monitor_ids', ids)}
                        />

                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="workspace-primary-action"
                            >
                                <Save className="size-4" />
                                Save changes
                            </button>
                        </div>
                    </form>
                )}
            </EditorDisclosure>

            <details className="border-t border-border pt-4">
                <summary className="cursor-pointer text-sm font-semibold text-foreground">
                    Incident updates{' '}
                    <span className="ml-1 text-xs font-normal text-muted-foreground">
                        ({page.incidents.length})
                    </span>
                </summary>
                <div className="mt-4 space-y-4">
                    <EditorDisclosure label="Publish an incident">
                        {(close) => (
                            <form
                                className="grid gap-4"
                                onSubmit={(event: FormEvent) => {
                                    event.preventDefault();
                                    incidentForm.post(
                                        `/status-pages/${page.id}/incidents`,
                                        {
                                            preserveScroll: true,
                                            onSuccess: () => {
                                                incidentForm.reset();
                                                close();
                                            },
                                        },
                                    );
                                }}
                            >
                                {incidentErrors.length > 0 ? (
                                    <div
                                        role="alert"
                                        className="rounded-lg border border-negative/20 bg-negative/10 px-4 py-3 text-sm text-negative"
                                    >
                                        {incidentErrors.join(' ')}
                                    </div>
                                ) : null}
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <label className="space-y-2">
                                        <span className="text-[14px] text-foreground">
                                            Title
                                        </span>
                                        <input
                                            value={incidentForm.data.title}
                                            onChange={(event) =>
                                                incidentForm.setData(
                                                    'title',
                                                    event.target.value,
                                                )
                                            }
                                            className="h-11 w-full rounded-lg border border-border bg-muted px-4 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink"
                                            placeholder="API latency incident"
                                        />
                                    </label>
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <label className="space-y-2">
                                            <span className="text-[14px] text-foreground">
                                                Status
                                            </span>
                                            <select
                                                value={incidentForm.data.status}
                                                onChange={(event) =>
                                                    incidentForm.setData(
                                                        'status',
                                                        event.target.value,
                                                    )
                                                }
                                                className="h-11 w-full rounded-lg border border-border bg-muted px-4 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink"
                                            >
                                                {incidentStatuses.map(
                                                    (status) => (
                                                        <option
                                                            key={status.value}
                                                            value={status.value}
                                                            className="bg-muted"
                                                        >
                                                            {status.label}
                                                        </option>
                                                    ),
                                                )}
                                            </select>
                                        </label>
                                        <label className="space-y-2">
                                            <span className="text-[14px] text-foreground">
                                                Impact
                                            </span>
                                            <select
                                                value={incidentForm.data.impact}
                                                onChange={(event) =>
                                                    incidentForm.setData(
                                                        'impact',
                                                        event.target.value,
                                                    )
                                                }
                                                className="h-11 w-full rounded-lg border border-border bg-muted px-4 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink"
                                            >
                                                {incidentImpacts.map(
                                                    (impact) => (
                                                        <option
                                                            key={impact.value}
                                                            value={impact.value}
                                                            className="bg-muted"
                                                        >
                                                            {impact.label}
                                                        </option>
                                                    ),
                                                )}
                                            </select>
                                        </label>
                                    </div>
                                </div>

                                <label className="space-y-2">
                                    <span className="text-[14px] text-foreground">
                                        Public message
                                    </span>
                                    <textarea
                                        value={incidentForm.data.message}
                                        onChange={(event) =>
                                            incidentForm.setData(
                                                'message',
                                                event.target.value,
                                            )
                                        }
                                        className="min-h-[88px] w-full rounded-lg border border-border bg-muted px-4 py-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink"
                                        placeholder="We are investigating elevated response times."
                                    />
                                </label>

                                <div className="space-y-3">
                                    <div className="text-[14px] text-foreground">
                                        Affected monitors
                                    </div>
                                    <div className="grid gap-2 sm:grid-cols-2">
                                        {availableMonitors.map((monitor) => {
                                            const checked =
                                                incidentForm.data.monitor_ids.includes(
                                                    monitor.id,
                                                );

                                            return (
                                                <label
                                                    key={monitor.id}
                                                    className="flex items-center gap-3 rounded-lg border border-border bg-muted px-4 py-3 text-sm text-foreground"
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={checked}
                                                        onChange={(event) => {
                                                            incidentForm.setData(
                                                                'monitor_ids',
                                                                event.target
                                                                    .checked
                                                                    ? [
                                                                          ...incidentForm
                                                                              .data
                                                                              .monitor_ids,
                                                                          monitor.id,
                                                                      ]
                                                                    : incidentForm.data.monitor_ids.filter(
                                                                          (
                                                                              id,
                                                                          ) =>
                                                                              id !==
                                                                              monitor.id,
                                                                      ),
                                                            );
                                                        }}
                                                        className="size-4 rounded border-border bg-muted"
                                                    />
                                                    <span className="min-w-0 flex-1 truncate">
                                                        {monitor.name}
                                                    </span>
                                                </label>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={incidentForm.processing}
                                        className="workspace-primary-action"
                                    >
                                        <Save className="size-4" />
                                        Publish incident
                                    </button>
                                </div>
                            </form>
                        )}
                    </EditorDisclosure>

                    <div className="space-y-4">
                        {page.incidents.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-border bg-muted px-4 py-5 text-[14px] text-muted-foreground">
                                No public incident posts yet.
                            </div>
                        ) : (
                            page.incidents.map((incident) => (
                                <StatusPageIncidentCard
                                    key={incident.id}
                                    incident={incident}
                                />
                            ))
                        )}
                    </div>
                </div>
            </details>
        </PageCard>
    );
}

type StatusPagesPageProps = {
    summary: {
        published: number;
        drafts: number;
        monitors: number;
        activeIncidents: number;
    };
    pages: PaginatedData<StatusPageItem>;
    monitorOptions: MonitorOption[];
    monitorOptionQuery: string;
    monitorOptionResults: PaginatedData<MonitorOption>;
    formDefaults: StatusPageFormData;
};

export default function StatusPagesPage({
    summary,
    pages,
    monitorOptions,
    formDefaults,
}: StatusPagesPageProps) {
    const form = useForm<StatusPageFormData>(formDefaults);
    const errors = Object.values(form.errors);

    const slugify = (value: string) =>
        value
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
    const syncSlug = (name: string) =>
        form.setData((current) => ({
            ...current,
            name,
            slug:
                current.slug === slugify(current.name) || current.slug === ''
                    ? slugify(name)
                    : current.slug,
        }));
    return (
        <MonitoringLayout>
            <Head title="Status pages" />
            <div className="space-y-6">
                <WorkspacePageHeader
                    title="Status pages"
                    description="Publish monitor health and incident updates for your customers."
                    actions={
                        <EditorDisclosure label="Create status page" primary>
                            {(close) => (
                                <form
                                    className="grid gap-4"
                                    onSubmit={(event: FormEvent) => {
                                        event.preventDefault();
                                        form.post('/status-pages', {
                                            preserveScroll: true,
                                            onSuccess: () => {
                                                form.reset();
                                                close();
                                            },
                                        });
                                    }}
                                >
                                    {errors.length > 0 ? (
                                        <div
                                            role="alert"
                                            className="rounded-xl border border-negative/20 bg-negative/10 px-4 py-3 text-sm text-negative"
                                        >
                                            {errors.join(' ')}
                                        </div>
                                    ) : null}
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <label className="space-y-2">
                                            <span className="text-[15px] text-foreground">
                                                Name
                                            </span>
                                            <input
                                                value={form.data.name}
                                                onChange={(event) =>
                                                    syncSlug(event.target.value)
                                                }
                                                className="h-11 w-full rounded-lg border border-input bg-background px-4 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink"
                                                placeholder="Primary status page"
                                            />
                                        </label>
                                        <label className="space-y-2">
                                            <span className="text-[15px] text-foreground">
                                                Slug
                                            </span>
                                            <input
                                                value={form.data.slug}
                                                onChange={(event) =>
                                                    form.setData(
                                                        'slug',
                                                        event.target.value,
                                                    )
                                                }
                                                className="h-11 w-full rounded-lg border border-input bg-background px-4 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink"
                                                placeholder="primary-status"
                                            />
                                        </label>
                                    </div>
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <label className="space-y-2">
                                            <span className="text-[15px] text-foreground">
                                                Headline
                                            </span>
                                            <input
                                                value={form.data.headline}
                                                onChange={(event) =>
                                                    form.setData(
                                                        'headline',
                                                        event.target.value,
                                                    )
                                                }
                                                className="h-11 w-full rounded-lg border border-input bg-background px-4 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink"
                                            />
                                        </label>
                                        <label className="flex items-center gap-3 rounded-xl border border-border bg-muted px-4 py-3 text-sm text-foreground">
                                            <input
                                                type="checkbox"
                                                checked={form.data.published}
                                                onChange={(event) =>
                                                    form.setData(
                                                        'published',
                                                        event.target.checked,
                                                    )
                                                }
                                                className="size-4 rounded border-border bg-muted"
                                            />
                                            Publish immediately
                                        </label>
                                    </div>
                                    <label className="space-y-2">
                                        <span className="text-[15px] text-foreground">
                                            Description
                                        </span>
                                        <textarea
                                            value={form.data.description}
                                            onChange={(event) =>
                                                form.setData(
                                                    'description',
                                                    event.target.value,
                                                )
                                            }
                                            className="min-h-[96px] w-full rounded-lg border border-input bg-background px-4 py-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink"
                                        />
                                    </label>
                                    <WorkspaceMonitorPicker
                                        value={form.data.monitor_ids}
                                        onChange={(ids) =>
                                            form.setData('monitor_ids', ids)
                                        }
                                    />
                                    <div className="flex justify-end">
                                        <button
                                            type="submit"
                                            disabled={form.processing}
                                            className="workspace-primary-action"
                                        >
                                            <Save className="size-4" />
                                            Create page
                                        </button>
                                    </div>
                                </form>
                            )}
                        </EditorDisclosure>
                    }
                />
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
                    <h2 className="text-lg font-semibold">Workspace pages</h2>
                    <p className="text-sm text-muted-foreground">
                        {summary.published} published · {summary.drafts} drafts
                        · {summary.activeIncidents} active incidents
                    </p>
                </div>
                <div className="space-y-4">
                    {pages.data.length === 0 ? (
                        <WorkspaceEmpty
                            icon={Globe2}
                            title="No status pages yet"
                            description="Create a page, choose the monitors to include, and publish it when you’re ready to share."
                        />
                    ) : (
                        <>
                            {pages.data.map((page) => (
                                <StatusPageEditor
                                    key={page.id}
                                    page={page}
                                    monitorOptions={monitorOptions}
                                />
                            ))}
                            <PaginationStrip
                                currentPage={pages.currentPage}
                                lastPage={pages.lastPage}
                                from={pages.from}
                                to={pages.to}
                                total={pages.total}
                                previousPageUrl={pages.previousPageUrl}
                                nextPageUrl={pages.nextPageUrl}
                            />
                        </>
                    )}
                </div>

                {pages.data.length > 0 ? (
                    <div className="text-sm text-muted-foreground">
                        Anyone with a published URL can view the page. Drafts
                        are private.
                    </div>
                ) : null}
            </div>
        </MonitoringLayout>
    );
}

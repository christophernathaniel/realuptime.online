import { Head, router, useForm, usePage } from '@inertiajs/react';
import { CalendarClock, Trash2 } from 'lucide-react';
import { confirmAction } from '@/components/monitoring/confirm-action';
import { EditorDisclosure } from '@/components/monitoring/editor-disclosure';
import { PageCard } from '@/components/monitoring/page-card';
import { PaginationStrip } from '@/components/monitoring/pagination-strip';
import { WorkspaceEmpty } from '@/components/monitoring/workspace-empty';
import { WorkspaceMonitorPicker } from '@/components/monitoring/workspace-monitor-picker';
import { WorkspacePageHeader } from '@/components/monitoring/workspace-page-header';
import {
    WorkspaceViews,
    workspaceViewUrl,
} from '@/components/monitoring/workspace-views';
import MonitoringLayout from '@/layouts/monitoring-layout';
import type {
    MaintenanceFormData,
    MaintenanceWindowItem,
    PaginatedData,
} from '@/types/monitoring';

const field =
    'min-h-10 w-full min-w-0 rounded-lg border border-input bg-background px-3 py-2 text-sm font-normal text-foreground';
function WindowEditor({
    defaults,
    windowItem,
    focusMonitor,
}: {
    defaults: MaintenanceFormData;
    windowItem?: MaintenanceWindowItem;
    focusMonitor?: string;
}) {
    const form = useForm(defaults);
    return (
        <EditorDisclosure
            label={windowItem ? 'Edit window' : 'Schedule maintenance'}
            title={
                windowItem ? `Edit ${windowItem.title}` : 'Schedule maintenance'
            }
            primary={!windowItem}
            initiallyOpen={Boolean(focusMonitor)}
        >
            {(close) => (
                <form
                    className="grid gap-5"
                    onSubmit={(e) => {
                        e.preventDefault();
                        const options = {
                            preserveScroll: true,
                            onSuccess: () => {
                                if (!windowItem) form.reset();
                                close();
                            },
                        };
                        if (windowItem)
                            form.put(
                                `/maintenance-windows/${windowItem.id}`,
                                options,
                            );
                        else form.post('/maintenance-windows', options);
                    }}
                >
                    {focusMonitor && (
                        <p className="text-sm text-muted-foreground">
                            Scheduling for <strong>{focusMonitor}</strong>
                        </p>
                    )}
                    <label className="grid gap-2 text-sm font-medium">
                        Title
                        <input
                            value={form.data.title}
                            required
                            onChange={(e) =>
                                form.setData('title', e.target.value)
                            }
                            placeholder="Database upgrade"
                            className={field}
                        />
                    </label>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className="grid min-w-0 gap-2 text-sm font-medium">
                            Starts at
                            <input
                                required
                                type="datetime-local"
                                className={field}
                                value={form.data.starts_at}
                                onChange={(e) =>
                                    form.setData('starts_at', e.target.value)
                                }
                            />
                        </label>
                        <label className="grid min-w-0 gap-2 text-sm font-medium">
                            Ends at
                            <input
                                required
                                type="datetime-local"
                                className={field}
                                value={form.data.ends_at}
                                min={form.data.starts_at || undefined}
                                onChange={(e) =>
                                    form.setData('ends_at', e.target.value)
                                }
                            />
                        </label>
                    </div>
                    <label className="grid gap-2 text-sm font-medium">
                        Maintenance message
                        <textarea
                            rows={3}
                            className={field}
                            value={form.data.message}
                            onChange={(e) =>
                                form.setData('message', e.target.value)
                            }
                        />
                    </label>
                    <WorkspaceMonitorPicker
                        value={form.data.monitor_ids}
                        onChange={(ids) => form.setData('monitor_ids', ids)}
                    />
                    <label className="flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            checked={form.data.notify_contacts}
                            onChange={(e) =>
                                form.setData(
                                    'notify_contacts',
                                    e.target.checked,
                                )
                            }
                        />
                        Notify email contacts
                    </label>
                    {Object.keys(form.errors).length > 0 && (
                        <div role="alert" className="text-sm text-negative">
                            {Object.values(form.errors).join(' ')}
                        </div>
                    )}
                    <div className="flex justify-end gap-2 border-t border-border pt-4">
                        <button
                            type="button"
                            onClick={close}
                            className="min-h-10 rounded-full border border-border px-4 text-sm"
                        >
                            Close
                        </button>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="workspace-primary-action"
                        >
                            {windowItem
                                ? 'Save changes'
                                : 'Schedule maintenance'}
                        </button>
                    </div>
                </form>
            )}
        </EditorDisclosure>
    );
}
function WindowRow({ item }: { item: MaintenanceWindowItem }) {
    return (
        <li className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
            <div className="min-w-0 space-y-1">
                <h3 className="text-sm font-semibold break-words">
                    {item.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                    {item.startsAt} – {item.endsAt} · {item.duration}
                </p>
                {item.message && (
                    <p className="max-w-2xl text-sm break-words">
                        {item.message}
                    </p>
                )}
                <p className="text-xs text-muted-foreground">
                    {item.status}
                    {item.monitorNames.length > 0 &&
                        ` · ${item.monitorNames.join(', ')}`}
                </p>
            </div>
            <div className="flex items-center gap-2">
                <WindowEditor
                    windowItem={item}
                    defaults={{
                        title: item.title,
                        message: item.message ?? '',
                        starts_at: item.startsAtValue,
                        ends_at: item.endsAtValue,
                        notify_contacts: item.notifyContacts,
                        monitor_ids: item.monitorIds,
                    }}
                />
                <button
                    type="button"
                    aria-label={`Delete ${item.title}`}
                    title="Delete window"
                    className="grid size-10 place-items-center rounded-full text-muted-foreground hover:bg-negative/10 hover:text-negative"
                    onClick={async () => {
                        if (
                            await confirmAction({
                                title: 'Delete maintenance window?',
                                description: `Remove “${item.title}” from the maintenance schedule.`,
                                confirmLabel: 'Delete window',
                                destructive: true,
                            })
                        )
                            router.delete(`/maintenance-windows/${item.id}`, {
                                preserveScroll: true,
                            });
                    }}
                >
                    <Trash2 aria-hidden className="size-4" />
                </button>
            </div>
        </li>
    );
}
type Props = {
    summary: { active: number; upcoming: number; history: number };
    active: MaintenanceWindowItem[];
    upcoming: MaintenanceWindowItem[];
    history: PaginatedData<MaintenanceWindowItem>;
    focusMonitor: { name: string } | null;
    formDefaults: MaintenanceFormData;
};
export default function MaintenancePage({
    summary,
    active,
    upcoming,
    history,
    focusMonitor,
    formDefaults,
}: Props) {
    const { url } = usePage();
    const query = new URL(url, 'http://localhost').searchParams;
    const requested = query.get('view');
    const current =
        requested === 'active' ||
        requested === 'upcoming' ||
        requested === 'history'
            ? requested
            : query.has('history_page')
              ? 'history'
              : active.length
                ? 'active'
                : 'upcoming';
    const views = [
        { key: 'active', label: 'Active now', count: summary.active },
        { key: 'upcoming', label: 'Upcoming', count: summary.upcoming },
        { key: 'history', label: 'History', count: summary.history },
    ];
    const items =
        current === 'active'
            ? active
            : current === 'upcoming'
              ? upcoming
              : history.data;
    const title =
        current === 'history'
            ? 'Maintenance history'
            : current === 'active'
              ? 'Active maintenance'
              : 'Upcoming maintenance';
    return (
        <MonitoringLayout>
            <Head title="Maintenance" />
            <div className="space-y-6">
                <WorkspacePageHeader
                    title="Maintenance"
                    description="Schedule planned work and coordinate notifications for affected monitors."
                    actions={
                        <WindowEditor
                            defaults={formDefaults}
                            focusMonitor={focusMonitor?.name}
                        />
                    }
                />
                <WorkspaceViews
                    label="Maintenance windows"
                    views={views}
                    current={current}
                />
                {items.length ? (
                    <PageCard className="overflow-hidden">
                        <div className="border-b border-border px-5 py-4">
                            <h2 className="font-semibold">{title}</h2>
                            {current !== 'history' &&
                                summary[current] > items.length && (
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        Showing the next {items.length} of{' '}
                                        {summary[current]} windows
                                    </p>
                                )}
                        </div>
                        <ul className="divide-y divide-border">
                            {items.map((item) => (
                                <WindowRow key={item.id} item={item} />
                            ))}
                        </ul>
                        {current === 'history' && (
                            <PaginationStrip
                                {...history}
                                className="px-5 pb-4"
                                previousPageUrl={
                                    history.previousPageUrl &&
                                    workspaceViewUrl(
                                        history.previousPageUrl,
                                        'history',
                                    )
                                }
                                nextPageUrl={
                                    history.nextPageUrl &&
                                    workspaceViewUrl(
                                        history.nextPageUrl,
                                        'history',
                                    )
                                }
                            />
                        )}
                    </PageCard>
                ) : (
                    <WorkspaceEmpty
                        icon={CalendarClock}
                        title={
                            current === 'history'
                                ? 'No past maintenance'
                                : current === 'active'
                                  ? 'No maintenance in progress'
                                  : 'No upcoming maintenance'
                        }
                        description={
                            current === 'history'
                                ? 'Completed and cancelled windows appear here.'
                                : current === 'active'
                                  ? 'Scheduled windows appear here while work is in progress.'
                                  : 'Schedule a window to let your team and status page visitors know when work is planned.'
                        }
                    />
                )}
            </div>
        </MonitoringLayout>
    );
}

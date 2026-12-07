import { Head, router, useForm, usePage } from '@inertiajs/react';
import {
    Activity,
    KeyRound,
    Mail,
    Save,
    ServerCog,
    Trash2,
    TriangleAlert,
} from 'lucide-react';
import type { FormEvent } from 'react';
import { confirmAction } from '@/components/monitoring/confirm-action';
import { CopyValueButton } from '@/components/monitoring/copy-value-button';
import { EditorDisclosure } from '@/components/monitoring/editor-disclosure';
import { PageCard } from '@/components/monitoring/page-card';
import { PaginationStrip } from '@/components/monitoring/pagination-strip';
import { WorkspaceEmpty } from '@/components/monitoring/workspace-empty';
import { WorkspacePageHeader } from '@/components/monitoring/workspace-page-header';
import {
    WorkspaceViews,
    workspaceViewUrl,
} from '@/components/monitoring/workspace-views';
import MonitoringLayout from '@/layouts/monitoring-layout';
import type {
    ApiTokenFormData,
    ApiTokenItem,
    ContactFormData,
    IntegrationContact,
    WorkspaceIntegrationFormData,
    WorkspaceIntegrationItem,
    IntegrationRuntime,
    IntegrationSummary,
    NotificationLogItem,
    PaginatedData,
} from '@/types/monitoring';

type IntegrationSection = 'webhooks' | 'api' | 'contacts' | 'operations';

const integrationEvents = [
    { value: 'monitor.down', label: 'Downtime opened' },
    { value: 'monitor.recovered', label: 'Downtime recovered' },
] as const;

const workflowPayloadExample = JSON.stringify(
    {
        event: 'monitor.down',
        event_label: 'Downtime opened',
        message_title: 'Website issue detected',
        message_summary: 'Primary API is currently unavailable.',
        message_status_label: 'Down',
        message_status_tone: 'danger',
        message_icon: ':red_circle:',
        message_reason: 'Expected HTTP 200 but received 500.',
        message_link_label: 'Open monitor',
        workspace_name: 'Acme Production',
        workspace_plan: 'premium',
        monitor_name: 'Primary API',
        monitor_target: 'https://status.example.com/health',
        monitor_url:
            'https://app.example.com/monitors/01JQ5S8W3F7M6T2N9K4R1C8HZX',
        incident_reason: 'Expected HTTP 200 but received 500.',
        incident_url: 'https://app.example.com/incidents/101',
    },
    null,
    2,
);

function MetricCard({
    label,
    value,
    tone = 'default',
}: {
    label: string;
    value: string | number;
    tone?: 'default' | 'good' | 'warning' | 'danger';
}) {
    const toneClass = {
        default: 'text-foreground',
        good: 'text-positive',
        warning: 'text-warning',
        danger: 'text-negative',
    }[tone];

    return (
        <PageCard className="px-5 py-4">
            <div className="text-sm text-muted-foreground">{label}</div>
            <div className={`mt-1 text-[28px] font-semibold ${toneClass}`}>
                {value}
            </div>
        </PageCard>
    );
}

function RuntimeRow({
    label,
    value,
}: {
    label: string;
    value: string | number;
}) {
    return (
        <div className="flex items-center justify-between gap-4 rounded-lg bg-muted px-4 py-3">
            <div className="text-[14px] text-muted-foreground">{label}</div>
            <div className="min-w-0 text-right text-[14px] font-medium break-all text-foreground">
                {value}
            </div>
        </div>
    );
}

function ContactEditor({ contact }: { contact: IntegrationContact }) {
    const form = useForm<ContactFormData>({
        name: contact.name,
        email: contact.email,
        enabled: contact.enabled,
        is_primary: contact.isPrimary,
    });
    const errors = Object.values(form.errors);

    return (
        <PageCard className="space-y-4 p-5">
            <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                <div>
                    <div className="text-base font-semibold text-foreground">
                        {contact.name}
                    </div>
                    <div className="mt-1 text-[14px] text-muted-foreground">
                        {contact.logsCount} notification logs •{' '}
                        {contact.monitorNames.join(', ') || 'Not assigned'}
                    </div>
                </div>
                <button
                    type="button"
                    className="inline-flex items-center gap-2 rounded-lg border border-negative/25 bg-negative/10 px-4 py-2.5 text-sm text-negative"
                    onClick={async () => {
                        if (
                            await confirmAction({
                                title: 'Delete notification contact?',
                                description: `Stop sending monitoring alerts to “${contact.name}”.`,
                                confirmLabel: 'Delete contact',
                                destructive: true,
                            })
                        ) {
                            router.delete(
                                `/notification-contacts/${contact.id}`,
                                { preserveScroll: true },
                            );
                        }
                    }}
                >
                    <Trash2 className="size-4" />
                    Delete
                </button>
            </div>
            <EditorDisclosure
                label="Edit contact"
                title={`Edit ${contact.name}`}
            >
                {(close) => (
                    <form
                        className="grid gap-4"
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.put(`/notification-contacts/${contact.id}`, {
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
                        <div className="grid gap-4 lg:grid-cols-2">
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
                                    Email
                                </span>
                                <input
                                    type="email"
                                    autoComplete="email"
                                    required
                                    value={form.data.email}
                                    onChange={(event) =>
                                        form.setData(
                                            'email',
                                            event.target.value,
                                        )
                                    }
                                    className="h-11 w-full rounded-lg border border-input bg-background px-4 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink"
                                />
                            </label>
                        </div>
                        <div className="grid gap-3 md:grid-cols-2">
                            <label className="flex items-center gap-3 rounded-xl border border-border bg-muted px-4 py-3 text-sm text-foreground">
                                <input
                                    type="checkbox"
                                    checked={form.data.enabled}
                                    onChange={(event) =>
                                        form.setData(
                                            'enabled',
                                            event.target.checked,
                                        )
                                    }
                                    className="size-4 rounded border-border bg-muted"
                                />
                                Receive notifications
                            </label>
                            <label className="flex items-center gap-3 rounded-xl border border-border bg-muted px-4 py-3 text-sm text-foreground">
                                <input
                                    type="checkbox"
                                    checked={form.data.is_primary}
                                    onChange={(event) =>
                                        form.setData(
                                            'is_primary',
                                            event.target.checked,
                                        )
                                    }
                                    className="size-4 rounded border-border bg-muted"
                                />
                                Set as primary contact
                            </label>
                        </div>
                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="workspace-primary-action"
                            >
                                <Save className="size-4" />
                                Save contact
                            </button>
                        </div>
                    </form>
                )}
            </EditorDisclosure>
        </PageCard>
    );
}

function WorkspaceIntegrationEditor({
    integration,
}: {
    integration: WorkspaceIntegrationItem;
}) {
    const form = useForm<WorkspaceIntegrationFormData>({
        provider: integration.provider,
        name: integration.name,
        webhook_url: '',
        enabled: integration.enabled,
        events: integration.events,
    });
    const errors = Object.values(form.errors);

    const toggleEvent = (value: string, checked: boolean) => {
        form.setData(
            'events',
            checked
                ? [...new Set([...form.data.events, value])]
                : form.data.events.filter((event) => event !== value),
        );
    };

    return (
        <PageCard className="space-y-4 p-5">
            <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                <div>
                    <div className="text-base font-semibold text-foreground">
                        {integration.name}
                    </div>
                    <div className="mt-1 text-[14px] text-muted-foreground">
                        {integration.providerLabel} •{' '}
                        {integration.destinationLabel}
                    </div>
                    <div className="mt-1 text-[13px] text-muted-foreground">
                        {integration.lastError
                            ? `Last error: ${integration.lastError}`
                            : integration.lastTestedAt
                              ? `Last delivery: ${integration.lastTestedAt}`
                              : 'No deliveries recorded yet'}
                    </div>
                </div>
                <div className="flex flex-wrap gap-3">
                    <button
                        type="button"
                        className="inline-flex items-center gap-2 rounded-lg border border-border bg-muted px-4 py-2.5 text-sm text-foreground"
                        onClick={() =>
                            router.post(
                                `/workspace-integrations/${integration.id}/test`,
                                {},
                                { preserveScroll: true },
                            )
                        }
                    >
                        <Activity className="size-4 text-positive" />
                        Test webhook
                    </button>
                    <button
                        type="button"
                        className="inline-flex items-center gap-2 rounded-lg border border-negative/25 bg-negative/10 px-4 py-2.5 text-sm text-negative"
                        onClick={async () => {
                            if (
                                await confirmAction({
                                    title: 'Delete integration?',
                                    description: `Remove “${integration.name}” as an alert destination.`,
                                    confirmLabel: 'Delete integration',
                                    destructive: true,
                                })
                            ) {
                                router.delete(
                                    `/workspace-integrations/${integration.id}`,
                                    { preserveScroll: true },
                                );
                            }
                        }}
                    >
                        <Trash2 className="size-4" />
                        Delete
                    </button>
                </div>
            </div>
            <EditorDisclosure
                label="Edit webhook"
                title={`Edit ${integration.name}`}
            >
                {(close) => (
                    <form
                        className="grid gap-4"
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.put(
                                `/workspace-integrations/${integration.id}`,
                                {
                                    preserveScroll: true,
                                    onSuccess: close,
                                },
                            );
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
                        <div className="grid gap-4 lg:grid-cols-2">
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
                                    Rotate destination URL
                                </span>
                                <input
                                    type="url"
                                    value={form.data.webhook_url}
                                    onChange={(event) =>
                                        form.setData(
                                            'webhook_url',
                                            event.target.value,
                                        )
                                    }
                                    className="h-11 w-full rounded-lg border border-input bg-background px-4 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink"
                                    placeholder="Leave blank to keep the current webhook"
                                />
                            </label>
                        </div>
                        <label className="flex items-center gap-3 rounded-xl border border-border bg-muted px-4 py-3 text-sm text-foreground">
                            <input
                                type="checkbox"
                                checked={form.data.enabled}
                                onChange={(event) =>
                                    form.setData(
                                        'enabled',
                                        event.target.checked,
                                    )
                                }
                                className="size-4 rounded border-border bg-muted"
                            />
                            Enable delivery
                        </label>
                        <div className="grid gap-3 md:grid-cols-2">
                            {integrationEvents.map((eventOption) => (
                                <label
                                    key={eventOption.value}
                                    className="flex items-center gap-3 rounded-xl border border-border bg-muted px-4 py-3 text-sm text-foreground"
                                >
                                    <input
                                        type="checkbox"
                                        checked={form.data.events.includes(
                                            eventOption.value,
                                        )}
                                        onChange={(event) =>
                                            toggleEvent(
                                                eventOption.value,
                                                event.target.checked,
                                            )
                                        }
                                        className="size-4 rounded border-border bg-muted"
                                    />
                                    {eventOption.label}
                                </label>
                            ))}
                        </div>
                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="workspace-primary-action"
                            >
                                <Save className="size-4" />
                                Save integration
                            </button>
                        </div>
                    </form>
                )}
            </EditorDisclosure>
        </PageCard>
    );
}

function WebhookDrawer({
    defaults,
}: {
    defaults: WorkspaceIntegrationFormData;
}) {
    const integrationForm = useForm(defaults);
    const integrationErrors = Object.values(integrationForm.errors);
    return (
        <EditorDisclosure label="Add webhook" primary>
            {(close) => (
                <form
                    className="grid gap-4"
                    onSubmit={(event: FormEvent) => {
                        event.preventDefault();
                        integrationForm.post('/workspace-integrations', {
                            preserveScroll: true,
                            onSuccess: () => {
                                integrationForm.reset('name', 'webhook_url');
                                close();
                            },
                        });
                    }}
                >
                    {integrationErrors.length > 0 ? (
                        <div
                            role="alert"
                            className="rounded-xl border border-negative/20 bg-negative/10 px-4 py-3 text-sm text-negative"
                        >
                            {integrationErrors.join(' ')}
                        </div>
                    ) : null}
                    <div className="grid gap-4 lg:grid-cols-2">
                        <label className="space-y-2">
                            <span className="text-[15px] text-foreground">
                                Integration name
                            </span>
                            <input
                                value={integrationForm.data.name}
                                onChange={(event) =>
                                    integrationForm.setData(
                                        'name',
                                        event.target.value,
                                    )
                                }
                                className="h-11 w-full rounded-lg border border-input bg-background px-4 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink"
                                placeholder="Ops Workflow"
                            />
                        </label>
                        <label className="space-y-2">
                            <span className="text-[15px] text-foreground">
                                Webhook URL
                            </span>
                            <input
                                type="url"
                                required
                                value={integrationForm.data.webhook_url}
                                onChange={(event) =>
                                    integrationForm.setData(
                                        'webhook_url',
                                        event.target.value,
                                    )
                                }
                                className="h-11 w-full rounded-lg border border-input bg-background px-4 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink"
                                placeholder="https://workflows.example.test/realuptime-alerts"
                            />
                        </label>
                    </div>
                    <div className="rounded-xl border border-border bg-muted p-4 text-[14px] text-muted-foreground">
                        RealUptime sends flat keys such as
                        <span className="font-mono text-foreground">event</span>
                        ,
                        <span className="font-mono text-foreground">
                            message_title
                        </span>
                        ,
                        <span className="font-mono text-foreground">
                            message_summary
                        </span>
                        ,
                        <span className="font-mono text-foreground">
                            workspace_name
                        </span>
                        ,
                        <span className="font-mono text-foreground">
                            monitor_name
                        </span>
                        ,
                        <span className="font-mono text-foreground">
                            monitor_target
                        </span>
                        ,
                        <span className="font-mono text-foreground">
                            monitor_url
                        </span>
                        ,
                        <span className="font-mono text-foreground">
                            incident_reason
                        </span>
                        , and
                        <span className="font-mono text-foreground">
                            incident_url
                        </span>
                        .
                    </div>
                    <label className="flex items-center gap-3 rounded-xl border border-border bg-muted px-4 py-3 text-sm text-foreground">
                        <input
                            type="checkbox"
                            checked={integrationForm.data.enabled}
                            onChange={(event) =>
                                integrationForm.setData(
                                    'enabled',
                                    event.target.checked,
                                )
                            }
                            className="size-4 rounded border-border bg-muted"
                        />
                        Enable delivery immediately
                    </label>
                    <div className="grid gap-3 md:grid-cols-2">
                        {integrationEvents.map((eventOption) => (
                            <label
                                key={eventOption.value}
                                className="flex items-center gap-3 rounded-xl border border-border bg-muted px-4 py-3 text-sm text-foreground"
                            >
                                <input
                                    type="checkbox"
                                    checked={integrationForm.data.events.includes(
                                        eventOption.value,
                                    )}
                                    onChange={(event) =>
                                        integrationForm.setData(
                                            'events',
                                            event.target.checked
                                                ? [
                                                      ...new Set([
                                                          ...integrationForm
                                                              .data.events,
                                                          eventOption.value,
                                                      ]),
                                                  ]
                                                : integrationForm.data.events.filter(
                                                      (current) =>
                                                          current !==
                                                          eventOption.value,
                                                  ),
                                        )
                                    }
                                    className="size-4 rounded border-border bg-muted"
                                />
                                {eventOption.label}
                            </label>
                        ))}
                    </div>
                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={integrationForm.processing}
                            className="workspace-primary-action"
                        >
                            <Save className="size-4" />
                            Add webhook integration
                        </button>
                    </div>
                </form>
            )}
        </EditorDisclosure>
    );
}

function ApiTokenDrawer({ defaults }: { defaults: ApiTokenFormData }) {
    const tokenForm = useForm(defaults);
    const tokenErrors = Object.values(tokenForm.errors);
    return (
        <EditorDisclosure label="Create API token" primary>
            {(close) => (
                <>
                    <form
                        className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto]"
                        onSubmit={(event: FormEvent) => {
                            event.preventDefault();
                            tokenForm.post('/api-tokens', {
                                preserveScroll: true,
                                onSuccess: () => {
                                    tokenForm.reset('name');
                                    close();
                                },
                            });
                        }}
                    >
                        <label className="space-y-2">
                            <span className="text-[15px] text-foreground">
                                Token name
                            </span>
                            <input
                                value={tokenForm.data.name}
                                onChange={(event) =>
                                    tokenForm.setData(
                                        'name',
                                        event.target.value,
                                    )
                                }
                                className="h-11 w-full rounded-lg border border-input bg-background px-4 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink"
                                placeholder="Primary automation"
                            />
                        </label>
                        <div className="flex items-end">
                            <button
                                type="submit"
                                disabled={tokenForm.processing}
                                className="workspace-primary-action"
                            >
                                <KeyRound className="size-4" />
                                Create token
                            </button>
                        </div>
                    </form>
                    {tokenErrors.length > 0 ? (
                        <div
                            role="alert"
                            className="rounded-xl border border-negative/20 bg-negative/10 px-4 py-3 text-sm text-negative"
                        >
                            {tokenErrors.join(' ')}
                        </div>
                    ) : null}
                </>
            )}
        </EditorDisclosure>
    );
}

function ContactDrawer({ defaults }: { defaults: ContactFormData }) {
    const contactForm = useForm(defaults);
    const contactErrors = Object.values(contactForm.errors);
    return (
        <EditorDisclosure label="Add contact" primary>
            {(close) => (
                <form
                    className="grid gap-4"
                    onSubmit={(event: FormEvent) => {
                        event.preventDefault();
                        contactForm.post('/notification-contacts', {
                            preserveScroll: true,
                            onSuccess: () => {
                                contactForm.reset();
                                close();
                            },
                        });
                    }}
                >
                    {contactErrors.length > 0 ? (
                        <div
                            role="alert"
                            className="rounded-xl border border-negative/20 bg-negative/10 px-4 py-3 text-sm text-negative"
                        >
                            {contactErrors.join(' ')}
                        </div>
                    ) : null}
                    <div className="grid gap-4 lg:grid-cols-2">
                        <label className="space-y-2">
                            <span className="text-[15px] text-foreground">
                                Name
                            </span>
                            <input
                                value={contactForm.data.name}
                                onChange={(event) =>
                                    contactForm.setData(
                                        'name',
                                        event.target.value,
                                    )
                                }
                                className="h-11 w-full rounded-lg border border-input bg-background px-4 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink"
                                placeholder="Operations"
                            />
                        </label>
                        <label className="space-y-2">
                            <span className="text-[15px] text-foreground">
                                Email
                            </span>
                            <input
                                type="email"
                                autoComplete="email"
                                required
                                value={contactForm.data.email}
                                onChange={(event) =>
                                    contactForm.setData(
                                        'email',
                                        event.target.value,
                                    )
                                }
                                className="h-11 w-full rounded-lg border border-input bg-background px-4 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink"
                                placeholder="ops@example.com"
                            />
                        </label>
                    </div>
                    <div className="grid gap-3 md:grid-cols-2">
                        <label className="flex items-center gap-3 rounded-xl border border-border bg-muted px-4 py-3 text-sm text-foreground">
                            <input
                                type="checkbox"
                                checked={contactForm.data.enabled}
                                onChange={(event) =>
                                    contactForm.setData(
                                        'enabled',
                                        event.target.checked,
                                    )
                                }
                                className="size-4 rounded border-border bg-muted"
                            />
                            Receive notifications
                        </label>
                        <label className="flex items-center gap-3 rounded-xl border border-border bg-muted px-4 py-3 text-sm text-foreground">
                            <input
                                type="checkbox"
                                checked={contactForm.data.is_primary}
                                onChange={(event) =>
                                    contactForm.setData(
                                        'is_primary',
                                        event.target.checked,
                                    )
                                }
                                className="size-4 rounded border-border bg-muted"
                            />
                            Set as primary contact
                        </label>
                    </div>
                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={contactForm.processing}
                            className="workspace-primary-action"
                        >
                            <Save className="size-4" />
                            Add contact
                        </button>
                    </div>
                </form>
            )}
        </EditorDisclosure>
    );
}

type IntegrationsPageProps = {
    summary: IntegrationSummary;
    runtime: IntegrationRuntime;
    contacts: IntegrationContact[];
    integrations: WorkspaceIntegrationItem[];
    recentLogs: PaginatedData<NotificationLogItem>;
    apiTokens: ApiTokenItem[];
    formDefaults: ContactFormData;
    tokenFormDefaults: ApiTokenFormData;
    integrationFormDefaults: WorkspaceIntegrationFormData;
};

export default function IntegrationsPage({
    summary,
    runtime,
    contacts,
    integrations,
    recentLogs,
    apiTokens,
    formDefaults,
    tokenFormDefaults,
    integrationFormDefaults,
}: IntegrationsPageProps) {
    const flash = usePage<{
        flash?: {
            apiToken?: {
                name: string;
                token: string;
            } | null;
        };
    }>().props.flash;
    const revealedToken = flash?.apiToken ?? null;
    const sampleToken = revealedToken?.token ?? '<token>';
    const sampleCurl = `curl -H "Authorization: Bearer ${sampleToken}" ${runtime.apiBaseUrl}/monitors`;
    const { url } = usePage();
    const query = new URL(url, 'http://localhost').searchParams;
    const requested = query.get('view');
    const activeSection: IntegrationSection =
        requested === 'api' ||
        requested === 'contacts' ||
        requested === 'operations'
            ? requested
            : query.has('logs_page')
              ? 'operations'
              : 'webhooks';
    const views = [
        { key: 'webhooks', label: 'Webhooks', count: summary.integrations },
        { key: 'api', label: 'API tokens', count: summary.apiTokens },
        { key: 'contacts', label: 'Email contacts', count: summary.contacts },
        { key: 'operations', label: 'Delivery log' },
    ];
    return (
        <MonitoringLayout>
            <Head title="Integrations" />
            <div className="space-y-6">
                <WorkspacePageHeader
                    title="Integrations"
                    description="Connect alert destinations, manage API access, and review delivery."
                    actions={
                        <>
                            {activeSection === 'webhooks' && (
                                <WebhookDrawer
                                    defaults={integrationFormDefaults}
                                />
                            )}
                            {activeSection === 'api' && (
                                <ApiTokenDrawer defaults={tokenFormDefaults} />
                            )}
                            {activeSection === 'contacts' && (
                                <ContactDrawer defaults={formDefaults} />
                            )}
                        </>
                    }
                />
                <WorkspaceViews
                    label="Integration sections"
                    current={activeSection}
                    views={views}
                />
                {activeSection === 'webhooks' ? (
                    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(280px,32%)]">
                        <section className="space-y-4">
                            <div className="space-y-4">
                                {integrations.length === 0 ? (
                                    <WorkspaceEmpty
                                        icon={ServerCog}
                                        title="No webhooks connected"
                                        description="Add a destination to send downtime and recovery events to your automation tools."
                                    />
                                ) : (
                                    integrations.map((integration) => (
                                        <WorkspaceIntegrationEditor
                                            key={integration.id}
                                            integration={integration}
                                        />
                                    ))
                                )}
                            </div>
                        </section>

                        <aside className="min-w-0">
                            <details className="rounded-2xl border border-border bg-card p-4">
                                <summary className="cursor-pointer text-sm font-semibold">
                                    Webhook reference
                                </summary>
                                <div className="mt-4 space-y-4">
                                    <PageCard className="space-y-4 p-5">
                                        <h2 className="text-base font-semibold text-foreground">
                                            Workflow payload example
                                        </h2>
                                        <div className="text-[14px] text-muted-foreground">
                                            Use these exact fields when mapping
                                            variables inside Slack workflows or
                                            other automation tools.
                                        </div>
                                        <div className="overflow-x-auto rounded-lg bg-muted px-4 py-3 font-mono text-[12px] text-foreground">
                                            <pre>{workflowPayloadExample}</pre>
                                        </div>
                                    </PageCard>

                                    <PageCard className="space-y-4 p-5">
                                        <h2 className="text-base font-semibold text-foreground">
                                            Testing workflow setup
                                        </h2>
                                        <div className="space-y-3 text-[14px] leading-6 text-muted-foreground">
                                            <div>
                                                Save the integration first, then
                                                use the per-integration{' '}
                                                <span className="text-foreground">
                                                    Test webhook
                                                </span>{' '}
                                                button to send a live payload.
                                            </div>
                                            <div>
                                                Workflow tools that expect flat
                                                variables should map fields like{' '}
                                                <span className="font-mono text-foreground">
                                                    message_title
                                                </span>
                                                ,{' '}
                                                <span className="font-mono text-foreground">
                                                    message_summary
                                                </span>
                                                ,{' '}
                                                <span className="font-mono text-foreground">
                                                    monitor_name
                                                </span>
                                                , and{' '}
                                                <span className="font-mono text-foreground">
                                                    monitor_url
                                                </span>
                                                .
                                            </div>
                                            <div>
                                                Use the delivery operations tab
                                                if you need to inspect queue
                                                health or recent notification
                                                failures.
                                            </div>
                                        </div>
                                    </PageCard>
                                </div>
                            </details>
                        </aside>
                    </div>
                ) : null}

                {activeSection === 'api' ? (
                    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(280px,32%)]">
                        <section className="space-y-4">
                            <PageCard className="space-y-4 p-5">
                                <h2 className="font-semibold">
                                    Workspace tokens
                                </h2>
                                {revealedToken ? (
                                    <div className="rounded-xl border border-brand-ink/20 bg-primary/15 p-5">
                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <div className="text-[15px] font-medium text-foreground">
                                                    New token created:{' '}
                                                    {revealedToken.name}
                                                </div>
                                                <div className="mt-1 text-[13px] text-positive">
                                                    Copy it now. The plain token
                                                    will not be shown again.
                                                </div>
                                            </div>
                                            <CopyValueButton
                                                value={revealedToken.token}
                                                label="Copy token"
                                            />
                                        </div>
                                        <div className="mt-4 overflow-x-auto rounded-lg bg-muted px-4 py-3 font-mono text-[12px] text-foreground">
                                            {revealedToken.token}
                                        </div>
                                    </div>
                                ) : null}

                                <div className="space-y-3">
                                    {apiTokens.length === 0 ? (
                                        <div className="rounded-xl bg-muted px-4 py-4 text-[14px] text-muted-foreground">
                                            No tokens issued yet.
                                        </div>
                                    ) : (
                                        apiTokens.map((token) => (
                                            <div
                                                key={token.id}
                                                className="flex flex-col gap-3 rounded-xl bg-muted px-4 py-4 md:flex-row md:items-center md:justify-between"
                                            >
                                                <div>
                                                    <div className="text-[15px] font-medium text-foreground">
                                                        {token.name}
                                                    </div>
                                                    <div className="mt-1 text-[13px] text-muted-foreground">
                                                        Created{' '}
                                                        {token.createdAt ??
                                                            'Unknown'}{' '}
                                                        • {token.lastUsedLabel}
                                                    </div>
                                                </div>
                                                <button
                                                    type="button"
                                                    className="inline-flex items-center gap-2 rounded-lg border border-negative/25 bg-negative/10 px-3 py-2 text-sm text-negative"
                                                    onClick={async () => {
                                                        if (
                                                            await confirmAction(
                                                                {
                                                                    title: 'Revoke API token?',
                                                                    description: `Clients using “${token.name}” will lose access immediately.`,
                                                                    confirmLabel:
                                                                        'Revoke token',
                                                                    destructive: true,
                                                                },
                                                            )
                                                        ) {
                                                            router.delete(
                                                                `/api-tokens/${token.id}`,
                                                                {
                                                                    preserveScroll: true,
                                                                },
                                                            );
                                                        }
                                                    }}
                                                >
                                                    <Trash2 className="size-4" />
                                                    Revoke
                                                </button>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </PageCard>
                        </section>

                        <aside className="min-w-0">
                            <details className="rounded-2xl border border-border bg-card p-4">
                                <summary className="cursor-pointer text-sm font-semibold">
                                    API reference
                                </summary>
                                <div className="mt-4 space-y-4">
                                    <PageCard className="space-y-4 p-5">
                                        <h2 className="text-base font-semibold text-foreground">
                                            API quick start
                                        </h2>
                                        <div className="space-y-3 text-[14px] leading-6 text-muted-foreground">
                                            <div>
                                                Base URL:{' '}
                                                <span className="font-mono text-foreground">
                                                    {runtime.apiBaseUrl}
                                                </span>
                                            </div>
                                            <div>
                                                Use a bearer token in the{' '}
                                                <span className="font-mono text-foreground">
                                                    Authorization
                                                </span>{' '}
                                                header for API requests.
                                            </div>
                                        </div>
                                        <div className="rounded-xl border border-border bg-background p-4">
                                            <div className="flex items-center gap-2 text-[14px] font-medium text-foreground">
                                                <Activity className="size-4 text-brand-ink" />
                                                Example request
                                            </div>
                                            <div className="mt-3 overflow-x-auto rounded-lg bg-muted px-4 py-3 font-mono text-[12px] text-foreground">
                                                {sampleCurl}
                                            </div>
                                            <CopyValueButton
                                                value={sampleCurl}
                                                label="Copy curl"
                                            />
                                        </div>
                                    </PageCard>

                                    <PageCard className="space-y-4 p-5">
                                        <h2 className="text-base font-semibold text-foreground">
                                            Token handling
                                        </h2>
                                        <div className="space-y-3 text-[14px] leading-6 text-muted-foreground">
                                            <div>
                                                Store tokens in a secret manager
                                                or CI variable, not in source
                                                control.
                                            </div>
                                            <div>
                                                Revoke old tokens when rotating
                                                external automation or dashboard
                                                access.
                                            </div>
                                            <div>
                                                New tokens are shown once, so
                                                copy them immediately after
                                                creation.
                                            </div>
                                        </div>
                                    </PageCard>
                                </div>
                            </details>
                        </aside>
                    </div>
                ) : null}

                {activeSection === 'contacts' ? (
                    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(280px,32%)]">
                        <section className="space-y-4">
                            <div className="space-y-4">
                                {contacts.length === 0 ? (
                                    <WorkspaceEmpty
                                        icon={Mail}
                                        title="No email contacts"
                                        description="Add a contact to route monitor alerts to a person or shared inbox."
                                    />
                                ) : (
                                    contacts.map((contact) => (
                                        <ContactEditor
                                            key={contact.id}
                                            contact={contact}
                                        />
                                    ))
                                )}
                            </div>
                        </section>

                        <aside className="min-w-0">
                            <details className="rounded-2xl border border-border bg-card p-4">
                                <summary className="cursor-pointer text-sm font-semibold">
                                    Email routing details
                                </summary>
                                <div className="mt-4 space-y-4">
                                    <PageCard className="space-y-4 p-5">
                                        <h2 className="text-base font-semibold text-foreground">
                                            Contact routing notes
                                        </h2>
                                        <div className="space-y-3 text-[14px] leading-6 text-muted-foreground">
                                            <div>
                                                Enabled contacts can receive
                                                alert notifications as long as
                                                they remain assigned to relevant
                                                monitors.
                                            </div>
                                            <div>
                                                The primary contact is your
                                                default recipient for broader
                                                workspace coverage and manual
                                                operator workflows.
                                            </div>
                                            <div>
                                                Recent per-contact delivery
                                                history appears in the delivery
                                                operations tab.
                                            </div>
                                        </div>
                                    </PageCard>

                                    <PageCard className="space-y-4 p-5">
                                        <h2 className="text-base font-semibold text-foreground">
                                            Mail runtime
                                        </h2>
                                        <div className="space-y-3">
                                            <RuntimeRow
                                                label="Mail driver"
                                                value={runtime.mailer}
                                            />
                                            <RuntimeRow
                                                label="Enabled contacts"
                                                value={summary.enabled}
                                            />
                                            <RuntimeRow
                                                label="Total contacts"
                                                value={summary.contacts}
                                            />
                                        </div>
                                    </PageCard>
                                </div>
                            </details>
                        </aside>
                    </div>
                ) : null}

                {activeSection === 'operations' ? (
                    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
                        <section className="space-y-4">
                            <PageCard className="space-y-4 p-5">
                                <div className="flex items-center gap-3 text-lg font-semibold text-foreground">
                                    <Mail className="size-5 text-brand-ink" />
                                    Delivery log
                                </div>
                                {recentLogs.data.length === 0 ? (
                                    <div className="text-[15px] text-muted-foreground">
                                        No notifications have been recorded yet.
                                    </div>
                                ) : (
                                    recentLogs.data.map((log) => {
                                        const toneClass =
                                            log.status === 'Sent'
                                                ? 'text-positive'
                                                : log.status === 'Failed'
                                                  ? 'text-negative'
                                                  : 'text-muted-foreground';

                                        return (
                                            <div
                                                key={`${log.subject}-${log.sentAt}`}
                                                className="rounded-xl bg-muted px-4 py-4"
                                            >
                                                <div className="flex items-center justify-between gap-3 text-[14px] text-foreground">
                                                    <span>{log.type}</span>
                                                    <span className={toneClass}>
                                                        {log.status}
                                                    </span>
                                                </div>
                                                <div className="mt-2 text-[14px] text-foreground">
                                                    {log.subject}
                                                </div>
                                                <div className="mt-1 text-[13px] text-muted-foreground">
                                                    {log.monitor} •{' '}
                                                    {log.contact ??
                                                        'Unknown destination'}
                                                </div>
                                                <div className="mt-1 text-[13px] text-muted-foreground">
                                                    {log.sentAt}
                                                </div>
                                                {log.failureMessage ? (
                                                    <div className="mt-3 flex items-start gap-2 rounded-lg border border-negative/20 bg-negative/10 px-3 py-2 text-[12px] text-negative">
                                                        <TriangleAlert className="mt-0.5 size-3.5 shrink-0" />
                                                        <span>
                                                            {log.failureMessage}
                                                        </span>
                                                    </div>
                                                ) : null}
                                            </div>
                                        );
                                    })
                                )}
                                <PaginationStrip
                                    currentPage={recentLogs.currentPage}
                                    lastPage={recentLogs.lastPage}
                                    from={recentLogs.from}
                                    to={recentLogs.to}
                                    total={recentLogs.total}
                                    previousPageUrl={
                                        recentLogs.previousPageUrl &&
                                        workspaceViewUrl(
                                            recentLogs.previousPageUrl,
                                            'operations',
                                        )
                                    }
                                    nextPageUrl={
                                        recentLogs.nextPageUrl &&
                                        workspaceViewUrl(
                                            recentLogs.nextPageUrl,
                                            'operations',
                                        )
                                    }
                                />
                            </PageCard>
                        </section>

                        <aside className="space-y-4">
                            <PageCard className="space-y-4 p-5">
                                <div className="flex items-center gap-3 text-lg font-semibold text-foreground">
                                    <ServerCog className="size-5 text-brand-ink" />
                                    Runtime readiness
                                </div>
                                <div className="space-y-3">
                                    <RuntimeRow
                                        label="App URL"
                                        value={runtime.appUrl}
                                    />
                                    <RuntimeRow
                                        label="API base URL"
                                        value={runtime.apiBaseUrl}
                                    />
                                    <RuntimeRow
                                        label="Mail driver"
                                        value={runtime.mailer}
                                    />
                                    <RuntimeRow
                                        label="Queue connection"
                                        value={runtime.queueConnection}
                                    />
                                    <RuntimeRow
                                        label="Monitor queue"
                                        value={runtime.monitorQueue}
                                    />
                                    <RuntimeRow
                                        label="Notification queue"
                                        value={runtime.notificationQueue}
                                    />
                                    <RuntimeRow
                                        label="Dispatch batch size"
                                        value={runtime.dispatchBatchSize}
                                    />
                                    <RuntimeRow
                                        label="Max dispatch batches"
                                        value={runtime.dispatchMaxBatches}
                                    />
                                    <RuntimeRow
                                        label="Claim TTL"
                                        value={`${runtime.claimTtlSeconds}s`}
                                    />
                                    <RuntimeRow
                                        label="Due monitors"
                                        value={runtime.dueMonitors}
                                    />
                                    <RuntimeRow
                                        label="Claimed monitors"
                                        value={runtime.claimedMonitors}
                                    />
                                    <RuntimeRow
                                        label="Stale claims"
                                        value={runtime.staleClaims}
                                    />
                                </div>
                            </PageCard>

                            <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
                                <MetricCard
                                    label="Sent"
                                    value={summary.emailsSent}
                                    tone="good"
                                />
                                <MetricCard
                                    label="Pending"
                                    value={summary.emailsPending}
                                    tone="warning"
                                />
                                <MetricCard
                                    label="Failed"
                                    value={summary.emailsFailed}
                                    tone={
                                        summary.emailsFailed > 0
                                            ? 'danger'
                                            : 'default'
                                    }
                                />
                            </div>
                        </aside>
                    </div>
                ) : null}
            </div>
        </MonitoringLayout>
    );
}

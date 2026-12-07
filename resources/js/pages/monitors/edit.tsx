import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    Activity,
    Bell,
    Clock3,
    Globe,
    Network,
    RadioTower,
    Save,
    Settings2,
    SlidersHorizontal,
} from 'lucide-react';
import type { ComponentProps } from 'react';
import { useState } from 'react';
import { PageCard } from '@/components/monitoring/page-card';
import { WorkspacePageHeader } from '@/components/monitoring/workspace-page-header';
import MonitoringLayout from '@/layouts/monitoring-layout';
import { cn } from '@/lib/utils';
import type {
    MonitorFormData,
    MonitorFormMembership,
    MonitorFormOptions,
    NotificationContactOption,
} from '@/types/monitoring';

type MonitorEditProps = {
    mode: 'create' | 'edit';
    monitor: MonitorFormData;
    contacts: NotificationContactOption[];
    options: MonitorFormOptions;
    membership: MonitorFormMembership;
};

function FieldLabel({
    htmlFor,
    children,
}: {
    htmlFor: string;
    children: string;
}) {
    return (
        <label
            htmlFor={htmlFor}
            className="block text-sm font-semibold text-foreground"
        >
            {children}
        </label>
    );
}

function formatInterval(seconds: number) {
    if (seconds < 60) {
        return `${seconds} seconds`;
    }

    if (seconds < 3600) {
        const minutes = Math.round(seconds / 60);
        return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`;
    }

    const hours = Math.round(seconds / 3600);
    return `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
}

function Input({ className, ...props }: ComponentProps<'input'>) {
    return (
        <input
            className={cn(
                'h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink',
                className,
            )}
            {...props}
        />
    );
}

function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
    return (
        <textarea
            className={cn(
                'min-h-[110px] w-full rounded-xl border border-border bg-background px-3 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink',
                className,
            )}
            {...props}
        />
    );
}

function Select({ className, ...props }: ComponentProps<'select'>) {
    return (
        <select
            className={cn(
                'h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink',
                className,
            )}
            {...props}
        />
    );
}

export default function MonitorEdit({
    mode,
    monitor,
    contacts,
    options,
    membership,
}: MonitorEditProps) {
    const requestedType = new URL(
        usePage().url,
        'http://localhost',
    ).searchParams.get('type');
    const preset = options.types.find(
        (option) => option.value === requestedType,
    );
    const initialType =
        mode === 'create' && preset ? preset.value : monitor.type;
    const form = useForm<MonitorFormData>({
        ...monitor,
        type: initialType,
        target:
            mode === 'create' && monitor.target === 'https://'
                ? ''
                : monitor.target,
    });
    const [section, setSection] = useState('Setup');
    const availableIntervals = Array.from(
        new Set([...options.intervals, form.data.interval_seconds]),
    ).sort((a, b) => a - b);
    const selectedContactsCount = form.data.contact_ids.length;
    const reachedContactLimit =
        selectedContactsCount >= options.guardrails.maxContactsPerMonitor;
    const title = mode === 'create' ? 'New monitor' : `Edit ${monitor.name}`;
    const customizationLocked = !membership.advancedFeaturesUnlocked;
    const isHttp = form.data.type === 'http';
    const isPing = form.data.type === 'ping';
    const isPort = form.data.type === 'port';
    const supportsLatencyAlerts = isHttp || isPing || isPort;
    const subscriptionRequiredToCreate =
        mode === 'create' && !membership.canCreate;
    const downtimeWebhookLocked = !membership.supportsDowntimeWebhooks;

    const sections = [
        { name: 'Setup', icon: SlidersHorizontal },
        ...(!customizationLocked
            ? [
                  { name: 'Check rules', icon: Settings2 },
                  { name: 'Schedule', icon: Clock3 },
                  { name: 'Alerts', icon: Bell },
              ]
            : []),
    ];
    function revealError(field: string) {
        const key = field.split('.')[0];
        let nextSection = 'Setup';
        if (!customizationLocked && !['name', 'type', 'target'].includes(key)) {
            nextSection = [
                'interval_seconds',
                'timeout_seconds',
                'retry_limit',
            ].includes(key)
                ? 'Schedule'
                : ['contact_ids', 'downtime_webhook_urls'].includes(key)
                  ? 'Alerts'
                  : 'Check rules';
        }
        setSection(nextSection);
        requestAnimationFrame(() =>
            document.getElementById(`check-${key}`)?.focus(),
        );
    }
    const returnUrl =
        mode === 'create' ? '/monitors' : `/monitors/${monitor.publicId}`;
    const typeOptions = {
        http: { icon: Globe, label: 'HTTP(S)', hint: 'Website or API' },
        ping: { icon: RadioTower, label: 'Ping', hint: 'Host reachability' },
        port: { icon: Network, label: 'Port', hint: 'TCP connection' },
    };
    const legacyType = !options.types.some(
        (option) => option.value === form.data.type,
    );
    const typeLabel =
        options.types.find((option) => option.value === form.data.type)
            ?.label ?? form.data.type;
    return (
        <MonitoringLayout>
            <Head title={title} />
            <div className="mx-auto max-w-[90rem] space-y-4 sm:space-y-5">
                <WorkspacePageHeader
                    title={title}
                    back={{
                        href: returnUrl,
                        label: mode === 'create' ? 'Monitors' : monitor.name,
                    }}
                />
                {legacyType && (
                    <p className="rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-warning">
                        This monitor uses the legacy {monitor.type} check.
                        Select a supported monitor type in Setup to save
                        changes.
                    </p>
                )}
                {subscriptionRequiredToCreate && (
                    <p
                        role="status"
                        className="rounded-xl border border-warning/25 bg-warning/10 p-4 text-sm text-warning"
                    >
                        Your workspace has reached its check allowance. Retire
                        an existing check or upgrade the workspace to create
                        another.
                    </p>
                )}
                <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(14rem,0.78fr)]">
                    <form
                        id="monitor-editor"
                        className="min-w-0 space-y-4"
                        onSubmit={(event) => {
                            event.preventDefault();
                            if (
                                subscriptionRequiredToCreate ||
                                form.processing ||
                                legacyType
                            )
                                return;
                            const options = {
                                onError: (errors: Record<string, string>) =>
                                    revealError(
                                        Object.keys(errors)[0] ?? 'name',
                                    ),
                            };
                            if (mode === 'create')
                                form.post('/monitors', options);
                            else
                                form.put(
                                    `/monitors/${monitor.publicId}`,
                                    options,
                                );
                        }}
                    >
                        {form.hasErrors && (
                            <div
                                role="alert"
                                className="rounded-xl border border-negative/25 bg-negative/10 px-4 py-3 text-sm text-negative"
                            >
                                <p className="font-semibold">
                                    Review these settings
                                </p>
                                <ul className="mt-1 list-disc pl-5">
                                    {Object.entries(form.errors).map(
                                        ([field, error]) => (
                                            <li key={field}>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        revealError(field)
                                                    }
                                                    className="text-left underline underline-offset-2"
                                                >
                                                    {error}
                                                </button>
                                            </li>
                                        ),
                                    )}
                                </ul>
                            </div>
                        )}
                        <PageCard className="overflow-clip">
                            {sections.length > 1 && (
                                <nav
                                    aria-label="Monitor settings"
                                    className="flex max-w-full gap-4 overflow-x-auto border-b border-border px-4 sm:gap-6 sm:px-6"
                                >
                                    {sections.map(({ name, icon: Icon }) => (
                                        <button
                                            key={name}
                                            type="button"
                                            aria-pressed={section === name}
                                            onClick={() => setSection(name)}
                                            className={cn(
                                                'flex min-h-12 shrink-0 items-center gap-1.5 border-b-2 text-sm font-semibold',
                                                section === name
                                                    ? 'border-foreground text-foreground'
                                                    : 'border-transparent text-muted-foreground hover:text-foreground',
                                            )}
                                        >
                                            <Icon
                                                aria-hidden
                                                className="hidden size-4 sm:block"
                                            />
                                            {name}
                                        </button>
                                    ))}
                                </nav>
                            )}
                            {section === 'Setup' && (
                                <section className="space-y-5 p-4 sm:p-6">
                                    <h2 className="text-xl font-semibold tracking-tight">
                                        Monitor setup
                                    </h2>
                                    <fieldset id="check-type" tabIndex={-1}>
                                        <legend className="mb-2 text-sm font-semibold">
                                            Monitor type
                                        </legend>
                                        <div className="grid gap-2 sm:grid-cols-3">
                                            {options.types.map((option) => {
                                                const {
                                                    label,
                                                    hint,
                                                    icon: Icon,
                                                } = typeOptions[
                                                    option.value as keyof typeof typeOptions
                                                ] ?? {
                                                    label: option.label,
                                                    hint: '',
                                                    icon: Activity,
                                                };
                                                const selected =
                                                    option.value ===
                                                    form.data.type;
                                                return (
                                                    <label
                                                        key={option.value}
                                                        className={cn(
                                                            'relative flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-3 focus-within:outline-2 focus-within:outline-ring',
                                                            selected
                                                                ? 'border-brand-ink bg-accent'
                                                                : 'border-border hover:bg-muted',
                                                        )}
                                                    >
                                                        <input
                                                            type="radio"
                                                            name="monitor-type"
                                                            value={option.value}
                                                            checked={selected}
                                                            onChange={() =>
                                                                form.setData(
                                                                    'type',
                                                                    option.value,
                                                                )
                                                            }
                                                            className="sr-only"
                                                        />
                                                        <Icon
                                                            aria-hidden
                                                            className="size-5 shrink-0 text-brand-ink"
                                                        />
                                                        <span>
                                                            <span className="block text-sm font-semibold">
                                                                {label}
                                                            </span>
                                                            <span className="text-xs text-muted-foreground">
                                                                {hint}
                                                            </span>
                                                        </span>
                                                    </label>
                                                );
                                            })}
                                        </div>
                                    </fieldset>
                                    <div className="space-y-2">
                                        <FieldLabel htmlFor="check-name">
                                            Monitor name
                                        </FieldLabel>
                                        <Input
                                            id="check-name"
                                            autoComplete="off"
                                            maxLength={255}
                                            aria-invalid={Boolean(
                                                form.errors.name,
                                            )}
                                            value={form.data.name}
                                            onChange={(event) =>
                                                form.setData(
                                                    'name',
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="e.g. Production API"
                                        />
                                        {form.errors.name ? (
                                            <div className="text-sm text-negative">
                                                {form.errors.name}
                                            </div>
                                        ) : null}
                                    </div>

                                    <div className="space-y-2">
                                        <FieldLabel htmlFor="check-target">
                                            {isPing
                                                ? 'Hostname or IP to monitor'
                                                : isPort
                                                  ? 'Host and port'
                                                  : 'Website or API URL'}
                                        </FieldLabel>
                                        <Input
                                            id="check-target"
                                            autoCapitalize="none"
                                            autoCorrect="off"
                                            spellCheck={false}
                                            aria-invalid={Boolean(
                                                form.errors.target,
                                            )}
                                            value={form.data.target}
                                            onChange={(event) =>
                                                form.setData(
                                                    'target',
                                                    event.target.value,
                                                )
                                            }
                                            placeholder={
                                                isPort
                                                    ? 'db.example.com:5432'
                                                    : isPing
                                                      ? 'host.example.com'
                                                      : 'https://example.com'
                                            }
                                        />
                                        {form.errors.target ? (
                                            <div className="text-sm text-negative">
                                                {form.errors.target}
                                            </div>
                                        ) : null}
                                    </div>
                                </section>
                            )}
                            {section === 'Check rules' &&
                                !customizationLocked && (
                                    <section className="space-y-5 p-4 sm:p-6">
                                        <h2 className="text-xl font-semibold tracking-tight">
                                            Check rules
                                        </h2>{' '}
                                        <div className="grid gap-5 lg:grid-cols-2">
                                            <div className="space-y-2">
                                                <FieldLabel htmlFor="check-region">
                                                    Region
                                                </FieldLabel>
                                                <Select
                                                    id="check-region"
                                                    value={form.data.region}
                                                    onChange={(event) =>
                                                        form.setData(
                                                            'region',
                                                            event.target.value,
                                                        )
                                                    }
                                                >
                                                    {options.regions.map(
                                                        (region) => (
                                                            <option
                                                                key={region}
                                                                value={region}
                                                            >
                                                                {region}
                                                            </option>
                                                        ),
                                                    )}
                                                </Select>
                                            </div>
                                            <div className="space-y-2">
                                                <FieldLabel htmlFor="check-capability_names">
                                                    Capability labels
                                                </FieldLabel>
                                                <Textarea
                                                    id="check-capability_names"
                                                    value={
                                                        form.data
                                                            .capability_names
                                                    }
                                                    onChange={(event) =>
                                                        form.setData(
                                                            'capability_names',
                                                            event.target.value,
                                                        )
                                                    }
                                                    placeholder={
                                                        'Sign in\nCheckout\nWebhook delivery'
                                                    }
                                                    className="min-h-[120px]"
                                                />
                                                <div className="text-sm text-muted-foreground">
                                                    Group checks into
                                                    customer-facing
                                                    capabilities. Use one label
                                                    per line or a
                                                    comma-separated list.
                                                </div>
                                            </div>
                                        </div>
                                        {options.existingCapabilities.length >
                                        0 ? (
                                            <div className="space-y-2">
                                                <p className="font-ui text-sm font-semibold text-foreground">
                                                    Existing capabilities
                                                </p>
                                                <div className="flex flex-wrap gap-2">
                                                    {options.existingCapabilities.map(
                                                        (capability) => (
                                                            <button
                                                                key={capability}
                                                                type="button"
                                                                className="rounded-full border border-border bg-muted px-3 py-1.5 text-sm text-foreground"
                                                                onClick={() => {
                                                                    const current =
                                                                        form.data.capability_names
                                                                            .split(
                                                                                /\r\n|\r|\n|,/,
                                                                            )
                                                                            .map(
                                                                                (
                                                                                    value,
                                                                                ) =>
                                                                                    value.trim(),
                                                                            )
                                                                            .filter(
                                                                                Boolean,
                                                                            );

                                                                    if (
                                                                        current.includes(
                                                                            capability,
                                                                        )
                                                                    ) {
                                                                        return;
                                                                    }

                                                                    form.setData(
                                                                        'capability_names',
                                                                        [
                                                                            ...current,
                                                                            capability,
                                                                        ].join(
                                                                            '\n',
                                                                        ),
                                                                    );
                                                                }}
                                                            >
                                                                {capability}
                                                            </button>
                                                        ),
                                                    )}
                                                </div>
                                            </div>
                                        ) : null}
                                        {isHttp ? (
                                            <div className="grid gap-5 lg:grid-cols-2">
                                                <div className="space-y-2">
                                                    <FieldLabel htmlFor="check-request_method">
                                                        Request method
                                                    </FieldLabel>
                                                    <Select
                                                        id="check-request_method"
                                                        value={
                                                            form.data
                                                                .request_method
                                                        }
                                                        onChange={(event) =>
                                                            form.setData(
                                                                'request_method',
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                    >
                                                        {options.methods.map(
                                                            (method) => (
                                                                <option
                                                                    key={method}
                                                                    value={
                                                                        method
                                                                    }
                                                                >
                                                                    {method}
                                                                </option>
                                                            ),
                                                        )}
                                                    </Select>
                                                </div>
                                                <div className="space-y-2">
                                                    <FieldLabel htmlFor="check-accepted_http_statuses">
                                                        Accepted HTTP statuses
                                                    </FieldLabel>
                                                    <Input
                                                        id="check-accepted_http_statuses"
                                                        value={
                                                            form.data
                                                                .accepted_http_statuses
                                                        }
                                                        onChange={(event) =>
                                                            form.setData(
                                                                'accepted_http_statuses',
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        placeholder="200-299,301,302"
                                                    />
                                                    <div className="text-sm text-muted-foreground">
                                                        Use comma-separated
                                                        status codes or ranges.
                                                        Example:
                                                        200-299,301,302.
                                                    </div>
                                                </div>
                                            </div>
                                        ) : null}
                                        {supportsLatencyAlerts ? (
                                            <div className="grid gap-5 lg:grid-cols-2">
                                                <div className="space-y-2">
                                                    <FieldLabel htmlFor="check-latency_threshold_ms">
                                                        Performance warning
                                                        threshold (ms)
                                                    </FieldLabel>
                                                    <Input
                                                        id="check-latency_threshold_ms"
                                                        type="number"
                                                        min={1}
                                                        value={
                                                            form.data
                                                                .latency_threshold_ms
                                                        }
                                                        onChange={(event) =>
                                                            form.setData(
                                                                'latency_threshold_ms',
                                                                Number(
                                                                    event.target
                                                                        .value,
                                                                ),
                                                            )
                                                        }
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <FieldLabel htmlFor="check-degraded_consecutive_checks">
                                                        Slow checks before
                                                        incident
                                                    </FieldLabel>
                                                    <Input
                                                        id="check-degraded_consecutive_checks"
                                                        type="number"
                                                        min={1}
                                                        max={10}
                                                        value={
                                                            form.data
                                                                .degraded_consecutive_checks
                                                        }
                                                        onChange={(event) =>
                                                            form.setData(
                                                                'degraded_consecutive_checks',
                                                                Number(
                                                                    event.target
                                                                        .value,
                                                                ),
                                                            )
                                                        }
                                                    />
                                                </div>
                                            </div>
                                        ) : null}
                                        <div className="space-y-2">
                                            <FieldLabel htmlFor="check-critical_alert_after_minutes">
                                                Critical downtime alert after
                                                (minutes)
                                            </FieldLabel>
                                            <Input
                                                id="check-critical_alert_after_minutes"
                                                type="number"
                                                min={1}
                                                value={
                                                    form.data
                                                        .critical_alert_after_minutes
                                                }
                                                onChange={(event) =>
                                                    form.setData(
                                                        'critical_alert_after_minutes',
                                                        Number(
                                                            event.target.value,
                                                        ),
                                                    )
                                                }
                                            />
                                        </div>
                                        {isHttp ? (
                                            <>
                                                <div className="grid gap-5 lg:grid-cols-2">
                                                    <div className="space-y-2">
                                                        <FieldLabel htmlFor="check-auth_username">
                                                            Authentication
                                                            username
                                                        </FieldLabel>
                                                        <Input
                                                            id="check-auth_username"
                                                            value={
                                                                form.data
                                                                    .auth_username
                                                            }
                                                            onChange={(event) =>
                                                                form.setData(
                                                                    'auth_username',
                                                                    event.target
                                                                        .value,
                                                                )
                                                            }
                                                            placeholder="Optional"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <FieldLabel htmlFor="check-auth_password">
                                                            Authentication
                                                            password
                                                        </FieldLabel>
                                                        <Input
                                                            id="check-auth_password"
                                                            type="password"
                                                            value={
                                                                form.data
                                                                    .auth_password
                                                            }
                                                            onChange={(event) =>
                                                                form.setData(
                                                                    'auth_password',
                                                                    event.target
                                                                        .value,
                                                                )
                                                            }
                                                            placeholder="Optional"
                                                        />
                                                    </div>
                                                </div>

                                                <label className="inline-flex items-center gap-3 text-[18px] text-foreground">
                                                    <input
                                                        type="checkbox"
                                                        checked={
                                                            form.data
                                                                .follow_redirects
                                                        }
                                                        onChange={(event) =>
                                                            form.setData(
                                                                'follow_redirects',
                                                                event.target
                                                                    .checked,
                                                            )
                                                        }
                                                        className="size-5 rounded border-border bg-muted text-brand-ink"
                                                    />
                                                    Follow redirects
                                                </label>

                                                <div className="space-y-2">
                                                    <FieldLabel htmlFor="check-custom_headers">
                                                        Custom headers (JSON)
                                                    </FieldLabel>
                                                    <Textarea
                                                        id="check-custom_headers"
                                                        value={
                                                            form.data
                                                                .custom_headers
                                                        }
                                                        onChange={(event) =>
                                                            form.setData(
                                                                'custom_headers',
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        placeholder={
                                                            '{\n  "X-Env": "production"\n}'
                                                        }
                                                    />
                                                    <div className="text-sm text-muted-foreground">
                                                        Up to{' '}
                                                        {
                                                            options.guardrails
                                                                .maxCustomHeaderCount
                                                        }{' '}
                                                        headers. Values are
                                                        capped at{' '}
                                                        {
                                                            options.guardrails
                                                                .maxCustomHeaderValueLength
                                                        }{' '}
                                                        characters each.
                                                    </div>
                                                    {form.errors
                                                        .custom_headers ? (
                                                        <div className="text-sm text-negative">
                                                            {
                                                                form.errors
                                                                    .custom_headers
                                                            }
                                                        </div>
                                                    ) : null}
                                                </div>
                                            </>
                                        ) : null}
                                    </section>
                                )}
                            {section === 'Schedule' && !customizationLocked && (
                                <section className="space-y-5 p-4 sm:p-6">
                                    <h2 className="text-xl font-semibold tracking-tight">
                                        Timing and retries
                                    </h2>
                                    <div className="space-y-2">
                                        <FieldLabel htmlFor="check-interval_seconds">
                                            Check interval
                                        </FieldLabel>
                                        <Select
                                            id="check-interval_seconds"
                                            value={form.data.interval_seconds}
                                            onChange={(event) =>
                                                form.setData(
                                                    'interval_seconds',
                                                    Number(event.target.value),
                                                )
                                            }
                                        >
                                            {availableIntervals.map((value) => (
                                                <option
                                                    key={value}
                                                    value={value}
                                                >
                                                    {formatInterval(value)}
                                                </option>
                                            ))}
                                        </Select>
                                    </div>
                                    <div className="grid gap-5 lg:grid-cols-2">
                                        <div className="space-y-2">
                                            <FieldLabel htmlFor="check-timeout_seconds">
                                                Timeout (seconds)
                                            </FieldLabel>
                                            <Input
                                                id="check-timeout_seconds"
                                                type="number"
                                                min={1}
                                                max={
                                                    options.guardrails
                                                        .maxTimeoutSeconds
                                                }
                                                value={
                                                    form.data.timeout_seconds
                                                }
                                                onChange={(event) =>
                                                    form.setData(
                                                        'timeout_seconds',
                                                        Number(
                                                            event.target.value,
                                                        ),
                                                    )
                                                }
                                            />
                                            <div className="text-sm text-muted-foreground">
                                                Maximum{' '}
                                                {
                                                    options.guardrails
                                                        .maxTimeoutSeconds
                                                }{' '}
                                                seconds per request.
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <FieldLabel htmlFor="check-retry_limit">
                                                Retries
                                            </FieldLabel>
                                            <Input
                                                id="check-retry_limit"
                                                type="number"
                                                min={0}
                                                max={
                                                    options.guardrails
                                                        .maxRetryLimit
                                                }
                                                value={form.data.retry_limit}
                                                onChange={(event) =>
                                                    form.setData(
                                                        'retry_limit',
                                                        Number(
                                                            event.target.value,
                                                        ),
                                                    )
                                                }
                                            />
                                            <div className="text-sm text-muted-foreground">
                                                Up to{' '}
                                                {
                                                    options.guardrails
                                                        .maxRetryLimit
                                                }{' '}
                                                retries before opening an
                                                incident.
                                            </div>
                                        </div>
                                    </div>
                                </section>
                            )}
                            {section === 'Alerts' && !customizationLocked && (
                                <section className="space-y-6 p-4 sm:p-6">
                                    <div className="space-y-4">
                                        {' '}
                                        <div>
                                            <h2 className="text-xl font-semibold tracking-tight text-foreground">
                                                Email notifications
                                            </h2>
                                            <div className="mt-2 text-sm text-muted-foreground">
                                                Select up to{' '}
                                                {
                                                    options.guardrails
                                                        .maxContactsPerMonitor
                                                }{' '}
                                                contacts that should receive
                                                downtime and recovery emails.
                                            </div>
                                        </div>
                                        <div className="grid gap-4 lg:grid-cols-2">
                                            {contacts.map((contact) => {
                                                const checked =
                                                    form.data.contact_ids.includes(
                                                        contact.id,
                                                    );
                                                const disableUncheckedContact =
                                                    !checked &&
                                                    reachedContactLimit;

                                                return (
                                                    <label
                                                        key={contact.id}
                                                        className={cn(
                                                            'flex items-start gap-4 rounded-2xl border border-border bg-muted px-4 py-4 text-left',
                                                            disableUncheckedContact &&
                                                                'opacity-50',
                                                        )}
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            checked={checked}
                                                            disabled={
                                                                disableUncheckedContact
                                                            }
                                                            onChange={(
                                                                event,
                                                            ) => {
                                                                form.setData(
                                                                    'contact_ids',
                                                                    event.target
                                                                        .checked
                                                                        ? [
                                                                              ...form
                                                                                  .data
                                                                                  .contact_ids,
                                                                              contact.id,
                                                                          ]
                                                                        : form.data.contact_ids.filter(
                                                                              (
                                                                                  id,
                                                                              ) =>
                                                                                  id !==
                                                                                  contact.id,
                                                                          ),
                                                                );
                                                            }}
                                                            className="mt-1 size-5 rounded border-border bg-muted text-brand-ink"
                                                        />
                                                        <div>
                                                            <div className="text-sm font-semibold text-foreground">
                                                                {contact.name}
                                                            </div>
                                                            <div className="text-[15px] text-muted-foreground">
                                                                {contact.email}
                                                            </div>
                                                        </div>
                                                    </label>
                                                );
                                            })}
                                        </div>
                                        <div className="text-sm text-muted-foreground">
                                            {selectedContactsCount} of{' '}
                                            {
                                                options.guardrails
                                                    .maxContactsPerMonitor
                                            }{' '}
                                            contacts selected for this check.
                                        </div>
                                        {contacts.length === 0 && (
                                            <p className="text-sm text-muted-foreground">
                                                No contacts available.{' '}
                                                <Link
                                                    href="/integrations?view=contacts"
                                                    className="font-semibold text-brand-ink hover:underline"
                                                >
                                                    Manage notification contacts
                                                </Link>
                                            </p>
                                        )}
                                    </div>
                                    <div className="space-y-4 border-t border-border pt-5">
                                        {' '}
                                        <div>
                                            <h2 className="text-xl font-semibold tracking-tight text-foreground">
                                                Downtime webhooks
                                            </h2>
                                            <div className="mt-2 text-sm text-muted-foreground">
                                                Add one URL per line to receive
                                                a JSON POST when this check goes
                                                down.
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <FieldLabel htmlFor="check-downtime_webhook_urls">
                                                Webhook URLs
                                            </FieldLabel>
                                            <Textarea
                                                id="check-downtime_webhook_urls"
                                                value={
                                                    form.data
                                                        .downtime_webhook_urls
                                                }
                                                onChange={(event) =>
                                                    form.setData(
                                                        'downtime_webhook_urls',
                                                        event.target.value,
                                                    )
                                                }
                                                placeholder={
                                                    'https://hooks.example.com/realuptime\nhttps://ops.example.com/incidents'
                                                }
                                                disabled={downtimeWebhookLocked}
                                                className={cn(
                                                    downtimeWebhookLocked &&
                                                        'cursor-not-allowed opacity-60',
                                                )}
                                            />
                                            <div className="text-sm text-muted-foreground">
                                                RealUptime sends a
                                                `monitor.down` payload with the
                                                check, incident, and workspace
                                                context. Up to{' '}
                                                {
                                                    options.guardrails
                                                        .maxDowntimeWebhookUrls
                                                }{' '}
                                                endpoints per check.
                                            </div>
                                            {form.errors
                                                .downtime_webhook_urls ? (
                                                <div className="text-sm text-negative">
                                                    {
                                                        form.errors
                                                            .downtime_webhook_urls
                                                    }
                                                </div>
                                            ) : null}
                                        </div>
                                        {downtimeWebhookLocked ? (
                                            <div className="rounded-xl border border-brand-ink/18 bg-primary/15 px-4 py-3.5">
                                                <div className="text-[16px] font-medium text-warning">
                                                    Paid feature
                                                </div>
                                                <div className="mt-2 text-sm text-warning">
                                                    Downtime webhook delivery
                                                    requires a paid workspace.
                                                </div>
                                                {membership.manageUrl ? (
                                                    <Link
                                                        href={
                                                            membership.manageUrl
                                                        }
                                                        className="mt-4 inline-flex h-11 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:brightness-95"
                                                    >
                                                        Upgrade workspace
                                                    </Link>
                                                ) : null}
                                            </div>
                                        ) : null}
                                    </div>
                                </section>
                            )}
                            <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-end gap-3 border-t border-border bg-card px-4 py-3 sm:px-6">
                                <Link
                                    className="inline-flex min-h-10 items-center rounded-full px-4 text-sm font-semibold hover:bg-muted"
                                    href={returnUrl}
                                >
                                    Cancel
                                </Link>
                                <button
                                    type="submit"
                                    disabled={
                                        form.processing ||
                                        legacyType ||
                                        subscriptionRequiredToCreate
                                    }
                                    className="workspace-primary-action"
                                >
                                    <Save aria-hidden className="size-4" />
                                    {subscriptionRequiredToCreate
                                        ? 'Limit reached'
                                        : form.processing
                                          ? 'Saving…'
                                          : mode === 'create'
                                            ? 'Create monitor'
                                            : 'Save changes'}
                                </button>
                            </div>
                        </PageCard>
                    </form>
                    <aside className="min-w-0">
                        <PageCard className="p-5 sm:p-6">
                            <div className="flex items-center justify-between gap-2">
                                <h2 className="text-lg font-semibold tracking-tight">
                                    Monitor preview
                                </h2>
                                <Activity
                                    aria-hidden
                                    className="size-5 text-brand-ink"
                                />
                            </div>
                            <p className="mt-4 text-xl leading-tight font-semibold break-words">
                                {form.data.name.trim() || 'Untitled monitor'}
                            </p>
                            <p className="mt-1 text-sm break-all text-muted-foreground">
                                {form.data.target.trim() || 'No target entered'}
                            </p>
                            <dl className="my-4 space-y-2 border-y border-border py-4 text-sm">
                                {[
                                    ['Type', typeLabel],
                                    ['Region', form.data.region],
                                    [
                                        'Check interval',
                                        formatInterval(
                                            form.data.interval_seconds,
                                        ),
                                    ],
                                    ...(!customizationLocked
                                        ? [
                                              [
                                                  'Email recipients',
                                                  String(selectedContactsCount),
                                              ],
                                          ]
                                        : []),
                                ].map(([label, value]) => (
                                    <div
                                        key={label}
                                        className="flex justify-between gap-3"
                                    >
                                        <dt className="text-muted-foreground">
                                            {label}
                                        </dt>
                                        <dd className="text-right font-semibold">
                                            {value}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                            <p className="text-sm font-semibold">
                                {membership.planLabel} workspace
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                                {membership.currentMonitorCount} of{' '}
                                {membership.monitorLimitLabel} monitors used ·{' '}
                                {membership.minimumIntervalLabel} minimum
                                interval
                            </p>
                            {customizationLocked && (
                                <p className="mt-2 text-xs text-muted-foreground">
                                    {membership.standardProfileLabel}
                                </p>
                            )}
                            {membership.manageUrl && (
                                <Link
                                    href={membership.manageUrl}
                                    className="mt-2 inline-flex text-sm font-semibold text-brand-ink hover:underline"
                                >
                                    Manage membership
                                </Link>
                            )}
                        </PageCard>
                    </aside>
                </div>
            </div>
        </MonitoringLayout>
    );
}

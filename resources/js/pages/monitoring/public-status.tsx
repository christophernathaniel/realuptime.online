import AppLogoIcon from '@/components/app-logo-icon';
import { SeoHead } from '@/components/seo/seo-head';
import { usePageAutoRefresh } from '@/hooks/use-page-auto-refresh';
import { cn } from '@/lib/utils';
import type { PublicStatusPageData } from '@/types/monitoring';

const tones = {
    up: {
        badge: 'bg-positive/15 text-positive border-positive/25',
        dot: 'bg-positive',
    },
    down: {
        badge: 'bg-negative/15 text-negative border-negative/25',
        dot: 'bg-negative',
    },
    warning: {
        badge: 'bg-warning/10 text-warning border-warning/25',
        dot: 'bg-warning',
    },
    maintenance: {
        badge: 'bg-muted-foreground/15 text-muted-foreground border-muted-foreground/25',
        dot: 'bg-muted-foreground',
    },
};

const refreshProps = ['statusPage'];

function HealthBadge({
    tone,
    label,
}: {
    tone: keyof typeof tones;
    label: string;
}) {
    const { badge, dot } = tones[tone];
    return (
        <span
            className={cn(
                'inline-flex w-fit shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold',
                badge,
            )}
        >
            <span aria-hidden className={cn('size-2 rounded-full', dot)} />
            {label}
        </span>
    );
}

type PublicStatusPageProps = {
    statusPage: PublicStatusPageData;
};

export default function PublicStatusPage({
    statusPage,
}: PublicStatusPageProps) {
    usePageAutoRefresh({ only: refreshProps, intervalMs: 60000 });

    return (
        <div className="min-h-screen bg-background text-foreground">
            <SeoHead
                title={`${statusPage.headline} Status Page`}
                description={
                    statusPage.description ||
                    `Live service status, incidents, and maintenance updates for ${statusPage.headline}.`
                }
                keywords={[
                    'status page',
                    'service status',
                    'uptime status',
                    statusPage.headline,
                ]}
                imageAlt={`${statusPage.headline} status preview`}
            />
            <header className="border-b border-border bg-card">
                <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-8">
                    <span className="font-ui text-sm font-semibold tracking-wider text-foreground uppercase">
                        {statusPage.name}
                    </span>
                    <nav
                        aria-label="Status page sections"
                        className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-muted-foreground"
                    >
                        <a href="#services" className="hover:text-brand-ink">
                            Services
                        </a>
                        <a href="#updates" className="hover:text-brand-ink">
                            Updates
                        </a>
                        <a href="#maintenance" className="hover:text-brand-ink">
                            Maintenance
                        </a>
                    </nav>
                </div>
            </header>
            <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-8 sm:py-10">
                <header className="space-y-5 rounded-3xl border border-border bg-card p-6 sm:p-8">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <h1 className="max-w-3xl font-display text-4xl font-semibold tracking-tight break-words text-foreground sm:text-5xl">
                            {statusPage.headline}
                        </h1>
                        <HealthBadge
                            tone={statusPage.overallTone}
                            label={statusPage.overallStatus}
                        />
                    </div>
                    {statusPage.description && (
                        <p className="max-w-3xl text-base leading-relaxed text-muted-foreground">
                            {statusPage.description}
                        </p>
                    )}
                    <p className="border-t border-border pt-4 text-sm text-muted-foreground">
                        {statusPage.updatedLabel}
                    </p>
                </header>

                {statusPage.capabilities.length > 0 ? (
                    <section className="rounded-2xl border border-border bg-card p-4 sm:p-6">
                        <h2 className="text-xl font-semibold tracking-tight text-foreground">
                            Customer-facing capabilities
                        </h2>
                        <div className="mt-5 grid gap-4 md:grid-cols-2">
                            {statusPage.capabilities.map((capability) => (
                                <div
                                    key={capability.id}
                                    className="rounded-xl border border-border bg-background px-4 py-4"
                                >
                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                        <div>
                                            <h3 className="text-lg font-semibold break-words text-foreground">
                                                {capability.name}
                                            </h3>
                                            <div className="mt-1 text-[14px] text-muted-foreground">
                                                {capability.regions}
                                            </div>
                                        </div>
                                        <HealthBadge
                                            tone={capability.tone}
                                            label={capability.status}
                                        />
                                    </div>
                                    <div className="mt-3 text-[15px] text-foreground">
                                        {capability.customerImpact}
                                    </div>
                                    <div className="mt-2 text-[13px] text-muted-foreground">
                                        {capability.summary}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                ) : null}

                <section
                    id="services"
                    className="scroll-mt-4 rounded-2xl border border-border bg-card p-4 sm:p-6"
                >
                    <h2 className="text-xl font-semibold tracking-tight text-foreground">
                        Monitored services
                    </h2>
                    <div className="mt-5 grid gap-4 md:grid-cols-2">
                        {statusPage.monitors.length === 0 && (
                            <p className="text-sm text-muted-foreground">
                                No services are listed on this page.
                            </p>
                        )}
                        {statusPage.monitors.map((monitor) => (
                            <div
                                key={monitor.name}
                                className="rounded-xl border border-border bg-background px-4 py-4"
                            >
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                    <div>
                                        <h3 className="text-lg font-semibold break-words text-foreground">
                                            {monitor.name}
                                        </h3>
                                        <div className="mt-1 text-[14px] text-muted-foreground">
                                            {monitor.type}
                                        </div>
                                    </div>
                                    <HealthBadge
                                        tone={monitor.statusTone}
                                        label={monitor.status}
                                    />
                                </div>
                                <div className="mt-4 grid gap-3 text-[13px] text-muted-foreground sm:grid-cols-3">
                                    <div>
                                        <div>24h uptime</div>
                                        <div className="mt-1 text-[16px] font-semibold text-foreground">
                                            {monitor.uptimeLabel}
                                        </div>
                                    </div>
                                    <div>
                                        <div>Last checked</div>
                                        <div className="mt-1 text-[16px] font-semibold text-foreground">
                                            {monitor.lastCheckedLabel}
                                        </div>
                                    </div>
                                    <div>
                                        <div>Response</div>
                                        <div className="mt-1 text-[16px] font-semibold text-foreground">
                                            {monitor.responseTimeLabel}
                                        </div>
                                    </div>
                                </div>
                                {monitor.statusDetail ? (
                                    <div className="mt-3 text-[13px] text-muted-foreground">
                                        {monitor.statusDetail}
                                    </div>
                                ) : null}
                                {monitor.capabilities.length > 0 ? (
                                    <div className="mt-3 flex flex-wrap gap-2 text-[12px] text-muted-foreground">
                                        {monitor.capabilities.map(
                                            (capability) => (
                                                <span
                                                    key={`${monitor.name}-${capability}`}
                                                    className="rounded-full bg-muted px-3 py-1"
                                                >
                                                    {capability}
                                                </span>
                                            ),
                                        )}
                                    </div>
                                ) : null}
                                {monitor.activeMaintenance ? (
                                    <div className="mt-4 rounded-lg bg-muted-foreground/12 px-4 py-3 text-[13px] text-muted-foreground">
                                        This monitor currently has an active
                                        maintenance window.
                                    </div>
                                ) : null}
                            </div>
                        ))}
                    </div>
                </section>

                <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
                    <section
                        id="updates"
                        className="scroll-mt-4 rounded-2xl border border-border bg-card p-4 sm:p-6"
                    >
                        <h2 className="text-xl font-semibold tracking-tight text-foreground">
                            Status updates
                        </h2>
                        <div className="mt-5 space-y-4">
                            {statusPage.incidents.length === 0 ? (
                                <div className="rounded-xl border border-border bg-background px-4 py-4 text-[15px] text-muted-foreground">
                                    No public incident posts have been
                                    published.
                                </div>
                            ) : (
                                statusPage.incidents.map((incident) => (
                                    <div
                                        key={`${incident.title}-${incident.startedAt}`}
                                        className="rounded-xl border border-border bg-background px-4 py-4"
                                    >
                                        <div className="flex flex-col gap-3 text-[15px] text-foreground sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                                            <span>{incident.title}</span>
                                            <span
                                                className={
                                                    incident.status ===
                                                    'Resolved'
                                                        ? 'text-positive'
                                                        : 'text-brand-ink'
                                                }
                                            >
                                                {incident.status}
                                            </span>
                                        </div>
                                        <div className="mt-2 flex flex-wrap gap-2 text-[12px] text-muted-foreground">
                                            <span className="rounded-full bg-muted px-3 py-1">
                                                {incident.impact}
                                            </span>
                                            {incident.monitors.map(
                                                (monitor) => (
                                                    <span
                                                        key={monitor}
                                                        className="rounded-full bg-muted px-3 py-1"
                                                    >
                                                        {monitor}
                                                    </span>
                                                ),
                                            )}
                                            {incident.capabilities.map(
                                                (capability) => (
                                                    <span
                                                        key={`${incident.title}-${capability}`}
                                                        className="rounded-full bg-muted px-3 py-1 text-brand-ink"
                                                    >
                                                        {capability}
                                                    </span>
                                                ),
                                            )}
                                        </div>
                                        {incident.message ? (
                                            <div className="mt-3 text-[15px] text-foreground">
                                                {incident.message}
                                            </div>
                                        ) : null}
                                        <div className="mt-2 text-[13px] text-muted-foreground">
                                            {incident.startedAt} to{' '}
                                            {incident.endedAt}
                                        </div>
                                        <div className="mt-4 space-y-3">
                                            {incident.updates.map(
                                                (update, index) => (
                                                    <div
                                                        key={`${update.createdAt}-${index}`}
                                                        className="rounded-lg bg-muted px-4 py-4"
                                                    >
                                                        <div className="flex flex-col gap-2 text-[14px] text-foreground sm:flex-row sm:items-center sm:justify-between">
                                                            <span>
                                                                {update.status}
                                                            </span>
                                                            <span className="text-muted-foreground">
                                                                {
                                                                    update.createdAt
                                                                }
                                                            </span>
                                                        </div>
                                                        <div className="mt-2 text-[14px] text-foreground">
                                                            {update.message}
                                                        </div>
                                                    </div>
                                                ),
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </section>

                    <aside className="space-y-6">
                        <div className="rounded-2xl border border-border bg-card p-4 sm:p-6">
                            <h2 className="text-xl font-semibold tracking-tight text-foreground">
                                Recent updates
                            </h2>
                            <div className="mt-5 space-y-4">
                                {statusPage.recentUpdates.length === 0 ? (
                                    <div className="rounded-xl border border-border bg-background px-4 py-4 text-[15px] text-muted-foreground">
                                        No operator updates yet.
                                    </div>
                                ) : (
                                    statusPage.recentUpdates.map(
                                        (update, index) => (
                                            <div
                                                key={`${update.incidentTitle}-${index}`}
                                                className="rounded-xl border border-border bg-background px-4 py-4"
                                            >
                                                <div className="flex flex-col gap-2 text-[15px] text-foreground sm:flex-row sm:items-center sm:justify-between">
                                                    <span>
                                                        {update.incidentTitle}
                                                    </span>
                                                    <span className="text-muted-foreground">
                                                        {update.createdAt}
                                                    </span>
                                                </div>
                                                <div className="mt-2 text-[13px] text-muted-foreground">
                                                    {update.status} •{' '}
                                                    {update.impact}
                                                </div>
                                                <div className="mt-2 text-[14px] text-foreground">
                                                    {update.message}
                                                </div>
                                            </div>
                                        ),
                                    )
                                )}
                            </div>
                        </div>

                        <div className="rounded-2xl border border-border bg-card p-4 sm:p-6">
                            <h2 className="text-xl font-semibold tracking-tight text-foreground">
                                Recent monitor incidents
                            </h2>
                            <div className="mt-5 space-y-4">
                                {statusPage.monitorIncidents.length === 0 ? (
                                    <div className="rounded-xl border border-border bg-background px-4 py-4 text-[15px] text-muted-foreground">
                                        No monitor-detected incidents reported.
                                    </div>
                                ) : (
                                    statusPage.monitorIncidents.map(
                                        (incident) => (
                                            <div
                                                key={`${incident.monitor}-${incident.startedAt}`}
                                                className="rounded-xl border border-border bg-background px-4 py-4"
                                            >
                                                <div className="flex flex-col gap-2 text-[15px] text-foreground sm:flex-row sm:items-center sm:justify-between">
                                                    <span>
                                                        {incident.monitor}
                                                    </span>
                                                    <span
                                                        className={
                                                            incident.status ===
                                                            'Resolved'
                                                                ? 'text-positive'
                                                                : 'text-brand-ink'
                                                        }
                                                    >
                                                        {incident.status}
                                                    </span>
                                                </div>
                                                <div className="mt-2 text-[15px] text-foreground">
                                                    {incident.reason}
                                                </div>
                                                {incident.capabilities.length >
                                                0 ? (
                                                    <div className="mt-3 flex flex-wrap gap-2 text-[12px] text-muted-foreground">
                                                        {incident.capabilities.map(
                                                            (capability) => (
                                                                <span
                                                                    key={`${incident.monitor}-${capability}`}
                                                                    className="rounded-full bg-muted px-3 py-1"
                                                                >
                                                                    {capability}
                                                                </span>
                                                            ),
                                                        )}
                                                    </div>
                                                ) : null}
                                                <div className="mt-2 text-[13px] text-muted-foreground">
                                                    {incident.startedAt} to{' '}
                                                    {incident.endedAt}
                                                </div>
                                            </div>
                                        ),
                                    )
                                )}
                            </div>
                        </div>

                        <div
                            id="maintenance"
                            className="scroll-mt-4 rounded-2xl border border-border bg-card p-4 sm:p-6"
                        >
                            <h2 className="text-xl font-semibold tracking-tight text-foreground">
                                Maintenance
                            </h2>
                            <div className="mt-5 space-y-4">
                                {statusPage.maintenance.length === 0 ? (
                                    <div className="rounded-xl border border-border bg-background px-4 py-4 text-[15px] text-muted-foreground">
                                        No scheduled maintenance windows.
                                    </div>
                                ) : (
                                    statusPage.maintenance.map((window) => (
                                        <div
                                            key={window.id}
                                            className="rounded-xl border border-border bg-background px-4 py-4"
                                        >
                                            <div className="flex items-center justify-between gap-3 text-[15px] text-foreground">
                                                <span>{window.title}</span>
                                                <span className="text-brand-ink">
                                                    {window.status}
                                                </span>
                                            </div>
                                            {window.message ? (
                                                <div className="mt-2 text-[14px] text-foreground">
                                                    {window.message}
                                                </div>
                                            ) : null}
                                            <div className="mt-2 text-[13px] text-muted-foreground">
                                                {window.startsAt} to{' '}
                                                {window.endsAt}
                                            </div>
                                            <div className="mt-1 text-[13px] break-words text-muted-foreground">
                                                {window.monitorNames.join(', ')}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </aside>
                </div>
            </main>
            <footer className="mx-auto flex max-w-6xl items-center justify-end px-4 pb-8 sm:px-8">
                <a
                    href="/"
                    className="inline-flex items-center gap-2 rounded-lg text-sm text-muted-foreground hover:text-foreground"
                >
                    <AppLogoIcon aria-hidden className="size-5" />
                    Powered by RealUptime
                </a>
            </footer>
        </div>
    );
}

import { Head, router } from '@inertiajs/react';
import { Check, CreditCard, Gauge, ShieldCheck, XCircle } from 'lucide-react';
import { PageCard } from '@/components/monitoring/page-card';
import MonitoringLayout from '@/layouts/monitoring-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { cn } from '@/lib/utils';

type MembershipPageProps = {
    membership: {
        currentPlan: {
            value: string;
            label: string;
            priceLabel: string;
            monitorLimit: number;
            monitorLimitLabel: string;
            minimumIntervalLabel: string;
            source: string;
            sourceLabel: string;
            advancedFeaturesUnlocked: boolean;
            isAdmin: boolean;
        };
        plans: Array<{
            value: string;
            label: string;
            priceLabel: string;
            monitorLimit: number;
            minimumIntervalLabel: string;
            advancedFeaturesUnlocked: boolean;
            stripeEnabled: boolean;
            isCurrent: boolean;
        }>;
        stripeReady: boolean;
        stripeMissing: string[];
        canCheckout: boolean;
        canManageBilling: boolean;
        subscriptionActive: boolean;
        subscriptionStatus: string | null;
        subscriptionOnGracePeriod: boolean;
        subscriptionEndsAt: string | null;
        adminOverride: string | null;
        supportExtension?: {
            plan: string;
            planLabel: string;
            expiresAt: string | null;
        } | null;
        checkoutSuccess: boolean;
        checkoutCancelled: boolean;
    };
};

export default function MembershipPage({ membership }: MembershipPageProps) {
    return (
        <MonitoringLayout>
            <Head title="Membership" />

            <SettingsLayout
                title="Membership"
                description="Review your personal workspace plan, limits and billing."
            >
                {membership.checkoutSuccess || membership.checkoutCancelled ? (
                    <p
                        role="status"
                        className={cn(
                            'rounded-xl border px-4 py-3 text-sm',
                            membership.checkoutSuccess
                                ? 'border-positive/25 bg-positive/10 text-positive'
                                : 'border-border bg-muted text-foreground',
                        )}
                    >
                        {membership.checkoutSuccess
                            ? 'Checkout completed. Your plan will update when Stripe confirms the subscription.'
                            : 'Checkout cancelled.'}
                    </p>
                ) : null}
                <PageCard className="overflow-hidden p-0">
                    <div className="flex flex-col gap-5 border-b border-border p-5 sm:p-6 lg:flex-row lg:items-start lg:justify-between">
                        <div>
                            <div className="text-sm text-muted-foreground">
                                Current plan
                            </div>
                            <h2 className="mt-1 font-display text-3xl tracking-wide text-foreground uppercase">
                                {membership.currentPlan.label}
                            </h2>
                            <div className="mt-1 text-sm text-muted-foreground">
                                {membership.currentPlan.source === 'stripe' && (
                                    <>{membership.currentPlan.priceLabel} · </>
                                )}
                                {membership.currentPlan.sourceLabel}
                            </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            {membership.currentPlan.isAdmin ? (
                                <span className="inline-flex items-center gap-2 rounded-md border border-primary px-3 py-2 text-xs text-brand-ink">
                                    <ShieldCheck className="size-4" />
                                    Main admin
                                </span>
                            ) : null}
                            {membership.canManageBilling ? (
                                <button
                                    type="button"
                                    onClick={() =>
                                        router.post(
                                            '/settings/membership/portal',
                                        )
                                    }
                                    className="workspace-primary-action"
                                >
                                    <CreditCard className="size-4" />
                                    Manage billing
                                </button>
                            ) : null}
                        </div>
                    </div>

                    <div className="grid divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                        <div className="p-5">
                            <div className="text-xs text-muted-foreground uppercase">
                                Monitor limit
                            </div>
                            <div className="mt-2 text-xl font-semibold text-foreground">
                                {membership.currentPlan.monitorLimitLabel}
                            </div>
                        </div>
                        <div className="p-5">
                            <div className="text-xs text-muted-foreground uppercase">
                                Fastest check
                            </div>
                            <div className="mt-2 text-xl font-semibold text-foreground">
                                {membership.currentPlan.minimumIntervalLabel}
                            </div>
                        </div>
                        <div className="p-5">
                            <div className="text-xs text-muted-foreground uppercase">
                                Subscription
                            </div>
                            <div className="mt-2 text-xl font-semibold text-foreground">
                                {membership.subscriptionOnGracePeriod
                                    ? 'Cancelling'
                                    : (membership.subscriptionStatus ??
                                      'No Stripe plan')}
                            </div>
                            {membership.subscriptionEndsAt ? (
                                <div className="mt-1 text-xs text-muted-foreground">
                                    Subscription ends{' '}
                                    {membership.subscriptionEndsAt}
                                </div>
                            ) : null}
                        </div>
                    </div>
                </PageCard>

                {membership.supportExtension?.expiresAt && (
                    <p className="text-sm text-muted-foreground">
                        {membership.supportExtension.planLabel} courtesy access
                        ends {membership.supportExtension.expiresAt}.
                    </p>
                )}

                {!membership.stripeReady && membership.currentPlan.isAdmin ? (
                    <div className="flex items-start gap-3 rounded-md border border-negative/25 bg-negative/10 px-4 py-3 text-sm text-negative">
                        <XCircle className="mt-0.5 size-4 shrink-0" />
                        Stripe setup is incomplete:{' '}
                        {membership.stripeMissing.join(', ')}.
                    </div>
                ) : null}

                <PageCard className="@container overflow-hidden p-0">
                    <div className="border-b border-border px-5 py-4 sm:px-6">
                        <h2 className="font-ui text-lg font-semibold text-foreground">
                            Plan comparison
                        </h2>
                    </div>
                    <div className="hidden grid-cols-[1fr_.65fr_.7fr_1.25fr_9rem] gap-4 border-b border-border px-6 py-3 text-xs text-muted-foreground uppercase @3xl:grid">
                        <span>Plan</span>
                        <span>Monitors</span>
                        <span>Interval</span>
                        <span>Workspace</span>
                        <span />
                    </div>
                    <div className="divide-y divide-border">
                        {membership.plans.map((plan) => (
                            <div
                                key={plan.value}
                                className={cn(
                                    'grid gap-4 px-5 py-5 sm:px-6 @3xl:grid-cols-[1fr_.65fr_.7fr_1.25fr_9rem] @3xl:items-center',
                                    plan.isCurrent && 'bg-muted',
                                )}
                            >
                                <div>
                                    <div className="flex items-center gap-2 font-medium text-foreground">
                                        {plan.label}
                                        {plan.isCurrent ? (
                                            <span className="rounded-md bg-primary/20 px-2 py-0.5 text-[11px] text-brand-ink">
                                                Current
                                            </span>
                                        ) : null}
                                    </div>
                                    <div className="mt-1 text-sm text-muted-foreground">
                                        {plan.priceLabel}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-foreground">
                                    <Gauge className="size-4 text-brand-ink" />
                                    {plan.monitorLimit}{' '}
                                    <span className="@3xl:hidden">
                                        monitors
                                    </span>
                                </div>
                                <div className="text-sm text-foreground">
                                    <span className="@3xl:hidden">
                                        Fastest check ·{' '}
                                    </span>
                                    {plan.minimumIntervalLabel}
                                </div>
                                <div className="flex items-start gap-2 text-sm text-muted-foreground">
                                    <Check className="mt-0.5 size-4 shrink-0 text-positive" />
                                    {plan.advancedFeaturesUnlocked
                                        ? 'Status pages, incidents, maintenance, team, integrations, and custom checks'
                                        : 'Core uptime monitoring with the standard check profile'}
                                </div>
                                <div>
                                    {plan.value === 'free' || plan.isCurrent ? (
                                        <span className="text-sm text-muted-foreground">
                                            {plan.isCurrent
                                                ? 'Active plan'
                                                : 'Included'}
                                        </span>
                                    ) : membership.canCheckout ? (
                                        <button
                                            type="button"
                                            disabled={!plan.stripeEnabled}
                                            onClick={() =>
                                                router.post(
                                                    `/settings/membership/checkout/${plan.value}`,
                                                )
                                            }
                                            className="workspace-primary-action w-full"
                                        >
                                            {plan.stripeEnabled
                                                ? `Choose ${plan.label}`
                                                : 'Unavailable'}
                                        </button>
                                    ) : membership.canManageBilling ? (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                router.post(
                                                    '/settings/membership/portal',
                                                )
                                            }
                                            className="inline-flex h-10 w-full items-center justify-center rounded-md border border-border px-3 text-sm text-foreground"
                                        >
                                            Manage in Stripe
                                        </button>
                                    ) : (
                                        <span className="text-sm text-muted-foreground">
                                            {membership.adminOverride
                                                ? 'Managed by admin'
                                                : 'Not available'}
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </PageCard>
            </SettingsLayout>
        </MonitoringLayout>
    );
}

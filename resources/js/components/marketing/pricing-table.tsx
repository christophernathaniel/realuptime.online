import { Check, Clock3, Layers3 } from 'lucide-react';
import { AccountLink } from '@/components/marketing/account-link';
import type { MarketingPlan } from '@/lib/marketing-content';
import { cn } from '@/lib/utils';

export function PricingTable({ plans }: { plans: MarketingPlan[] }) {
    const price = new Intl.NumberFormat('en-GB', {
        style: 'currency',
        currency: 'GBP',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    });

    return (
        <div className="grid gap-4 md:grid-cols-3">
            {plans.map((plan) => (
                <article
                    key={plan.key}
                    className={cn(
                        'flex flex-col rounded-lg border p-5 lg:p-7',
                        plan.key === 'premium'
                            ? 'border-[#5497a4] bg-[#eef9fa]'
                            : 'border-[#dce4e9] bg-white',
                    )}
                >
                    <h3 className="text-xl font-semibold">{plan.label}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-slate-600">
                        {
                            {
                                free: 'Basic uptime checks for your first services.',
                                premium:
                                    'Alerts and status updates for a shared workspace.',
                                ultra: 'More capacity for a larger service portfolio.',
                            }[plan.key]
                        }
                    </p>
                    <div className="mt-6">
                        <span className="text-4xl font-semibold tracking-tight">
                            {price.format(plan.monthlyPricePence / 100)}
                        </span>
                        <span className="ml-1.5 text-sm text-slate-600">
                            / month
                        </span>
                    </div>
                    <ul className="mt-6 space-y-3 border-t border-[#cfdddf] pt-5 text-sm">
                        <li className="flex items-center gap-2">
                            <Layers3
                                aria-hidden="true"
                                className="size-4 text-[#106678]"
                            />
                            {plan.monitorLimit} monitors
                        </li>
                        <li className="flex items-center gap-2">
                            <Clock3
                                aria-hidden="true"
                                className="size-4 text-[#106678]"
                            />
                            Checks every{' '}
                            {plan.intervalSeconds % 60 === 0
                                ? plan.intervalSeconds === 60
                                    ? 'minute'
                                    : plan.intervalSeconds / 60 + ' minutes'
                                : plan.intervalSeconds + ' seconds'}
                        </li>
                        {(plan.advancedFeatures
                            ? [
                                  'Custom check settings',
                                  'Team access and status pages',
                                  'Scheduled maintenance',
                              ]
                            : [
                                  'HTTP, TCP and ping checks',
                                  'Email alerts',
                                  'Response times and incident history',
                              ]
                        ).map((feature) => (
                            <li
                                key={feature}
                                className="flex items-start gap-2"
                            >
                                <Check
                                    className="mt-0.5 size-4 shrink-0 text-[#106678]"
                                    aria-hidden="true"
                                />
                                {feature}
                            </li>
                        ))}
                        {plan.downtimeWebhooks && (
                            <li className="flex items-center gap-2">
                                <Check
                                    className="size-4 text-[#106678]"
                                    aria-hidden="true"
                                />
                                Downtime webhooks
                            </li>
                        )}
                    </ul>
                    <div className="mt-auto pt-7">
                        <AccountLink
                            label={
                                plan.key === 'free'
                                    ? 'Start free'
                                    : 'Get started'
                            }
                            membership
                            className={cn(
                                'w-full',
                                plan.key === 'premium'
                                    ? 'marketing-button-primary'
                                    : 'marketing-button-outline',
                            )}
                        />
                    </div>
                </article>
            ))}
        </div>
    );
}

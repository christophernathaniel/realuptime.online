import { Link } from '@inertiajs/react';
import { ArrowRight, BellRing, Globe2, Radio } from 'lucide-react';
import { AccountLink } from '@/components/marketing/account-link';
import { FaqAccordion } from '@/components/marketing/faq-accordion';
import { FeatureGrid } from '@/components/marketing/feature-grid';
import { MonitorPreview } from '@/components/marketing/monitor-preview';
import { PricingTable } from '@/components/marketing/pricing-table';
import MarketingLayout from '@/layouts/marketing-layout';
import { marketingFaqs, marketingFeatures } from '@/lib/marketing-content';
import type { MarketingPlan } from '@/lib/marketing-content';

const workflows = [
    {
        title: 'Check availability',
        description: 'Probe websites, TCP ports and network hosts.',
        Icon: Radio,
        href: '/features/website-monitoring',
    },
    {
        title: 'Respond to incidents',
        description: 'Trace failures, alert your team and record recovery.',
        Icon: BellRing,
        href: '/features/incidents-management',
    },
    {
        title: 'Share service status',
        description: 'Keep customers informed during an outage.',
        Icon: Globe2,
        href: '/features/public-status-pages',
    },
];

export default function MarketingHome({ plans }: { plans: MarketingPlan[] }) {
    return (
        <MarketingLayout
            title="Website Monitoring, Incident Alerts & Status Pages"
            description="Monitor websites, TCP ports and network hosts. Track incidents, notify your team and publish service updates from one workspace."
            seo={{
                keywords: [
                    'website monitoring',
                    'uptime monitoring',
                    'status pages',
                    'incident alerting',
                    'ping monitoring',
                    'port monitoring',
                ],
            }}
        >
            <section className="marketing-grid-hero text-white">
                <div className="marketing-container grid items-center gap-10 py-14 sm:py-18 lg:grid-cols-[1fr_0.92fr] lg:gap-16 lg:py-20">
                    <div>
                        <p className="mb-5 flex items-center gap-2 text-sm font-semibold text-[#83e6ff]">
                            <span
                                className="h-px w-7 bg-[#83e6ff]"
                                aria-hidden="true"
                            />{' '}
                            Uptime monitoring
                        </p>
                        <h1 className="max-w-xl text-[clamp(2.65rem,5.2vw,4.6rem)] leading-[1.04] font-semibold tracking-[-0.045em] text-balance">
                            Know when your services go down.
                        </h1>
                        <p className="mt-6 max-w-[34rem] text-base leading-relaxed text-slate-300 sm:text-lg">
                            Monitor your websites and infrastructure, see what
                            failed, and keep your team and customers updated
                            through recovery.
                        </p>
                        <div className="mt-8 flex flex-wrap gap-3">
                            <AccountLink
                                className="marketing-button-cyan"
                                label="Start monitoring for free"
                            />
                            <Link
                                href="/features"
                                className="marketing-button marketing-button-ghost"
                            >
                                Explore features
                            </Link>
                        </div>
                    </div>
                    <MonitorPreview />
                </div>
            </section>
            <nav
                aria-label="Monitoring workflows"
                className="border-b border-[#d4e7ea] bg-[#eaf9fb]"
            >
                <div className="marketing-container grid sm:grid-cols-3">
                    {workflows.map(({ title, description, Icon, href }) => (
                        <Link
                            key={title}
                            href={href}
                            className="group flex items-start gap-3 border-b border-[#d4e7ea] py-5 last:border-0 sm:border-r sm:border-b-0 sm:px-5 sm:py-7 sm:first:pl-0"
                        >
                            <Icon
                                className="mt-0.5 size-5 shrink-0 text-[#106678]"
                                aria-hidden="true"
                            />
                            <span>
                                <span className="text-sm font-semibold group-hover:underline">
                                    {title}
                                </span>
                                <span className="mt-1 block text-sm leading-6 text-slate-600">
                                    {description}
                                </span>
                            </span>
                        </Link>
                    ))}
                </div>
            </nav>
            <section className="marketing-container marketing-section">
                <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                    <h2 className="marketing-heading max-w-xl">
                        What you can monitor
                    </h2>
                    <Link
                        href="/features"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-[#106678] hover:underline"
                    >
                        All features{' '}
                        <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                </div>
                <FeatureGrid features={marketingFeatures} />
            </section>
            <section className="border-y border-[#dce4e9] bg-[#f5f8f9]">
                <div className="marketing-container marketing-section">
                    <h2 className="marketing-heading">Monitoring plans</h2>
                    <p className="marketing-subtitle mt-3 mb-8">
                        Start with free checks or add more monitors, team access
                        and public status pages.
                    </p>
                    <PricingTable plans={plans} />
                </div>
            </section>
            <div className="marketing-container marketing-section">
                <FaqAccordion items={marketingFaqs} />
            </div>
        </MarketingLayout>
    );
}

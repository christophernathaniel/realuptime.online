import { Link } from '@inertiajs/react';
import { Activity, ArrowRight, BellRing, Globe2 } from 'lucide-react';
import { MarketingIntro } from '@/components/marketing/marketing-intro';
import MarketingLayout from '@/layouts/marketing-layout';

const workflows = [
    {
        Icon: Activity,
        title: 'Detect a failure',
        description:
            'Monitor websites, HTTP endpoints, TCP ports and ping targets. Check timing and response history when something changes.',
    },
    {
        Icon: BellRing,
        title: 'Coordinate the response',
        description:
            'Send alerts, track retries, record operator notes and keep the cause and recovery attached to the incident.',
    },
    {
        Icon: Globe2,
        title: 'Keep customers informed',
        description:
            'Publish service health, incident updates and planned maintenance through a public status page.',
    },
];

export default function AboutPage() {
    return (
        <MarketingLayout
            title="About RealUptime"
            description="Learn how RealUptime connects service checks, incident response and public updates."
            seo={{
                breadcrumbs: [{ name: 'About', path: '/about' }],
                keywords: ['about realuptime', 'monitoring platform'],
            }}
        >
            <MarketingIntro
                section="Company"
                title="About RealUptime"
                description="RealUptime brings the evidence operators need during an outage into one workspace. From the first failed check to the recovery update, your team can follow what happened to each service."
            />
            <section className="marketing-container marketing-section">
                <h2 className="marketing-heading">
                    From detection to recovery
                </h2>
                <div className="mt-8 grid gap-7 sm:grid-cols-3">
                    {workflows.map(({ Icon, title, description }) => (
                        <div
                            key={title}
                            className="border-t border-[#cad9de] pt-5"
                        >
                            <Icon
                                className="size-6 text-[#106678]"
                                aria-hidden="true"
                            />
                            <h3 className="mt-5 text-lg font-semibold">
                                {title}
                            </h3>
                            <p className="mt-2 text-sm leading-7 text-slate-600">
                                {description}
                            </p>
                        </div>
                    ))}
                </div>
                <div className="mt-9 flex flex-wrap gap-3">
                    <Link
                        href="/features"
                        className="marketing-button marketing-button-primary"
                    >
                        Explore features{' '}
                        <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                    <Link
                        href="/pricing"
                        className="marketing-button marketing-button-outline"
                    >
                        Compare plans
                    </Link>
                </div>
            </section>
        </MarketingLayout>
    );
}

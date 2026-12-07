import { Link } from '@inertiajs/react';
import { ArrowRight, BriefcaseBusiness } from 'lucide-react';
import { MarketingIntro } from '@/components/marketing/marketing-intro';
import MarketingLayout from '@/layouts/marketing-layout';

export default function CareersPage() {
    return (
        <MarketingLayout
            title="Careers at RealUptime"
            description="View current job openings at RealUptime."
            seo={{
                breadcrumbs: [{ name: 'Careers', path: '/careers' }],
                keywords: ['realuptime careers', 'monitoring software jobs'],
            }}
        >
            <MarketingIntro
                section="Company"
                title="Careers at RealUptime"
                description="We build monitoring tools for the people who keep websites and services running."
            />
            <section className="marketing-container marketing-section">
                <h2 className="marketing-heading">Open roles</h2>
                <div className="mt-7 flex max-w-3xl items-start gap-4 rounded-lg border border-[#dce4e9] bg-[#f7fafb] p-6 sm:p-8">
                    <BriefcaseBusiness
                        className="mt-0.5 size-6 shrink-0 text-[#106678]"
                        aria-hidden="true"
                    />
                    <div>
                        <h3 className="text-lg font-semibold">
                            No current vacancies
                        </h3>
                        <p className="mt-2 text-sm leading-7 text-slate-600">
                            Future opportunities in product, engineering,
                            operations and customer experience will appear here.
                        </p>
                        <Link
                            href="/about"
                            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#106678] hover:underline"
                        >
                            About RealUptime{' '}
                            <ArrowRight className="size-4" aria-hidden="true" />
                        </Link>
                    </div>
                </div>
            </section>
        </MarketingLayout>
    );
}

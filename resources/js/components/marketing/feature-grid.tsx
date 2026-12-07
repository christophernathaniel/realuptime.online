import { Link } from '@inertiajs/react';
import { ArrowUpRight } from 'lucide-react';
import { FeatureIcon } from '@/components/marketing/feature-icon';
import type { MarketingFeatureSummary } from '@/lib/marketing-content';

export function FeatureGrid({
    features,
}: {
    features: MarketingFeatureSummary[];
}) {
    return (
        <div className="grid gap-px overflow-hidden rounded-lg border border-[#dce4e9] bg-[#dce4e9] sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
                <Link
                    key={feature.slug}
                    href={'/features/' + feature.slug}
                    className="group flex flex-col items-start bg-white p-6 hover:bg-[#f3fafb] focus-visible:z-10 focus-visible:outline-offset-[-3px] sm:p-7"
                >
                    <div className="flex w-full items-start justify-between">
                        <span className="grid size-10 place-items-center rounded-lg bg-[#e8f5f6] text-[#116777]">
                            <FeatureIcon
                                icon={feature.icon}
                                className="size-5"
                            />
                        </span>
                        <ArrowUpRight
                            className="size-4 text-slate-500 group-hover:text-[#106678]"
                            aria-hidden="true"
                        />
                    </div>
                    <h3 className="mt-6 text-lg font-semibold">
                        {feature.shortLabel}
                    </h3>
                    <p className="mt-2 max-w-sm text-sm leading-6 text-slate-600">
                        {feature.menuDescription}
                    </p>
                </Link>
            ))}
        </div>
    );
}

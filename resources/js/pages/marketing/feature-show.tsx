import { Link } from '@inertiajs/react';
import { ArrowLeft, Check } from 'lucide-react';
import { AccountLink } from '@/components/marketing/account-link';
import { FaqAccordion } from '@/components/marketing/faq-accordion';
import { MarketingIntro } from '@/components/marketing/marketing-intro';
import MarketingLayout from '@/layouts/marketing-layout';
import type { FeatureSlug } from '@/lib/marketing-content';
import { marketingFeatureMap } from '@/lib/marketing-feature-details';

export default function FeatureShowPage({ slug }: { slug: FeatureSlug }) {
    const feature = marketingFeatureMap[slug];
    const faqSchema = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: feature.faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
    };

    return (
        <MarketingLayout
            title={feature.label}
            description={feature.summary}
            seo={{
                breadcrumbs: [
                    { name: 'Features', path: '/features' },
                    { name: feature.label, path: '/features/' + feature.slug },
                ],
                keywords: [feature.label, ...feature.useCases].map((value) =>
                    value.toLowerCase(),
                ),
                structuredData: faqSchema,
            }}
        >
            <MarketingIntro
                section={feature.shortLabel}
                title={feature.title}
                description={feature.summary}
            >
                <div className="mt-6 flex flex-wrap gap-3">
                    <AccountLink className="marketing-button-primary" />
                    <Link
                        href="/pricing"
                        className="marketing-button marketing-button-outline"
                    >
                        Compare plans
                    </Link>
                </div>
            </MarketingIntro>
            <section className="marketing-container marketing-section grid gap-10 lg:grid-cols-2 lg:gap-20">
                <div>
                    <Link
                        href="/features"
                        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#106678] hover:underline"
                    >
                        <ArrowLeft className="size-4" aria-hidden="true" /> All
                        features
                    </Link>
                    <h2 className="marketing-heading">How it works</h2>
                    <p className="marketing-subtitle mt-4">{feature.intro}</p>
                    <ul className="mt-6 space-y-3">
                        {feature.bullets.map((text) => (
                            <li
                                key={text}
                                className="flex items-start gap-2.5 text-sm leading-6"
                            >
                                <Check
                                    className="mt-1 size-4 shrink-0 text-[#167653]"
                                    aria-hidden="true"
                                />
                                {text}
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="divide-y divide-[#dce4e9] border-y border-[#dce4e9]">
                    {feature.benefitCards.map(({ title, description }) => (
                        <div key={title} className="py-5">
                            <h3 className="text-lg font-semibold">{title}</h3>
                            <p className="mt-2 text-sm leading-7 text-slate-600">
                                {description}
                            </p>
                        </div>
                    ))}
                </div>
            </section>
            <section className="border-y border-[#dce4e9] bg-[#f5f8f9]">
                <div className="marketing-container grid items-start gap-6 py-10 lg:grid-cols-[1fr_2fr]">
                    <h2 className="text-2xl font-semibold">Common use cases</h2>
                    <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
                        {feature.useCases.map((item) => (
                            <li
                                key={item}
                                className="border-l-2 border-[#64bbc6] pl-3 text-sm leading-6"
                            >
                                {item}
                            </li>
                        ))}
                    </ul>
                </div>
            </section>
            <div className="marketing-container marketing-section">
                <FaqAccordion items={feature.faqs} />
            </div>
        </MarketingLayout>
    );
}

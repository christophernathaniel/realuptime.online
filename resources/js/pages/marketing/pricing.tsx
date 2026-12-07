import { FaqAccordion } from '@/components/marketing/faq-accordion';
import { MarketingIntro } from '@/components/marketing/marketing-intro';
import { PricingTable } from '@/components/marketing/pricing-table';
import MarketingLayout from '@/layouts/marketing-layout';
import { marketingFaqs } from '@/lib/marketing-content';
import type { MarketingPlan } from '@/lib/marketing-content';

export default function PricingPage({ plans }: { plans: MarketingPlan[] }) {
    return (
        <MarketingLayout
            title="Pricing & Plans"
            description="Compare Free, Premium, and Ultra plans for RealUptime."
            seo={{
                breadcrumbs: [{ name: 'Pricing', path: '/pricing' }],
                keywords: [
                    'uptime monitoring pricing',
                    'status page pricing',
                    'website monitoring plans',
                ],
            }}
        >
            <MarketingIntro
                section="Pricing"
                title="Plans for your monitoring workspace"
                description="Compare monitor limits, check intervals and the tools included in each plan. Paid subscriptions are billed monthly and managed in your account."
            />
            <section
                className="marketing-container marketing-section"
                aria-label="Compare plans"
            >
                <PricingTable plans={plans} />
            </section>
            <div
                id="faqs"
                className="scroll-mt-16 border-t border-[#dce4e9] bg-[#f5f8f9]"
            >
                <div className="marketing-container marketing-section">
                    <FaqAccordion items={marketingFaqs} />
                </div>
            </div>
        </MarketingLayout>
    );
}

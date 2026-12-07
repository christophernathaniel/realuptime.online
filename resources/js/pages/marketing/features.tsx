import { FeatureGrid } from '@/components/marketing/feature-grid';
import { MarketingIntro } from '@/components/marketing/marketing-intro';
import MarketingLayout from '@/layouts/marketing-layout';
import { marketingFeatures } from '@/lib/marketing-content';

export default function FeaturesPage() {
    return (
        <MarketingLayout
            title="Monitoring Features"
            description="Explore RealUptime monitoring, alerting, incidents, and public status page features."
            seo={{
                breadcrumbs: [{ name: 'Features', path: '/features' }],
                keywords: [
                    'monitoring software features',
                    'incident management software',
                    'public status page software',
                ],
            }}
        >
            <MarketingIntro
                section="Platform"
                title="Monitoring features"
                description="Choose the right checks for your services, follow each incident through recovery and publish updates for your customers."
            />
            <section
                className="marketing-container marketing-section"
                aria-label="Monitoring features"
            >
                <FeatureGrid features={marketingFeatures} />
            </section>
        </MarketingLayout>
    );
}

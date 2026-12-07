import { Link, usePage } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { MarketingIntro } from '@/components/marketing/marketing-intro';
import MarketingLayout from '@/layouts/marketing-layout';
import type { Auth } from '@/types/auth';

export default function NotFoundPage() {
    const { auth } = usePage<{ auth: Auth }>().props;
    return (
        <MarketingLayout
            title="Page not found"
            description="The page you requested could not be found."
            seo={{ noIndex: true }}
        >
            <MarketingIntro
                section="Error 404"
                title="Page not found"
                description="Check the address and try again. If you followed a public status link, the page may no longer be published."
            >
                <div className="mt-7 flex flex-wrap gap-3">
                    <Link
                        href={auth.user ? '/dashboard' : '/'}
                        className="marketing-button marketing-button-primary"
                    >
                        <ArrowLeft className="size-4" aria-hidden="true" />
                        {auth.user ? 'Back to dashboard' : 'Back to homepage'}
                    </Link>
                    <Link
                        href="/features"
                        className="marketing-button marketing-button-outline"
                    >
                        Explore features
                    </Link>
                </div>
            </MarketingIntro>
        </MarketingLayout>
    );
}

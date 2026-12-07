import { Link } from '@inertiajs/react';
import { useSyncExternalStore, useState } from 'react';
import type { PropsWithChildren } from 'react';
import {
    featureLinks,
    SiteNavigation,
    Wordmark,
} from '@/components/marketing/site-navigation';
import { SeoHead } from '@/components/seo/seo-head';
import type {
    SeoBreadcrumb,
    SeoStructuredData,
} from '@/components/seo/seo-head';
import '../../css/marketing.css';

type MarketingLayoutProps = PropsWithChildren<{
    title: string;
    description?: string;
    pageClassName?: string;
    seo?: {
        canonicalPath?: string;
        imagePath?: string;
        imageAlt?: string;
        type?: 'website' | 'article';
        keywords?: string[];
        noIndex?: boolean;
        breadcrumbs?: SeoBreadcrumb[];
        structuredData?: SeoStructuredData | SeoStructuredData[];
    };
}>;

const cookieKey = 'realuptime-cookie-consent';
let choiceInMemory = false;

function hasCookieChoice() {
    try {
        return (
            ['accepted', 'declined'].includes(
                localStorage.getItem(cookieKey) ?? '',
            ) || choiceInMemory
        );
    } catch {
        return choiceInMemory;
    }
}

function subscribeToCookies(notify: () => void) {
    window.addEventListener('storage', notify);
    window.addEventListener(cookieKey, notify);
    return () => {
        window.removeEventListener('storage', notify);
        window.removeEventListener(cookieKey, notify);
    };
}

const footerNavigation = [
    { title: 'Monitoring', links: featureLinks.slice(0, 3) },
    {
        title: 'Product',
        links: [
            ...featureLinks.slice(3),
            { label: 'Pricing', href: '/pricing' },
            { label: 'FAQs', href: '/pricing#faqs' },
        ],
    },
    {
        title: 'Company',
        links: [
            { label: 'About', href: '/about' },
            { label: 'Careers', href: '/careers' },
            { label: 'Privacy policy', href: '/privacy-policy' },
            { label: 'Terms and conditions', href: '/terms-and-conditions' },
        ],
    },
];

export default function MarketingLayout({
    title,
    description,
    children,
    pageClassName,
    seo,
}: MarketingLayoutProps) {
    const hasChoice = useSyncExternalStore(
        subscribeToCookies,
        hasCookieChoice,
        () => true,
    );
    const [editingCookies, setEditingCookies] = useState(false);

    function chooseCookies(choice: 'accepted' | 'declined') {
        try {
            localStorage.setItem(cookieKey, choice);
        } catch {
            choiceInMemory = true;
        }
        window.dispatchEvent(new Event(cookieKey));
        setEditingCookies(false);
    }

    return (
        <div className="marketing-site flex min-h-screen flex-col font-brand">
            <SeoHead
                title={title}
                description={description}
                {...seo}
                includeSiteSchemas
            />
            <SiteNavigation />
            <main
                id="main-content"
                tabIndex={-1}
                className={pageClassName ?? 'flex-1'}
            >
                {children}
            </main>
            <footer className="bg-[#0b1524] text-white">
                <div className="marketing-container grid gap-9 py-12 sm:grid-cols-2 lg:grid-cols-[1.55fr_1fr_1fr_1fr] lg:py-16">
                    <div>
                        <Wordmark />
                        <p className="mt-4 max-w-64 text-sm leading-6 text-slate-300">
                            Uptime monitoring, incident alerts and public status
                            pages.
                        </p>
                    </div>
                    {footerNavigation.map((group) => (
                        <nav
                            key={group.title}
                            aria-label={group.title + ' footer links'}
                        >
                            <h2 className="text-sm font-semibold text-white">
                                {group.title}
                            </h2>
                            <ul className="mt-4 space-y-2">
                                {group.links.map((link) => (
                                    <li key={link.href}>
                                        <Link
                                            href={link.href}
                                            className="text-sm text-slate-300 hover:text-white hover:underline"
                                        >
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </nav>
                    ))}
                </div>
                <div className="border-t border-white/15">
                    <div className="marketing-container flex flex-wrap items-center justify-between gap-4 py-5 text-xs text-slate-300">
                        <span>© {new Date().getFullYear()} RealUptime</span>
                        <button
                            type="button"
                            onClick={() => setEditingCookies(true)}
                            className="underline underline-offset-4"
                        >
                            Cookie preferences
                        </button>
                    </div>
                </div>
            </footer>
            {(!hasChoice || editingCookies) && (
                <aside
                    aria-label="Cookie preferences"
                    className="fixed right-3 bottom-3 left-3 z-50 rounded-lg border border-slate-300 bg-white p-4 text-slate-900 shadow-xl sm:right-5 sm:bottom-5 sm:left-auto sm:max-w-sm"
                >
                    <p className="text-sm font-semibold">Cookie preferences</p>
                    <p className="mt-1 text-xs leading-5 text-slate-600">
                        We use essential cookies for sign-in and security. You
                        can choose whether to allow optional cookies.{' '}
                        <Link
                            href="/privacy-policy"
                            className="underline underline-offset-2"
                        >
                            Privacy policy
                        </Link>
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                        <button
                            type="button"
                            className="marketing-button marketing-button-outline"
                            onClick={() => chooseCookies('declined')}
                        >
                            Essential only
                        </button>
                        <button
                            type="button"
                            className="marketing-button marketing-button-primary"
                            onClick={() => chooseCookies('accepted')}
                        >
                            Allow optional
                        </button>
                    </div>
                </aside>
            )}
        </div>
    );
}

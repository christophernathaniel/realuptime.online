import { Link, usePage } from '@inertiajs/react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import AppLogoIcon from '@/components/app-logo-icon';
import { AccountLink } from '@/components/marketing/account-link';
import { marketingFeatures } from '@/lib/marketing-content';
import { cn } from '@/lib/utils';
import type { Auth } from '@/types/auth';

export const featureLinks = marketingFeatures.map(({ shortLabel, slug }) => ({
    label: shortLabel,
    href: '/features/' + slug,
}));

const pageLinks = [
    { label: 'Pricing', href: '/pricing' },
    { label: 'About', href: '/about' },
];

export function Wordmark() {
    return (
        <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-[1.35rem] font-bold tracking-tight"
            aria-label="RealUptime home"
        >
            <AppLogoIcon className="size-8 shrink-0" aria-hidden="true" />
            RealUptime
        </Link>
    );
}

export function SiteNavigation() {
    const page = usePage<{ auth: Auth; canRegister?: boolean }>();
    const { auth, canRegister = true } = page.props;
    const [open, setOpen] = useState<'features' | 'mobile' | null>(null);
    const header = useRef<HTMLElement>(null);
    const featuresButton = useRef<HTMLButtonElement>(null);
    const mobileButton = useRef<HTMLButtonElement>(null);
    const pathname = page.url.split(/[?#]/)[0];

    useEffect(() => {
        if (!open) return;
        function outside(event: PointerEvent | FocusEvent) {
            if (
                event.target instanceof Node &&
                !header.current?.contains(event.target)
            )
                setOpen(null);
        }
        function escape(event: KeyboardEvent) {
            if (event.key !== 'Escape') return;
            (open === 'features'
                ? featuresButton
                : mobileButton
            ).current?.focus();
            setOpen(null);
        }
        document.addEventListener('pointerdown', outside);
        document.addEventListener('focusin', outside);
        document.addEventListener('keydown', escape);
        return () => {
            document.removeEventListener('pointerdown', outside);
            document.removeEventListener('focusin', outside);
            document.removeEventListener('keydown', escape);
        };
    }, [open]);

    return (
        <header
            ref={header}
            className="sticky top-0 z-40 border-b border-[#dce4e9] bg-white"
        >
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:p-2"
            >
                Skip to content
            </a>
            <div className="marketing-container flex h-16 items-center gap-8">
                <Wordmark />
                <nav
                    aria-label="Main navigation"
                    className="hidden h-full items-center gap-1 md:flex"
                >
                    <div className="relative">
                        <button
                            ref={featuresButton}
                            type="button"
                            aria-expanded={open === 'features'}
                            aria-controls="feature-menu"
                            onClick={() =>
                                setOpen(open === 'features' ? null : 'features')
                            }
                            className="inline-flex items-center gap-1.5 rounded-md px-3 py-2.5 text-sm font-medium hover:bg-slate-100"
                        >
                            Features{' '}
                            <ChevronDown
                                className="size-3.5"
                                aria-hidden="true"
                            />
                        </button>
                        {open === 'features' && (
                            <div
                                id="feature-menu"
                                className="absolute top-full left-0 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-lg"
                            >
                                {[
                                    {
                                        label: 'All features',
                                        href: '/features',
                                    },
                                    ...featureLinks,
                                ].map(({ label, href }) => (
                                    <Link
                                        key={href}
                                        href={href}
                                        onClick={() => setOpen(null)}
                                        aria-current={
                                            pathname === href
                                                ? 'page'
                                                : undefined
                                        }
                                        className="block rounded-md px-3 py-2 text-sm font-medium hover:bg-slate-100"
                                    >
                                        {label}
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                    {pageLinks.map(({ href, label }) => (
                        <Link
                            key={href}
                            href={href}
                            aria-current={
                                pathname === href ? 'page' : undefined
                            }
                            className={cn(
                                'rounded-md px-3 py-2.5 text-sm font-medium hover:bg-slate-100',
                                pathname === href && 'bg-slate-100',
                            )}
                        >
                            {label}
                        </Link>
                    ))}
                </nav>
                <div className="ml-auto hidden items-center gap-5 md:flex">
                    {!auth.user && canRegister && (
                        <Link
                            href="/login"
                            className="text-sm font-semibold hover:underline"
                        >
                            Sign in
                        </Link>
                    )}
                    <AccountLink
                        className="marketing-button-primary"
                        label="Start free"
                    />
                </div>
                <button
                    type="button"
                    ref={mobileButton}
                    aria-controls="mobile-navigation"
                    aria-expanded={open === 'mobile'}
                    aria-label={
                        open === 'mobile'
                            ? 'Close navigation'
                            : 'Open navigation'
                    }
                    onClick={() => setOpen(open === 'mobile' ? null : 'mobile')}
                    className="ml-auto grid size-11 place-items-center rounded-md border border-slate-200 md:hidden"
                >
                    {open === 'mobile' ? (
                        <X className="size-5" />
                    ) : (
                        <Menu className="size-5" />
                    )}
                </button>
            </div>
            {open === 'mobile' && (
                <nav
                    id="mobile-navigation"
                    aria-label="Mobile navigation"
                    className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-y border-slate-200 bg-white px-5 py-4 shadow-md md:hidden"
                >
                    {[
                        { label: 'All features', href: '/features' },
                        ...featureLinks,
                        ...pageLinks,
                        { label: 'Careers', href: '/careers' },
                    ].map(({ href, label }) => (
                        <Link
                            key={href}
                            href={href}
                            onClick={() => setOpen(null)}
                            aria-current={
                                pathname === href ? 'page' : undefined
                            }
                            className="block rounded-md px-2 py-2 text-sm font-medium hover:bg-slate-100"
                        >
                            {label}
                        </Link>
                    ))}
                    <div className="mt-3 flex items-center gap-5 border-t border-slate-200 pt-4">
                        <AccountLink
                            className="marketing-button-primary"
                            label="Start free"
                        />
                        {!auth.user && canRegister && (
                            <Link
                                href="/login"
                                className="text-sm font-semibold"
                            >
                                Sign in
                            </Link>
                        )}
                    </div>
                </nav>
            )}
        </header>
    );
}

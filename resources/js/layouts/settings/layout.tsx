import { Link, router } from '@inertiajs/react';
import { ChevronDown } from 'lucide-react';
import type { PropsWithChildren } from 'react';
import { WorkspacePageHeader } from '@/components/monitoring/workspace-page-header';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn, toUrl } from '@/lib/utils';
import { edit as editAppearance } from '@/routes/appearance';
import { edit as editProfile } from '@/routes/profile';
import { show as showTwoFactor } from '@/routes/two-factor';
import { edit as editPassword } from '@/routes/user-password';

const sections = [
    { label: 'Profile', href: editProfile() },
    { label: 'Password', href: editPassword() },
    { label: 'Two-factor authentication', href: showTwoFactor() },
    { label: 'Sessions', href: '/settings/sessions' },
    { label: 'Membership', href: '/settings/membership' },
    { label: 'Appearance', href: editAppearance() },
];

export default function SettingsLayout({
    children,
    title,
    description,
}: PropsWithChildren<{ title: string; description: string }>) {
    const { isCurrentOrParentUrl } = useCurrentUrl();
    const current = sections.find(({ href }) => isCurrentOrParentUrl(href));

    return (
        <section
            aria-label={`Account settings · ${title}`}
            className="@container min-w-0 space-y-6"
        >
            <div className="space-y-5">
                <WorkspacePageHeader
                    title="Account settings"
                    description={description}
                />
                <nav
                    aria-label="Account settings"
                    className="hidden flex-wrap gap-x-6 border-b border-border @2xl:flex"
                >
                    {sections.map(({ label, href }) => {
                        const active = isCurrentOrParentUrl(href);
                        return (
                            <Link
                                key={label}
                                href={href}
                                aria-current={active ? 'page' : undefined}
                                className={cn(
                                    '-mb-px border-b-2 px-0.5 py-3 text-sm font-medium transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring',
                                    active
                                        ? 'border-foreground text-foreground'
                                        : 'border-transparent text-muted-foreground',
                                )}
                            >
                                {label}
                            </Link>
                        );
                    })}
                </nav>
                <label className="relative block @2xl:hidden">
                    <span className="sr-only">Settings section</span>
                    <select
                        value={current ? toUrl(current.href) : ''}
                        onChange={(event) => router.visit(event.target.value)}
                        className="h-11 w-full appearance-none rounded-xl border border-border bg-card px-4 pr-10 text-sm font-medium text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                    >
                        {sections.map(({ label, href }) => (
                            <option key={label} value={toUrl(href)}>
                                {label}
                            </option>
                        ))}
                    </select>
                    <ChevronDown
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
                    />
                </label>
            </div>
            <div className="min-w-0 space-y-5">{children}</div>
        </section>
    );
}

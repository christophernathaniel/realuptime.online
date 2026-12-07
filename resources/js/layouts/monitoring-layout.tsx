import { Link, usePage } from '@inertiajs/react';
import {
    Activity,
    Cable,
    Check,
    ChevronDown,
    ChevronsUpDown,
    CreditCard,
    KeyRound,
    Layers3,
    LockKeyhole,
    LogOut,
    MonitorSmartphone,
    Palette,
    Plus,
    RadioTower,
    Settings,
    ShieldAlert,
    ShieldCheck,
    Users,
    Wrench,
} from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { PropsWithChildren } from 'react';
import AppLogoIcon from '@/components/app-logo-icon';
import { ConfirmationHost } from '@/components/monitoring/confirm-action';
import WorkspaceJump from '@/components/monitoring/workspace-jump';
import type { WorkspaceDestination } from '@/components/monitoring/workspace-jump';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import type { Auth } from '@/types/auth';

const navigation = [
    { label: 'Monitors', href: '/monitors', icon: Activity, paid: false },
    { label: 'Incidents', href: '/incidents', icon: ShieldAlert, paid: true },
    {
        label: 'Status pages',
        href: '/status-pages',
        icon: RadioTower,
        paid: true,
    },
    { label: 'Maintenance', href: '/maintenance', icon: Wrench, paid: true },
    { label: 'Team', href: '/team-members', icon: Users, paid: true },
    { label: 'Integrations', href: '/integrations', icon: Cable, paid: true },
];
const accountLinks = [
    { label: 'Profile', href: '/settings/profile', icon: Settings },
    { label: 'Membership', href: '/settings/membership', icon: CreditCard },
    { label: 'Password', href: '/settings/password', icon: KeyRound },
    {
        label: 'Two-factor authentication',
        href: '/settings/two-factor',
        icon: ShieldCheck,
    },
    { label: 'Sessions', href: '/settings/sessions', icon: MonitorSmartphone },
    { label: 'Appearance', href: '/settings/appearance', icon: Palette },
];
const adminLink = {
    label: 'Platform admin',
    href: '/admin/users',
    icon: ShieldCheck,
};
const newMonitor = {
    label: 'New monitor',
    href: '/monitors/create',
    icon: Plus,
};

type Workspace = {
    id: number;
    name: string;
    email: string;
    isPersonal: boolean;
};
type Membership = {
    plan: string;
    planLabel: string;
    monitorLimit: number;
    monitorLimitLabel: string;
    monitorCount: number;
    minimumIntervalLabel: string;
    advancedFeaturesUnlocked: boolean;
    manageUrl: string | null;
};
type WorkspaceState = {
    current: Workspace & { membership?: Membership };
    available?: Workspace[];
};

const popoverClass =
    'max-h-[var(--radix-dropdown-menu-content-available-height)] w-72 max-w-[calc(100vw-1rem)] overflow-y-auto overscroll-contain rounded-[1.2rem] border-white/10 bg-[#111315] p-2 text-white shadow-[0_16px_50px_rgba(0,0,0,.24)]';
const itemClass =
    'min-h-9 w-full cursor-pointer gap-3 rounded-lg px-3 py-2 text-left text-sm text-white/85 focus:bg-white/12 focus:text-white [&_svg:not([class*="text-"])]:text-white/60';
const sectionClass =
    'px-3 pt-2 pb-1 font-ui text-[0.65rem] font-semibold tracking-[0.16em] text-white/60 uppercase';

function WorkspaceMenu({ workspace }: { workspace: WorkspaceState }) {
    const { current, available = [] } = workspace;
    const membership = current.membership;
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button
                    type="button"
                    aria-label={`Workspace: ${current.name}`}
                    className="flex h-11 max-w-48 min-w-0 items-center gap-2 rounded-lg px-1.5 text-left hover:bg-muted lg:max-w-40 2xl:max-w-52"
                >
                    <span className="min-w-0">
                        <span className="block font-ui text-[0.6rem] leading-tight tracking-[0.16em] text-muted-foreground uppercase">
                            Workspace
                        </span>
                        <span className="block truncate text-sm leading-tight font-semibold">
                            {current.name}
                        </span>
                    </span>
                    <ChevronsUpDown
                        aria-hidden
                        className="size-3.5 shrink-0 text-muted-foreground"
                    />
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="start"
                sideOffset={7}
                className={popoverClass}
            >
                <DropdownMenuLabel className={sectionClass}>
                    Current workspace
                </DropdownMenuLabel>
                <div className="mx-1 mt-1 mb-2 rounded-xl border border-white/10 bg-white/5 px-3 py-3">
                    <p className="truncate text-sm font-semibold">
                        {current.name}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-white/65">
                        {current.isPersonal
                            ? 'Personal workspace'
                            : current.email}
                    </p>
                    {membership && (
                        <div className="mt-3 space-y-1 border-t border-white/12 pt-2.5 text-xs text-white/65">
                            <p className="flex justify-between gap-2">
                                <span>{membership.planLabel} plan</span>
                                <span>
                                    {membership.monitorCount} /{' '}
                                    {membership.monitorLimitLabel} monitors
                                </span>
                            </p>
                            <p>
                                Fastest interval{' '}
                                {membership.minimumIntervalLabel}
                            </p>
                        </div>
                    )}
                </div>
                {membership?.manageUrl && (
                    <DropdownMenuItem asChild className={itemClass}>
                        <Link href={membership.manageUrl}>
                            <CreditCard />
                            {membership.plan === 'free'
                                ? 'View plans'
                                : 'Manage plan'}
                        </Link>
                    </DropdownMenuItem>
                )}
                {available.length > 1 && (
                    <>
                        <DropdownMenuSeparator className="mx-1 bg-white/12" />
                        <DropdownMenuLabel className={sectionClass}>
                            Switch workspace
                        </DropdownMenuLabel>
                        {available.map((item) => (
                            <DropdownMenuItem
                                key={item.id}
                                asChild
                                className={itemClass}
                            >
                                <Link
                                    href="/workspaces/switch"
                                    as="button"
                                    method="post"
                                    data={{ owner_id: item.id }}
                                >
                                    <Layers3 />
                                    <span className="flex-1 truncate">
                                        {item.name}
                                    </span>
                                    {item.id === current.id && (
                                        <Check
                                            aria-label="Current workspace"
                                            className="text-primary"
                                        />
                                    )}
                                </Link>
                            </DropdownMenuItem>
                        ))}
                    </>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

function AccountMenu({
    user,
    path,
    links,
}: {
    user: Auth['user'];
    path: string;
    links: WorkspaceDestination[];
}) {
    const initials = user.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase();
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button
                    type="button"
                    aria-label={`Account menu for ${user.name}`}
                    className="flex h-11 items-center gap-2 rounded-lg px-1 hover:bg-muted"
                >
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-foreground text-xs font-semibold text-background">
                        {initials}
                    </span>
                    <span className="hidden max-w-32 min-w-0 text-left 2xl:block">
                        <span className="block truncate font-ui text-[0.68rem] leading-tight tracking-[0.12em] text-muted-foreground uppercase">
                            {user.name}
                        </span>
                        <span className="block truncate text-xs text-muted-foreground">
                            {user.email}
                        </span>
                    </span>
                    <ChevronDown
                        aria-hidden
                        className="hidden size-3.5 text-muted-foreground sm:block"
                    />
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="end"
                sideOffset={7}
                className={popoverClass}
            >
                <DropdownMenuLabel className="px-3 py-2">
                    <span className="block truncate text-sm font-semibold">
                        {user.name}
                    </span>
                    <span className="block truncate text-xs font-normal text-white/65">
                        {user.email}
                    </span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="mx-1 bg-white/12" />
                <DropdownMenuLabel className={sectionClass}>
                    Account settings
                </DropdownMenuLabel>
                {links.map(({ label, href, icon: Icon }) => {
                    const active = path === href || path.startsWith(`${href}/`);
                    return (
                        <DropdownMenuItem
                            key={href}
                            asChild
                            className={cn(
                                itemClass,
                                active && 'bg-white/10 text-primary',
                            )}
                        >
                            <Link
                                href={href}
                                aria-current={active ? 'page' : undefined}
                            >
                                <Icon />
                                {label}
                            </Link>
                        </DropdownMenuItem>
                    );
                })}
                <DropdownMenuSeparator className="mx-1 bg-white/12" />
                <DropdownMenuItem asChild className={itemClass}>
                    <Link
                        href="/logout"
                        as="button"
                        method="post"
                        data-test="logout-button"
                    >
                        <LogOut />
                        Log out
                    </Link>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

function LockedSection({
    label,
    workspace,
    className,
}: {
    label: string;
    workspace: WorkspaceState;
    className: string;
}) {
    const { current } = workspace;
    const manageUrl = current.membership?.manageUrl;
    return (
        <Dialog>
            <DialogTrigger asChild>
                <button
                    type="button"
                    className={className}
                    aria-label={`${label}, paid workspace feature`}
                >
                    {label}
                    <LockKeyhole
                        aria-hidden
                        className="size-3 text-muted-foreground"
                    />
                </button>
            </DialogTrigger>
            <DialogContent className="workspace-app gap-3 rounded-2xl bg-card">
                <DialogTitle className="pr-7">{label}</DialogTitle>
                <DialogDescription>
                    {manageUrl
                        ? 'This section is available with Premium and Ultra. Your workspace is on the Free plan.'
                        : `This section is available with Premium and Ultra. Ask ${current.name} to upgrade this workspace.`}
                </DialogDescription>
                {manageUrl && (
                    <Link
                        href={manageUrl}
                        className="workspace-primary-action mt-1 w-fit"
                    >
                        View membership plans
                    </Link>
                )}
            </DialogContent>
        </Dialog>
    );
}

export default function MonitoringLayout({ children }: PropsWithChildren) {
    const { props, url } = usePage<{
        auth: Auth;
        workspace?: WorkspaceState | null;
        flash?: { success?: string | null; error?: string | null };
    }>();
    const { workspace, auth, flash } = props;
    const membership = workspace?.current.membership;
    const path = url.split(/[?#]/)[0];
    const navRef = useRef<HTMLElement>(null);
    const accountItems = auth.user.is_main_admin
        ? [...accountLinks, adminLink]
        : accountLinks;
    const links = navigation.map((item) => ({
        ...item,
        locked: Boolean(
            item.paid && membership && !membership.advancedFeaturesUnlocked,
        ),
        active:
            path === item.href ||
            path.startsWith(`${item.href}/`) ||
            (item.href === '/monitors' && path === '/dashboard'),
    }));
    const destinations = [
        ...(membership && membership.monitorCount < membership.monitorLimit
            ? [newMonitor]
            : []),
        ...links.filter((item) => !item.locked),
        ...accountItems,
    ];

    useEffect(() => {
        const nav = navRef.current;
        if (!nav) return;
        function revealActive() {
            const link = nav?.querySelector<HTMLElement>(
                '[aria-current="page"]',
            );
            if (!nav || !link) return;
            const left =
                link.getBoundingClientRect().left -
                nav.getBoundingClientRect().left;
            if (left < 0 || left + link.offsetWidth > nav.clientWidth) {
                nav.scrollLeft +=
                    left - (nav.clientWidth - link.offsetWidth) / 2;
            }
        }
        revealActive();
        const observer = new ResizeObserver(revealActive);
        observer.observe(nav);
        return () => observer.disconnect();
    }, [path]);

    return (
        <div className="workspace-app monitoring-shell flex min-h-svh flex-col bg-background text-foreground">
            <a
                href="#workspace-content"
                className="sr-only z-50 rounded-md bg-card p-3 focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
            >
                Skip to content
            </a>
            <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
                <div className="mx-auto grid max-w-[1600px] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 px-3 sm:px-6 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-4 xl:px-10">
                    <div className="flex min-w-0 items-center gap-2 py-1.5 lg:py-2">
                        <Link
                            href="/monitors"
                            aria-label="RealUptime monitors"
                            className="grid size-10 shrink-0 place-items-center rounded-lg"
                        >
                            <AppLogoIcon className="size-9" />
                        </Link>
                        {workspace && (
                            <>
                                <span
                                    aria-hidden
                                    className="h-6 w-px shrink-0 bg-border"
                                />
                                <WorkspaceMenu workspace={workspace} />
                            </>
                        )}
                    </div>
                    <nav
                        ref={navRef}
                        aria-label="Main navigation"
                        className="col-span-2 row-start-2 -mx-1 flex min-w-0 items-center gap-0.5 overflow-x-auto overscroll-x-contain px-1 pb-1.5 whitespace-nowrap [scrollbar-width:none] sm:gap-1 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:mx-0 lg:px-0 lg:py-1 [&::-webkit-scrollbar]:hidden"
                    >
                        {links.map(({ label, href, active, locked }) => {
                            const className = cn(
                                'inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg px-3 font-ui text-xs font-semibold tracking-[0.1em] uppercase transition-colors hover:bg-muted focus-visible:-outline-offset-2 sm:px-3.5 lg:min-h-11 xl:px-4 xl:tracking-[0.15em]',
                                active
                                    ? 'bg-muted text-foreground'
                                    : 'text-muted-foreground hover:text-foreground',
                            );
                            return locked && workspace ? (
                                <LockedSection
                                    key={href}
                                    label={label}
                                    workspace={workspace}
                                    className={className}
                                />
                            ) : (
                                <Link
                                    key={href}
                                    href={href}
                                    aria-current={active ? 'page' : undefined}
                                    className={className}
                                >
                                    {label}
                                </Link>
                            );
                        })}
                    </nav>
                    <div className="col-start-2 row-start-1 flex items-center gap-1 justify-self-end sm:gap-2 lg:col-start-3">
                        <WorkspaceJump destinations={destinations} />
                        <AccountMenu
                            user={auth.user}
                            path={path}
                            links={accountItems}
                        />
                    </div>
                </div>
            </header>
            <main
                id="workspace-content"
                tabIndex={-1}
                className="monitoring-page mx-auto w-full max-w-[1600px] min-w-0 flex-1 space-y-5 px-3 py-5 sm:px-6 sm:py-7 xl:px-10 xl:py-8"
            >
                {flash?.success && (
                    <div
                        role="status"
                        className="rounded-xl border border-positive/30 bg-positive/10 px-4 py-3 text-sm text-positive"
                    >
                        {flash.success}
                    </div>
                )}
                {flash?.error && (
                    <div
                        role="alert"
                        className="rounded-xl border border-negative/30 bg-negative/10 px-4 py-3 text-sm text-negative"
                    >
                        {flash.error}
                    </div>
                )}
                {children}
            </main>
            <footer className="mx-auto flex w-full max-w-[1600px] flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 py-4 font-ui text-[0.68rem] tracking-[0.1em] text-muted-foreground uppercase">
                <span className="font-semibold">RealUptime</span>
                <Link href="/privacy-policy" className="hover:underline">
                    Privacy policy
                </Link>
                <Link href="/terms-and-conditions" className="hover:underline">
                    Terms and conditions
                </Link>
            </footer>
            <ConfirmationHost />
        </div>
    );
}

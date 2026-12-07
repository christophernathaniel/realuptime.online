import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    ArrowUpRight,
    CheckCircle2,
    ChevronDown,
    CircleAlert,
    Plus,
    Search,
    UsersRound,
} from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { SummaryCard } from '@/components/admin/summary-card';
import InputError from '@/components/input-error';
import { PageCard } from '@/components/monitoring/page-card';
import { PaginationStrip } from '@/components/monitoring/pagination-strip';
import { WorkspacePageHeader } from '@/components/monitoring/workspace-page-header';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import MonitoringLayout from '@/layouts/monitoring-layout';
import type { PaginatedData } from '@/types/monitoring';

type AdminUserItem = {
    id: number;
    name: string;
    email: string;
    isAdmin: boolean;
    emailVerified: boolean;
    membershipPlan: string;
    membershipPlanLabel: string;
    membershipSource: string;
    adminPlanOverride: string | null;
    hasSubscription: boolean;
    createdAt: string | null;
    lastActiveAt: string | null;
    lastActiveLabel: string;
    monitorsCount: number;
    statusPagesCount: number;
    contactsCount: number;
    acceptedMembersCount: number;
    pendingInvitationsCount: number;
    activeSessionsCount: number;
    openIncidentsCount: number;
    supportExtension: {
        plan: string;
        planLabel: string;
        expiresAt: string | null;
    } | null;
    showUrl: string;
};

type AdminUsersPageProps = {
    billingConfiguration: {
        ready: boolean;
        webhookUrl: string;
        missing: string[];
    };
    summary: {
        users: number;
        admins: number;
        monitors: number;
        supportExtensions: number;
        openIncidents: number;
    };
    filters: {
        search: string;
    };
    users: PaginatedData<AdminUserItem>;
    formDefaults: {
        name: string;
        email: string;
        password: string;
        password_confirmation: string;
    };
};

const accountFields = [
    { key: 'name', label: 'Full name', type: 'text', autoComplete: 'off' },
    {
        key: 'email',
        label: 'Email address',
        type: 'email',
        autoComplete: 'off',
    },
    {
        key: 'password',
        label: 'Password',
        type: 'password',
        autoComplete: 'new-password',
    },
    {
        key: 'password_confirmation',
        label: 'Confirm password',
        type: 'password',
        autoComplete: 'new-password',
    },
] as const;

function CreateAccount({
    defaults,
}: {
    defaults: AdminUsersPageProps['formDefaults'];
}) {
    const [open, setOpen] = useState(false);
    const form = useForm(defaults);
    function changeOpen(next: boolean) {
        if (!next) {
            form.reset();
            form.clearErrors();
        }
        setOpen(next);
    }

    return (
        <Dialog open={open} onOpenChange={changeOpen}>
            <DialogTrigger asChild>
                <button type="button" className="workspace-primary-action">
                    <Plus className="size-4" />
                    Create account
                </button>
            </DialogTrigger>
            <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-3xl bg-card sm:p-7">
                <DialogHeader>
                    <DialogTitle>Create account</DialogTitle>
                    <DialogDescription>
                        New accounts have standard access to their own
                        workspace.
                    </DialogDescription>
                </DialogHeader>
                <form
                    className="space-y-4"
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.post('/admin/users', {
                            preserveScroll: true,
                            onSuccess: () => changeOpen(false),
                        });
                    }}
                >
                    {accountFields.map(({ key, label, type, autoComplete }) => (
                        <div key={key} className="grid gap-2">
                            <label
                                htmlFor={`new-user-${key}`}
                                className="text-sm font-medium"
                            >
                                {label}
                            </label>
                            <input
                                id={`new-user-${key}`}
                                type={type}
                                autoComplete={autoComplete}
                                required
                                value={form.data[key]}
                                onChange={(event) =>
                                    form.setData(key, event.target.value)
                                }
                                aria-invalid={!!form.errors[key]}
                                aria-describedby={
                                    form.errors[key]
                                        ? `new-user-${key}-error`
                                        : undefined
                                }
                                className="h-11 w-full rounded-xl border border-border bg-muted px-4 text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                            />
                            <InputError
                                id={`new-user-${key}-error`}
                                message={form.errors[key]}
                            />
                        </div>
                    ))}
                    <DialogFooter>
                        <DialogClose asChild>
                            <button
                                type="button"
                                className="rounded-xl px-4 py-2.5 text-sm font-medium hover:bg-muted"
                            >
                                Cancel
                            </button>
                        </DialogClose>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="workspace-primary-action"
                        >
                            {form.processing ? 'Creating…' : 'Create account'}
                        </button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

export default function AdminUsersPage({
    summary,
    billingConfiguration,
    filters,
    users,
    formDefaults,
}: AdminUsersPageProps) {
    const auth = usePage<{ auth: { user: { id: number } } }>().props.auth;
    const [search, setSearch] = useState(filters.search);
    const grid =
        'md:grid-cols-[minmax(12rem,1.8fr)_minmax(6rem,1fr)_5rem_minmax(5.5rem,.9fr)_1rem]';
    const billingIcon = billingConfiguration.ready ? (
        <CheckCircle2 className="size-4 text-positive" />
    ) : (
        <CircleAlert className="size-4 text-muted-foreground" />
    );
    function submitSearch(event: FormEvent) {
        event.preventDefault();
        const query = search.trim();
        router.get('/admin/users', query ? { search: query } : {}, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    }

    return (
        <MonitoringLayout>
            <Head title="Platform admin" />
            <div className="min-w-0 space-y-6">
                <WorkspacePageHeader
                    title="Platform admin"
                    description="Manage accounts, subscriptions and workspace access."
                    actions={<CreateAccount defaults={formDefaults} />}
                />
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
                    <SummaryCard label="Accounts" value={summary.users} />
                    <SummaryCard label="Main admins" value={summary.admins} />
                    <SummaryCard label="Monitors" value={summary.monitors} />
                    <SummaryCard
                        label="Courtesy extensions"
                        value={summary.supportExtensions}
                    />
                    <SummaryCard
                        label="Open incidents"
                        value={summary.openIncidents}
                    />
                </div>
                <PageCard className="overflow-hidden">
                    <div className="flex flex-col gap-4 px-5 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
                        <h2 className="font-ui text-lg font-semibold">
                            Account directory
                        </h2>
                        <form
                            onSubmit={submitSearch}
                            role="search"
                            aria-label="Account directory"
                            className="flex w-full flex-wrap items-center gap-2 lg:max-w-md"
                        >
                            <label className="relative min-w-32 flex-1">
                                <span className="sr-only">
                                    Search accounts by name or email
                                </span>
                                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    placeholder="Name or email"
                                    className="h-10 w-full rounded-xl border border-border bg-muted pr-3 pl-9 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                                />
                            </label>
                            <button
                                type="submit"
                                className="h-10 rounded-xl border border-border px-4 text-sm font-medium hover:bg-muted"
                            >
                                Search
                            </button>
                            {filters.search && (
                                <Link
                                    href="/admin/users"
                                    replace
                                    preserveScroll
                                    className="text-sm font-medium underline underline-offset-4"
                                >
                                    Clear filter
                                </Link>
                            )}
                        </form>
                    </div>
                    {users.data.length ? (
                        <>
                            <div
                                aria-hidden="true"
                                className={`hidden items-center gap-4 border-y border-border bg-muted/50 px-6 py-3 text-xs font-medium text-muted-foreground md:grid ${grid}`}
                            >
                                <span>Account</span>
                                <span>Membership</span>
                                <span>Monitors</span>
                                <span>Last active</span>
                                <span />
                            </div>
                            <ul className="divide-y divide-border border-t border-border md:border-t-0">
                                {users.data.map((user) => (
                                    <li key={user.id}>
                                        <Link
                                            href={user.showUrl}
                                            className={`group grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-5 py-4 transition-colors hover:bg-muted/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:px-6 ${grid}`}
                                        >
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-2 font-semibold group-hover:underline">
                                                    <span className="break-words">
                                                        {user.name}
                                                    </span>
                                                    {user.id ===
                                                        auth.user.id && (
                                                        <span className="text-xs font-normal text-muted-foreground">
                                                            (you)
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="text-sm break-all text-muted-foreground">
                                                    {user.email}
                                                </div>
                                            </div>
                                            <div className="row-start-2 flex flex-wrap items-center gap-2 text-xs md:row-auto">
                                                <span className="rounded-full bg-muted px-2.5 py-1 font-semibold">
                                                    {user.membershipPlanLabel}
                                                </span>
                                                {user.isAdmin && (
                                                    <span className="text-muted-foreground">
                                                        Main admin
                                                    </span>
                                                )}
                                            </div>
                                            <span className="hidden text-sm tabular-nums md:block">
                                                <span className="sr-only">
                                                    Monitors:{' '}
                                                </span>
                                                {user.monitorsCount}
                                            </span>
                                            <span className="hidden text-sm text-muted-foreground md:block">
                                                <span className="sr-only">
                                                    Last active:{' '}
                                                </span>
                                                {user.lastActiveLabel}
                                            </span>
                                            <ArrowUpRight
                                                aria-hidden="true"
                                                className="col-start-2 row-start-1 size-4 justify-self-end text-muted-foreground md:col-auto md:row-auto"
                                            />
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </>
                    ) : (
                        <div className="grid justify-items-center gap-3 border-t border-border px-5 py-12 text-center">
                            <UsersRound className="size-6 text-muted-foreground" />
                            <h3 className="font-medium">
                                {filters.search
                                    ? 'No matching accounts'
                                    : 'No accounts yet'}
                            </h3>
                            {filters.search && (
                                <Link
                                    href="/admin/users"
                                    replace
                                    preserveScroll
                                    className="text-sm underline underline-offset-4"
                                >
                                    Show all accounts
                                </Link>
                            )}
                        </div>
                    )}
                    <div className="px-5 sm:px-6">
                        <PaginationStrip
                            className="pb-4"
                            currentPage={users.currentPage}
                            lastPage={users.lastPage}
                            from={users.from}
                            to={users.to}
                            total={users.total}
                            previousPageUrl={users.previousPageUrl}
                            nextPageUrl={users.nextPageUrl}
                        />
                    </div>
                </PageCard>
                <details className="group rounded-2xl border border-border bg-card px-5">
                    <summary className="flex cursor-pointer list-none items-center gap-2 py-4 text-sm font-medium [&::-webkit-details-marker]:hidden">
                        {billingIcon} Stripe billing
                        <span className="text-xs font-normal text-muted-foreground">
                            {billingConfiguration.ready
                                ? 'Configured'
                                : 'Setup incomplete'}
                        </span>
                        <ChevronDown className="ml-auto size-4 transition-transform group-open:rotate-180" />
                    </summary>
                    <div className="space-y-2 border-t border-border py-4 text-sm text-muted-foreground">
                        <p>
                            {billingConfiguration.ready
                                ? 'Keys, webhooks and paid prices are configured.'
                                : `Missing: ${billingConfiguration.missing.join(', ')}`}
                        </p>
                        <p className="break-all">
                            Webhook endpoint{' '}
                            <code>{billingConfiguration.webhookUrl}</code>
                        </p>
                    </div>
                </details>
            </div>
        </MonitoringLayout>
    );
}

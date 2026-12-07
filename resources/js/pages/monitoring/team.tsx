import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { ArrowUpRight, MailOpen } from 'lucide-react';
import { confirmAction } from '@/components/monitoring/confirm-action';
import { EditorDisclosure } from '@/components/monitoring/editor-disclosure';
import { PageCard } from '@/components/monitoring/page-card';
import { WorkspaceEmpty } from '@/components/monitoring/workspace-empty';
import { WorkspacePageHeader } from '@/components/monitoring/workspace-page-header';
import {
    WorkspaceViews,
    workspaceViewUrl,
} from '@/components/monitoring/workspace-views';
import MonitoringLayout from '@/layouts/monitoring-layout';

type TeamPageProps = {
    teamWorkspace: {
        name: string;
        email: string;
        isOwner: boolean;
        isPersonal: boolean;
    };
    owner: {
        name: string;
        email: string;
        emailVerified: boolean;
        twoFactorEnabled: boolean;
        memberSince: string;
    };
    summary: {
        monitors: number;
        contacts: number;
        statusPages: number;
        members: number;
    };
    links: Array<{
        label: string;
        href: string;
    }>;
    canInvite: boolean;
    formDefaults: {
        email: string;
    };
    acceptedMembers: Array<{
        id: string | number;
        name: string;
        email: string;
        acceptedAt: string | null;
        statusLabel: string;
        isCurrentUser: boolean;
        removable: boolean;
        invitationId: number | null;
    }>;
    pendingInvitations: Array<{
        id: number;
        email: string;
        invitedAt: string;
        removable: boolean;
    }>;
};

export default function TeamPage({
    teamWorkspace,
    owner,
    summary,
    links,
    canInvite,
    formDefaults,
    acceptedMembers,
    pendingInvitations,
}: TeamPageProps) {
    const invitation = useForm(formDefaults);
    const { url } = usePage();
    const requested = new URL(url, 'http://localhost').searchParams.get('view');
    const current =
        requested === 'invitations' || requested === 'workspace'
            ? requested
            : 'members';
    const views = [
        { key: 'members', label: 'Members', count: acceptedMembers.length },
        {
            key: 'invitations',
            label: 'Invitations',
            count: pendingInvitations.length,
        },
        { key: 'workspace', label: 'Workspace details' },
    ];
    return (
        <MonitoringLayout>
            <Head title="Team" />
            <div className="space-y-6">
                <WorkspacePageHeader
                    title="Team"
                    description={
                        teamWorkspace.isOwner
                            ? 'Manage the people who can access your workspace.'
                            : `Members and invitations for ${owner.name}’s workspace.`
                    }
                    actions={
                        canInvite && (
                            <EditorDisclosure label="Invite member" primary>
                                {(close) => (
                                    <form
                                        className="space-y-5"
                                        onSubmit={(e) => {
                                            e.preventDefault();
                                            invitation.post(
                                                '/team-members/invitations',
                                                {
                                                    preserveScroll: true,
                                                    onSuccess: (page) => {
                                                        invitation.reset();
                                                        close();
                                                        if (
                                                            current !==
                                                            'invitations'
                                                        )
                                                            router.push({
                                                                url: workspaceViewUrl(
                                                                    page.url,
                                                                    'invitations',
                                                                ),
                                                                preserveState: true,
                                                                preserveScroll: true,
                                                            });
                                                    },
                                                },
                                            );
                                        }}
                                    >
                                        <p className="text-sm leading-relaxed text-muted-foreground">
                                            We’ll email an invitation to join{' '}
                                            {teamWorkspace.name}. The recipient
                                            must sign in with the invited email
                                            address.
                                        </p>
                                        <label className="grid gap-2 text-sm font-medium">
                                            Email address
                                            <input
                                                type="email"
                                                required
                                                autoComplete="email"
                                                placeholder="teammate@example.com"
                                                value={invitation.data.email}
                                                onChange={(e) =>
                                                    invitation.setData(
                                                        'email',
                                                        e.target.value,
                                                    )
                                                }
                                                className="min-h-11 rounded-lg border border-border bg-background px-3 text-sm"
                                            />
                                        </label>
                                        {invitation.errors.email && (
                                            <p
                                                role="alert"
                                                className="text-sm text-negative"
                                            >
                                                {invitation.errors.email}
                                            </p>
                                        )}
                                        <button
                                            type="submit"
                                            disabled={invitation.processing}
                                            className="workspace-primary-action"
                                        >
                                            Send invitation
                                        </button>
                                    </form>
                                )}
                            </EditorDisclosure>
                        )
                    }
                />
                <WorkspaceViews
                    current={current}
                    views={views}
                    label="Team views"
                />
                {current === 'members' && (
                    <PageCard className="overflow-hidden">
                        <h2 className="border-b border-border px-5 py-4 font-semibold">
                            Workspace members
                        </h2>
                        <ul className="divide-y divide-border">
                            {acceptedMembers.map((member) => (
                                <li
                                    key={member.id}
                                    className="flex flex-wrap items-center gap-3 px-5 py-4"
                                >
                                    <span
                                        aria-hidden
                                        className="grid size-9 shrink-0 place-items-center rounded-full bg-muted text-sm font-semibold"
                                    >
                                        {member.name
                                            .trim()
                                            .charAt(0)
                                            .toUpperCase()}
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-semibold break-words">
                                            {member.name}
                                            {member.isCurrentUser && (
                                                <span className="ml-1 font-normal text-muted-foreground">
                                                    (you)
                                                </span>
                                            )}
                                        </p>
                                        <p className="mt-0.5 text-sm break-all text-muted-foreground">
                                            {member.email}
                                        </p>
                                        {member.acceptedAt && (
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                Joined {member.acceptedAt}
                                            </p>
                                        )}
                                    </div>
                                    <span className="rounded-full border border-border px-2.5 py-1 text-xs">
                                        {member.statusLabel}
                                    </span>
                                    {member.removable &&
                                        member.invitationId !== null && (
                                            <button
                                                type="button"
                                                className="min-h-9 rounded-lg px-2 text-xs font-medium text-negative hover:bg-negative/10"
                                                onClick={async () => {
                                                    if (
                                                        await confirmAction({
                                                            title: member.isCurrentUser
                                                                ? 'Leave workspace?'
                                                                : 'Remove member?',
                                                            description:
                                                                member.isCurrentUser
                                                                    ? `You will lose access to “${teamWorkspace.name}”.`
                                                                    : `${member.name} will lose access to “${teamWorkspace.name}”.`,
                                                            confirmLabel:
                                                                member.isCurrentUser
                                                                    ? 'Leave workspace'
                                                                    : 'Remove member',
                                                            destructive: true,
                                                        })
                                                    )
                                                        router.delete(
                                                            `/team-members/invitations/${member.invitationId}`,
                                                            {
                                                                preserveScroll: true,
                                                            },
                                                        );
                                                }}
                                            >
                                                {member.isCurrentUser
                                                    ? 'Leave workspace'
                                                    : 'Remove'}
                                            </button>
                                        )}
                                </li>
                            ))}
                        </ul>
                    </PageCard>
                )}
                {current === 'invitations' &&
                    (pendingInvitations.length === 0 ? (
                        <WorkspaceEmpty
                            icon={MailOpen}
                            title="No pending invitations"
                            description={
                                canInvite
                                    ? 'Invite a member by email to give them access to this workspace.'
                                    : 'Outstanding email invitations appear here.'
                            }
                        />
                    ) : (
                        <PageCard className="overflow-hidden">
                            <h2 className="border-b border-border px-5 py-4 font-semibold">
                                Pending invitations
                            </h2>
                            <ul className="divide-y divide-border">
                                {pendingInvitations.map((invite) => (
                                    <li
                                        key={invite.id}
                                        className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                                    >
                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold break-all">
                                                {invite.email}
                                            </p>
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                Invited {invite.invitedAt}
                                            </p>
                                        </div>
                                        {invite.removable && (
                                            <button
                                                type="button"
                                                className="min-h-9 rounded-lg px-2 text-xs font-medium text-negative hover:bg-negative/10"
                                                onClick={async () => {
                                                    if (
                                                        await confirmAction({
                                                            title: 'Cancel invitation?',
                                                            description: `${invite.email} will no longer be able to join using this invitation.`,
                                                            cancelLabel:
                                                                'Keep invitation',
                                                            confirmLabel:
                                                                'Cancel invitation',
                                                            destructive: true,
                                                        })
                                                    )
                                                        router.delete(
                                                            `/team-members/invitations/${invite.id}`,
                                                            {
                                                                preserveScroll: true,
                                                            },
                                                        );
                                                }}
                                            >
                                                Cancel invitation
                                            </button>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </PageCard>
                    ))}
                {current === 'workspace' && (
                    <div className="grid gap-4 lg:grid-cols-2">
                        <PageCard className="space-y-4 p-5">
                            <h2 className="text-base font-semibold">
                                {teamWorkspace.name}
                            </h2>
                            <dl className="divide-y divide-border text-sm">
                                {[
                                    [
                                        'Workspace type',
                                        teamWorkspace.isPersonal
                                            ? 'Personal'
                                            : 'Shared',
                                    ],
                                    ['Owner', owner.name],
                                    ['Email', owner.email],
                                    [
                                        'Email verification',
                                        owner.emailVerified
                                            ? 'Verified'
                                            : 'Pending',
                                    ],
                                    [
                                        'Two-factor authentication',
                                        owner.twoFactorEnabled
                                            ? 'Enabled'
                                            : 'Disabled',
                                    ],
                                    ['Member since', owner.memberSince],
                                ].map(([label, value]) => (
                                    <div
                                        key={label}
                                        className="flex flex-wrap justify-between gap-2 py-2"
                                    >
                                        <dt className="text-muted-foreground">
                                            {label}
                                        </dt>
                                        <dd className="break-all">{value}</dd>
                                    </div>
                                ))}
                            </dl>
                        </PageCard>
                        <PageCard className="space-y-4 p-5">
                            <h2 className="text-base font-semibold">
                                Workspace overview
                            </h2>
                            <dl className="grid grid-cols-2 gap-4">
                                {[
                                    ['Members', summary.members],
                                    ['Monitors', summary.monitors],
                                    ['Email contacts', summary.contacts],
                                    ['Status pages', summary.statusPages],
                                ].map(([label, value]) => (
                                    <div key={label}>
                                        <dt className="text-xs text-muted-foreground">
                                            {label}
                                        </dt>
                                        <dd className="mt-1 text-xl font-semibold tabular-nums">
                                            {value}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                            {links.length > 0 && (
                                <nav
                                    aria-label="Account shortcuts"
                                    className="flex flex-wrap gap-3 border-t border-border pt-4"
                                >
                                    {links.map((link) => (
                                        <Link
                                            key={link.href}
                                            href={link.href}
                                            className="inline-flex min-h-9 items-center gap-1 text-sm font-medium hover:underline"
                                        >
                                            {link.label}
                                            <ArrowUpRight
                                                aria-hidden
                                                className="size-3.5"
                                            />
                                        </Link>
                                    ))}
                                </nav>
                            )}
                        </PageCard>
                    </div>
                )}
            </div>
        </MonitoringLayout>
    );
}

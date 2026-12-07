import { Form, Head } from '@inertiajs/react';
import { UserPlus } from 'lucide-react';
import { PageCard } from '@/components/monitoring/page-card';
import { Button } from '@/components/ui/button';
import MonitoringLayout from '@/layouts/monitoring-layout';
import {
    surfaceMutedTextClass,
    surfacePrimaryButtonClass,
} from '@/lib/realuptime-theme';

type Invitation = {
    workspaceName: string;
    invitedEmail: string;
    canAccept: boolean;
    acceptUrl: string;
};

export default function WorkspaceInvitation({
    invitation,
}: {
    invitation: Invitation;
}) {
    return (
        <MonitoringLayout>
            <Head title="Workspace invitation" />

            <section
                aria-labelledby="invitation-title"
                className="mx-auto flex min-h-[60vh] w-full max-w-xl items-center py-8"
            >
                <PageCard className="w-full p-6 sm:p-8">
                    <div className="flex items-start gap-4">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/25 text-brand-ink">
                            <UserPlus className="size-5" />
                        </div>
                        <div className="min-w-0">
                            <h1
                                id="invitation-title"
                                className="font-display text-3xl leading-tight break-words text-foreground"
                            >
                                Join {invitation.workspaceName}
                            </h1>
                            <p
                                className={`mt-2 break-words ${surfaceMutedTextClass}`}
                            >
                                This invitation was issued to{' '}
                                {invitation.invitedEmail}.
                            </p>
                        </div>
                    </div>

                    <div className="mt-7 border-t border-border pt-6">
                        {invitation.canAccept ? (
                            <Form action={invitation.acceptUrl} method="post">
                                {({ processing }) => (
                                    <Button
                                        disabled={processing}
                                        className={surfacePrimaryButtonClass}
                                    >
                                        <UserPlus className="size-4" />
                                        Accept invitation
                                    </Button>
                                )}
                            </Form>
                        ) : (
                            <p
                                className={`break-words ${surfaceMutedTextClass}`}
                            >
                                Sign in with {invitation.invitedEmail} to accept
                                this invitation.
                            </p>
                        )}
                    </div>
                </PageCard>
            </section>
        </MonitoringLayout>
    );
}

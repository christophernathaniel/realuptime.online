import { Head, router } from '@inertiajs/react';
import { Laptop2, LogOut, ShieldCheck } from 'lucide-react';
import { PageCard } from '@/components/monitoring/page-card';
import { Button } from '@/components/ui/button';
import MonitoringLayout from '@/layouts/monitoring-layout';
import SettingsLayout from '@/layouts/settings/layout';
import {
    surfaceDangerButtonClass,
    surfaceMutedTextClass,
    surfaceSecondaryButtonClass,
} from '@/lib/realuptime-theme';

type SessionItem = {
    id: number;
    deviceLabel: string;
    browser: string;
    platform: string;
    ipAddress: string;
    lastPath: string | null;
    lastActiveAt: string | null;
    lastActiveAgo: string | null;
    isCurrent: boolean;
};

export default function Sessions({ sessions }: { sessions: SessionItem[] }) {
    return (
        <MonitoringLayout>
            <Head title="Sessions" />

            <SettingsLayout
                title="Sessions"
                description="Review devices signed in to your account."
            >
                <PageCard className="p-5 sm:p-7">
                    <div className="space-y-6">
                        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                            <div>
                                <h2 className="font-ui text-lg font-semibold text-foreground">
                                    Active sessions
                                </h2>
                                <p className="mt-2 text-[14px] leading-6 text-muted-foreground">
                                    Ending a session requires that device to
                                    sign in again.
                                </p>
                            </div>

                            <Button
                                type="button"
                                variant="outline"
                                disabled={
                                    !sessions.some(
                                        (session) => !session.isCurrent,
                                    )
                                }
                                className={surfaceSecondaryButtonClass}
                                onClick={() =>
                                    router.delete('/settings/sessions', {
                                        preserveScroll: true,
                                    })
                                }
                            >
                                <LogOut className="size-4" />
                                Log out other sessions
                            </Button>
                        </div>

                        <div className="divide-y divide-border border-t border-border">
                            {sessions.length === 0 && (
                                <p className={surfaceMutedTextClass}>
                                    No active sessions.
                                </p>
                            )}
                            {sessions.map((session) => (
                                <div
                                    key={session.id}
                                    className="py-4 last:pb-0"
                                >
                                    <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                                        <div className="space-y-2">
                                            <div className="flex flex-wrap items-center gap-2 text-[15px] font-semibold text-foreground">
                                                <Laptop2 className="size-4 text-muted-foreground" />
                                                {session.deviceLabel}
                                                {session.isCurrent ? (
                                                    <span className="inline-flex items-center gap-1 rounded-full border border-primary bg-primary/20 px-2.5 py-1 text-[11px] font-semibold tracking-[0.16em] text-brand-ink uppercase">
                                                        <ShieldCheck className="size-3" />
                                                        This device
                                                    </span>
                                                ) : null}
                                            </div>
                                            <div
                                                className={
                                                    surfaceMutedTextClass
                                                }
                                            >
                                                {session.browser} on{' '}
                                                {session.platform} •{' '}
                                                {session.ipAddress}
                                            </div>
                                            <div
                                                className={
                                                    surfaceMutedTextClass
                                                }
                                            >
                                                Last active{' '}
                                                {session.lastActiveAgo ??
                                                    session.lastActiveAt ??
                                                    'Unknown'}
                                            </div>
                                            {session.lastPath ? (
                                                <div className="text-xs break-all text-muted-foreground">
                                                    Last page:{' '}
                                                    {session.lastPath.startsWith(
                                                        '/',
                                                    )
                                                        ? session.lastPath
                                                        : `/${session.lastPath}`}
                                                </div>
                                            ) : null}
                                        </div>

                                        <Button
                                            type="button"
                                            variant={
                                                session.isCurrent
                                                    ? 'destructive'
                                                    : 'outline'
                                            }
                                            className={
                                                session.isCurrent
                                                    ? surfaceDangerButtonClass
                                                    : surfaceSecondaryButtonClass
                                            }
                                            onClick={() =>
                                                router.delete(
                                                    `/settings/sessions/${session.id}`,
                                                    {
                                                        preserveScroll: true,
                                                    },
                                                )
                                            }
                                        >
                                            <LogOut className="size-4" />
                                            {session.isCurrent
                                                ? 'Log out here'
                                                : 'End session'}
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </PageCard>
            </SettingsLayout>
        </MonitoringLayout>
    );
}

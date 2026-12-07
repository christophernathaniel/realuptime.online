import { Form, Head } from '@inertiajs/react';
import { ShieldBan, ShieldCheck } from 'lucide-react';
import { lazy, Suspense, useState } from 'react';
import { PageCard } from '@/components/monitoring/page-card';
import TwoFactorRecoveryCodes from '@/components/two-factor-recovery-codes';
import { Button } from '@/components/ui/button';
import { useTwoFactorAuth } from '@/hooks/use-two-factor-auth';
import MonitoringLayout from '@/layouts/monitoring-layout';
import SettingsLayout from '@/layouts/settings/layout';
import {
    surfaceDangerButtonClass,
    surfaceMutedTextClass,
} from '@/lib/realuptime-theme';
import { disable, enable } from '@/routes/two-factor';

const TwoFactorSetupModal = lazy(
    () => import('@/components/two-factor-setup-modal'),
);

type Props = {
    requiresConfirmation?: boolean;
    twoFactorEnabled?: boolean;
};

export default function TwoFactor({
    requiresConfirmation = false,
    twoFactorEnabled = false,
}: Props) {
    const {
        qrCodeSvg,
        hasSetupData,
        manualSetupKey,
        clearSetupData,
        fetchSetupData,
        recoveryCodesList,
        fetchRecoveryCodes,
        errors,
    } = useTwoFactorAuth();
    const [showSetupModal, setShowSetupModal] = useState<boolean>(false);

    return (
        <MonitoringLayout>
            <Head title="Two-factor authentication" />

            <SettingsLayout
                title="Two-factor authentication"
                description="Manage your authenticator app and recovery codes."
            >
                <PageCard className="p-5 sm:p-7">
                    <div className="space-y-6">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <h2 className="font-ui text-lg font-semibold text-foreground">
                                Authenticator app
                            </h2>
                            <span
                                className={
                                    twoFactorEnabled
                                        ? 'inline-flex items-center gap-2 rounded-full border border-primary bg-primary/20 px-3 py-1 text-xs font-semibold tracking-[0.1em] text-brand-ink uppercase'
                                        : 'inline-flex items-center gap-2 rounded-full border border-border bg-muted px-3 py-1 text-xs font-semibold tracking-[0.1em] text-muted-foreground uppercase'
                                }
                            >
                                {twoFactorEnabled ? 'Enabled' : 'Disabled'}
                            </span>
                        </div>

                        <p className={surfaceMutedTextClass}>
                            {twoFactorEnabled
                                ? 'You will be prompted for a time-based authentication code whenever you sign in.'
                                : 'Enable two-factor authentication to require a secure code from your authenticator app during sign-in.'}
                        </p>

                        {twoFactorEnabled ? (
                            <Form {...disable.form()}>
                                {({ processing }) => (
                                    <Button
                                        variant="destructive"
                                        type="submit"
                                        disabled={processing}
                                        className={surfaceDangerButtonClass}
                                    >
                                        <ShieldBan className="size-4" />
                                        Disable 2FA
                                    </Button>
                                )}
                            </Form>
                        ) : hasSetupData ? (
                            <button
                                type="button"
                                onClick={() => setShowSetupModal(true)}
                                className="workspace-primary-action"
                            >
                                <ShieldCheck className="size-4" />
                                Continue setup
                            </button>
                        ) : (
                            <Form
                                {...enable.form()}
                                onSuccess={() => setShowSetupModal(true)}
                            >
                                {({ processing }) => (
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="workspace-primary-action"
                                    >
                                        <ShieldCheck className="size-4" />
                                        Enable 2FA
                                    </button>
                                )}
                            </Form>
                        )}
                    </div>
                </PageCard>

                {twoFactorEnabled ? (
                    <TwoFactorRecoveryCodes
                        recoveryCodesList={recoveryCodesList}
                        fetchRecoveryCodes={fetchRecoveryCodes}
                        errors={errors}
                    />
                ) : null}

                {showSetupModal && (
                    <Suspense
                        fallback={
                            <p role="status" className={surfaceMutedTextClass}>
                                Opening authenticator setup…
                            </p>
                        }
                    >
                        <TwoFactorSetupModal
                            isOpen
                            onClose={() => setShowSetupModal(false)}
                            requiresConfirmation={requiresConfirmation}
                            twoFactorEnabled={twoFactorEnabled}
                            qrCodeSvg={qrCodeSvg}
                            manualSetupKey={manualSetupKey}
                            clearSetupData={clearSetupData}
                            fetchSetupData={fetchSetupData}
                            errors={errors}
                        />
                    </Suspense>
                )}
            </SettingsLayout>
        </MonitoringLayout>
    );
}

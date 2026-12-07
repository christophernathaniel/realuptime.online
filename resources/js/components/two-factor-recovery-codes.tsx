import { Form } from '@inertiajs/react';
import { Eye, EyeOff, LockKeyhole, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import AlertError from '@/components/alert-error';
import { PageCard } from '@/components/monitoring/page-card';
import { Button } from '@/components/ui/button';
import {
    surfaceMutedTextClass,
    surfacePrimaryButtonClass,
    surfaceSecondaryButtonClass,
} from '@/lib/realuptime-theme';
import { regenerateRecoveryCodes } from '@/routes/two-factor';

type Props = {
    recoveryCodesList: string[];
    fetchRecoveryCodes: () => Promise<void>;
    errors: string[];
};

export default function TwoFactorRecoveryCodes({
    recoveryCodesList,
    fetchRecoveryCodes,
    errors,
}: Props) {
    const [codesAreVisible, setCodesAreVisible] = useState<boolean>(false);
    const [loading, setLoading] = useState(false);
    const canRegenerateCodes = recoveryCodesList.length > 0 && codesAreVisible;

    async function toggleCodesVisibility() {
        setCodesAreVisible(!codesAreVisible);
        if (codesAreVisible || recoveryCodesList.length || loading) return;
        setLoading(true);
        try {
            await fetchRecoveryCodes();
        } finally {
            setLoading(false);
        }
    }

    const RecoveryCodeIconComponent = codesAreVisible ? EyeOff : Eye;

    return (
        <PageCard className="p-5 sm:p-7">
            <div className="space-y-6">
                <div>
                    <h2 className="flex items-center gap-3 font-ui text-lg font-semibold text-foreground">
                        <LockKeyhole className="size-5 text-brand-ink" />
                        Recovery codes
                    </h2>
                    <p className="mt-2 text-[14px] leading-6 text-muted-foreground">
                        Recovery codes let you regain access if you lose your
                        authenticator device. Store them in a secure password
                        manager.
                    </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <Button
                        onClick={toggleCodesVisibility}
                        className={surfacePrimaryButtonClass}
                        aria-expanded={codesAreVisible}
                        aria-controls="recovery-codes-section"
                    >
                        <RecoveryCodeIconComponent
                            className="size-4"
                            aria-hidden="true"
                        />
                        {codesAreVisible ? 'Hide' : 'View'} recovery codes
                    </Button>

                    {canRegenerateCodes ? (
                        <Form
                            {...regenerateRecoveryCodes.form()}
                            options={{ preserveScroll: true }}
                            onSuccess={fetchRecoveryCodes}
                        >
                            {({ processing }) => (
                                <Button
                                    variant="secondary"
                                    type="submit"
                                    disabled={processing}
                                    className={surfaceSecondaryButtonClass}
                                    aria-describedby="regenerate-warning"
                                >
                                    <RefreshCw className="size-4" /> Regenerate
                                    codes
                                </Button>
                            )}
                        </Form>
                    ) : null}
                </div>

                <div id="recovery-codes-section" hidden={!codesAreVisible}>
                    <div className="space-y-3">
                        {errors?.length ? (
                            <AlertError errors={errors} />
                        ) : (
                            <>
                                {loading ? (
                                    <p
                                        role="status"
                                        className={surfaceMutedTextClass}
                                    >
                                        Loading recovery codes…
                                    </p>
                                ) : recoveryCodesList.length ? (
                                    <ul
                                        aria-label="Recovery codes"
                                        className="grid gap-2 rounded-2xl border border-border bg-muted p-4 font-mono text-sm text-foreground sm:grid-cols-2"
                                    >
                                        {recoveryCodesList.map((code) => (
                                            <li
                                                key={code}
                                                className="rounded-lg bg-card px-3 py-2 select-text"
                                            >
                                                {code}
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className={surfaceMutedTextClass}>
                                        No recovery codes are available.
                                    </p>
                                )}

                                <div className={surfaceMutedTextClass}>
                                    <p id="regenerate-warning">
                                        Each code works once. Regenerating
                                        replaces every existing code.
                                    </p>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </PageCard>
    );
}

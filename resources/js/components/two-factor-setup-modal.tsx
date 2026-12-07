import { Form } from '@inertiajs/react';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { Check, Copy, ScanLine } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import AlertError from '@/components/alert-error';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from '@/components/ui/input-otp';
import { Spinner } from '@/components/ui/spinner';
import { useClipboard } from '@/hooks/use-clipboard';
import { OTP_MAX_LENGTH } from '@/hooks/use-two-factor-auth';
import {
    surfacePrimaryButtonClass,
    surfaceSecondaryButtonClass,
} from '@/lib/realuptime-theme';
import { confirm } from '@/routes/two-factor';

function TwoFactorSetupStep({
    qrCodeSvg,
    manualSetupKey,
    buttonText,
    onNextStep,
    errors,
}: {
    qrCodeSvg: string | null;
    manualSetupKey: string | null;
    buttonText: string;
    onNextStep: () => void;
    errors: string[];
}) {
    const [copiedText, copy] = useClipboard();
    const IconComponent = copiedText === manualSetupKey ? Check : Copy;

    return errors?.length ? (
        <AlertError errors={errors} />
    ) : (
        <>
            <div className="mx-auto flex w-full max-w-64 justify-center rounded-xl border border-border bg-white p-4">
                <div className="aspect-square w-full">
                    <div className="z-10 flex h-full w-full items-center justify-center">
                        {qrCodeSvg ? (
                            <img
                                src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(qrCodeSvg)}`}
                                alt="Two-factor authentication QR code"
                                className="aspect-square w-full"
                            />
                        ) : (
                            <Spinner />
                        )}
                    </div>
                </div>
            </div>

            <div className="flex w-full">
                <Button
                    className={`${surfacePrimaryButtonClass} w-full`}
                    onClick={onNextStep}
                >
                    {buttonText}
                </Button>
            </div>

            <div className="relative flex w-full items-center justify-center text-[12px] tracking-[0.12em] text-muted-foreground uppercase">
                <div className="absolute inset-0 top-1/2 h-px w-full bg-border" />
                <span className="relative bg-card px-3 py-1">
                    Manual setup key
                </span>
            </div>

            <div className="flex w-full">
                <div className="flex w-full items-stretch overflow-hidden rounded-xl border border-border bg-muted">
                    {!manualSetupKey ? (
                        <div className="flex h-full w-full items-center justify-center p-4 text-muted-foreground">
                            <Spinner />
                        </div>
                    ) : (
                        <>
                            <input
                                type="text"
                                aria-label="Manual setup key"
                                readOnly
                                value={manualSetupKey}
                                className="h-full w-full bg-transparent px-4 py-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                            />
                            <button
                                type="button"
                                aria-label={
                                    copiedText === manualSetupKey
                                        ? 'Setup key copied'
                                        : 'Copy setup key'
                                }
                                onClick={() => copy(manualSetupKey)}
                                className="border-l border-border px-4 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                            >
                                <IconComponent className="size-4" />
                            </button>
                        </>
                    )}
                </div>
            </div>
        </>
    );
}

function TwoFactorVerificationStep({
    onClose,
    onBack,
}: {
    onClose: () => void;
    onBack: () => void;
}) {
    const [code, setCode] = useState<string>('');

    return (
        <Form
            {...confirm.form()}
            onSuccess={() => onClose()}
            resetOnError
            resetOnSuccess
        >
            {({
                processing,
                errors,
            }: {
                processing: boolean;
                errors?: { confirmTwoFactorAuthentication?: { code?: string } };
            }) => (
                <div className="relative w-full space-y-5">
                    <div className="flex w-full flex-col items-center space-y-3 py-2">
                        <InputOTP
                            id="otp"
                            autoFocus
                            name="code"
                            aria-label="Six-digit authentication code"
                            aria-describedby={
                                errors?.confirmTwoFactorAuthentication?.code
                                    ? 'setup-code-error'
                                    : undefined
                            }
                            maxLength={OTP_MAX_LENGTH}
                            onChange={setCode}
                            disabled={processing}
                            pattern={REGEXP_ONLY_DIGITS}
                        >
                            <InputOTPGroup className="gap-1 sm:gap-2">
                                {Array.from(
                                    { length: OTP_MAX_LENGTH },
                                    (_, index) => (
                                        <InputOTPSlot
                                            key={index}
                                            index={index}
                                            className="h-11 w-8 rounded-lg border border-border bg-muted text-base text-foreground shadow-none first:rounded-lg first:border last:rounded-lg min-[380px]:w-10 sm:h-12 sm:w-12"
                                        />
                                    ),
                                )}
                            </InputOTPGroup>
                        </InputOTP>
                        <InputError
                            id="setup-code-error"
                            message={
                                errors?.confirmTwoFactorAuthentication?.code
                            }
                        />
                    </div>

                    <div className="flex w-full gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            className={`flex-1 ${surfaceSecondaryButtonClass}`}
                            onClick={onBack}
                            disabled={processing}
                        >
                            Back
                        </Button>
                        <Button
                            type="submit"
                            className={`flex-1 ${surfacePrimaryButtonClass}`}
                            disabled={
                                processing || code.length < OTP_MAX_LENGTH
                            }
                        >
                            Confirm
                        </Button>
                    </div>
                </div>
            )}
        </Form>
    );
}

type Props = {
    isOpen: boolean;
    onClose: () => void;
    requiresConfirmation: boolean;
    twoFactorEnabled: boolean;
    qrCodeSvg: string | null;
    manualSetupKey: string | null;
    clearSetupData: () => void;
    fetchSetupData: () => Promise<void>;
    errors: string[];
};

export default function TwoFactorSetupModal({
    isOpen,
    onClose,
    requiresConfirmation,
    twoFactorEnabled,
    qrCodeSvg,
    manualSetupKey,
    clearSetupData,
    fetchSetupData,
    errors,
}: Props) {
    const [showVerificationStep, setShowVerificationStep] =
        useState<boolean>(false);

    const modalConfig = useMemo<{
        title: string;
        description: string;
        buttonText: string;
    }>(() => {
        if (twoFactorEnabled) {
            return {
                title: 'Two-factor authentication enabled',
                description:
                    'Two-factor authentication is now enabled. Scan the QR code or enter the setup key in your authenticator app.',
                buttonText: 'Close',
            };
        }

        if (showVerificationStep) {
            return {
                title: 'Verify authentication code',
                description:
                    'Enter the 6-digit code from your authenticator app.',
                buttonText: 'Continue',
            };
        }

        return {
            title: 'Enable two-factor authentication',
            description:
                'Scan the QR code or enter the setup key in your authenticator app to finish setup.',
            buttonText: 'Continue',
        };
    }, [twoFactorEnabled, showVerificationStep]);

    const handleModalNextStep = useCallback(() => {
        if (requiresConfirmation) {
            setShowVerificationStep(true);
            return;
        }

        clearSetupData();
        onClose();
    }, [requiresConfirmation, clearSetupData, onClose]);

    const resetModalState = useCallback(() => {
        setShowVerificationStep(false);

        if (twoFactorEnabled) {
            clearSetupData();
        }
    }, [twoFactorEnabled, clearSetupData]);

    useEffect(() => {
        if (isOpen && !qrCodeSvg) {
            fetchSetupData();
        }
    }, [isOpen, qrCodeSvg, fetchSetupData]);

    const handleClose = useCallback(() => {
        resetModalState();
        onClose();
    }, [onClose, resetModalState]);

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
            <DialogContent className="border-border bg-card text-foreground sm:max-w-md">
                <DialogHeader className="flex items-center justify-center gap-3">
                    <ScanLine
                        aria-hidden="true"
                        className="size-10 rounded-xl bg-primary/20 p-2 text-brand-ink"
                    />
                    <DialogTitle className="text-center text-[24px] font-semibold tracking-[-0.04em] text-foreground">
                        {modalConfig.title}
                    </DialogTitle>
                    <DialogDescription className="text-center text-[14px] leading-6 text-muted-foreground">
                        {modalConfig.description}
                    </DialogDescription>
                </DialogHeader>

                <div className="flex flex-col items-center space-y-5">
                    {showVerificationStep ? (
                        <TwoFactorVerificationStep
                            onClose={onClose}
                            onBack={() => setShowVerificationStep(false)}
                        />
                    ) : (
                        <TwoFactorSetupStep
                            qrCodeSvg={qrCodeSvg}
                            manualSetupKey={manualSetupKey}
                            buttonText={modalConfig.buttonText}
                            onNextStep={handleModalNextStep}
                            errors={errors}
                        />
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}

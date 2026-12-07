import { Form, Head } from '@inertiajs/react';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { useMemo, useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from '@/components/ui/input-otp';
import { OTP_MAX_LENGTH } from '@/hooks/use-two-factor-auth';
import AuthLayout from '@/layouts/auth-layout';
import {
    surfaceInputClass,
    surfaceLinkClass,
    surfaceMutedTextClass,
    surfacePrimaryButtonClass,
} from '@/lib/realuptime-theme';
import { store } from '@/routes/two-factor/login';

export default function TwoFactorChallenge() {
    const [showRecoveryInput, setShowRecoveryInput] = useState<boolean>(false);
    const [code, setCode] = useState<string>('');

    const authConfigContent = useMemo<{
        title: string;
        description: string;
        toggleText: string;
    }>(() => {
        if (showRecoveryInput) {
            return {
                title: 'Recovery code',
                description:
                    'Confirm access by entering one of your emergency recovery codes.',
                toggleText: 'use an authentication code instead',
            };
        }

        return {
            title: 'Authentication code',
            description:
                'Enter the code from your authenticator app to finish signing in.',
            toggleText: 'use a recovery code instead',
        };
    }, [showRecoveryInput]);

    const toggleRecoveryMode = (clearErrors: () => void): void => {
        setShowRecoveryInput(!showRecoveryInput);
        clearErrors();
        setCode('');
    };

    return (
        <AuthLayout
            title={authConfigContent.title}
            description={authConfigContent.description}
        >
            <Head title="Two-factor authentication" />

            <div className="space-y-6">
                <Form
                    {...store.form()}
                    className="space-y-5"
                    resetOnError
                    resetOnSuccess={!showRecoveryInput}
                >
                    {({ errors, processing, clearErrors }) => (
                        <>
                            {showRecoveryInput ? (
                                <div className="space-y-2.5">
                                    <Input
                                        aria-label="Recovery code"
                                        autoComplete="off"
                                        name="recovery_code"
                                        aria-invalid={!!errors.recovery_code}
                                        aria-describedby={
                                            errors.recovery_code
                                                ? 'recovery_code-error'
                                                : undefined
                                        }
                                        type="text"
                                        placeholder="Enter recovery code"
                                        autoFocus={showRecoveryInput}
                                        required
                                        className={surfaceInputClass}
                                    />
                                    <InputError
                                        id="recovery_code-error"
                                        message={errors.recovery_code}
                                    />
                                </div>
                            ) : (
                                <div className="space-y-4 text-center">
                                    <div className="flex justify-center">
                                        <InputOTP
                                            aria-label="Six-digit authentication code"
                                            aria-describedby={
                                                errors.code
                                                    ? 'code-error'
                                                    : undefined
                                            }
                                            aria-invalid={!!errors.code}
                                            name="code"
                                            maxLength={OTP_MAX_LENGTH}
                                            value={code}
                                            onChange={(value) => setCode(value)}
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
                                    </div>
                                    <InputError
                                        id="code-error"
                                        message={errors.code}
                                    />
                                </div>
                            )}

                            <Button
                                type="submit"
                                className={`${surfacePrimaryButtonClass} w-full`}
                                disabled={
                                    processing ||
                                    (!showRecoveryInput &&
                                        code.length < OTP_MAX_LENGTH)
                                }
                            >
                                Continue
                            </Button>

                            <div
                                className={`text-center ${surfaceMutedTextClass}`}
                            >
                                Or{' '}
                                <button
                                    type="button"
                                    className={surfaceLinkClass}
                                    onClick={() =>
                                        toggleRecoveryMode(clearErrors)
                                    }
                                >
                                    {authConfigContent.toggleText}
                                </button>
                            </div>
                        </>
                    )}
                </Form>
            </div>
        </AuthLayout>
    );
}

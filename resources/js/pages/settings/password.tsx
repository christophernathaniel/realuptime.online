import { Transition } from '@headlessui/react';
import { Form, Head } from '@inertiajs/react';
import { useRef } from 'react';
import PasswordController from '@/actions/App/Http/Controllers/Settings/PasswordController';
import InputError from '@/components/input-error';
import { PageCard } from '@/components/monitoring/page-card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import MonitoringLayout from '@/layouts/monitoring-layout';
import SettingsLayout from '@/layouts/settings/layout';
import {
    surfaceInputClass,
    surfaceLabelClass,
    surfaceMutedTextClass,
} from '@/lib/realuptime-theme';

export default function Password({
    requiresCurrentPassword,
}: {
    requiresCurrentPassword: boolean;
}) {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);

    return (
        <MonitoringLayout>
            <Head title="Password settings" />

            <SettingsLayout
                title="Password"
                description="Manage the password you use to sign in."
            >
                <PageCard className="max-w-3xl p-5 sm:p-7">
                    <div className="space-y-6">
                        <div>
                            <h2 className="font-ui text-lg font-semibold text-foreground">
                                {requiresCurrentPassword
                                    ? 'Update password'
                                    : 'Set password'}
                            </h2>
                            <p className="mt-2 text-[14px] leading-6 text-muted-foreground">
                                Choose a long, unique password for this account.
                            </p>
                        </div>

                        <Form
                            {...PasswordController.update.form()}
                            options={{ preserveScroll: true }}
                            resetOnError={[
                                'password',
                                'password_confirmation',
                                'current_password',
                            ]}
                            resetOnSuccess
                            onError={(errors) => {
                                if (errors.password) {
                                    passwordInput.current?.focus();
                                }

                                if (errors.current_password) {
                                    currentPasswordInput.current?.focus();
                                }
                            }}
                            className="space-y-6"
                        >
                            {({ errors, processing, recentlySuccessful }) => (
                                <>
                                    <div className="grid max-w-2xl gap-5 sm:grid-cols-2">
                                        {requiresCurrentPassword ? (
                                            <div className="grid gap-2.5 sm:col-span-2">
                                                <Label
                                                    htmlFor="current_password"
                                                    className={
                                                        surfaceLabelClass
                                                    }
                                                >
                                                    Current password
                                                </Label>
                                                <Input
                                                    id="current_password"
                                                    ref={currentPasswordInput}
                                                    name="current_password"
                                                    aria-invalid={
                                                        !!errors.current_password
                                                    }
                                                    aria-describedby={
                                                        errors.current_password
                                                            ? 'current_password-error'
                                                            : undefined
                                                    }
                                                    required
                                                    type="password"
                                                    className={
                                                        surfaceInputClass
                                                    }
                                                    autoComplete="current-password"
                                                    placeholder="Current password"
                                                />
                                                <InputError
                                                    id="current_password-error"
                                                    message={
                                                        errors.current_password
                                                    }
                                                />
                                            </div>
                                        ) : null}

                                        <div className="grid gap-2.5">
                                            <Label
                                                htmlFor="password"
                                                className={surfaceLabelClass}
                                            >
                                                New password
                                            </Label>
                                            <Input
                                                id="password"
                                                ref={passwordInput}
                                                name="password"
                                                aria-invalid={!!errors.password}
                                                aria-describedby={
                                                    errors.password
                                                        ? 'password-error'
                                                        : undefined
                                                }
                                                required
                                                type="password"
                                                className={surfaceInputClass}
                                                autoComplete="new-password"
                                                placeholder="New password"
                                            />
                                            <InputError
                                                id="password-error"
                                                message={errors.password}
                                            />
                                        </div>

                                        <div className="grid gap-2.5">
                                            <Label
                                                htmlFor="password_confirmation"
                                                className={surfaceLabelClass}
                                            >
                                                Confirm password
                                            </Label>
                                            <Input
                                                id="password_confirmation"
                                                name="password_confirmation"
                                                aria-invalid={
                                                    !!errors.password_confirmation
                                                }
                                                aria-describedby={
                                                    errors.password_confirmation
                                                        ? 'password_confirmation-error'
                                                        : undefined
                                                }
                                                required
                                                type="password"
                                                className={surfaceInputClass}
                                                autoComplete="new-password"
                                                placeholder="Confirm password"
                                            />
                                            <InputError
                                                id="password_confirmation-error"
                                                message={
                                                    errors.password_confirmation
                                                }
                                            />
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-3">
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            data-test="update-password-button"
                                            className="workspace-primary-action"
                                        >
                                            Save password
                                        </button>

                                        <Transition
                                            show={recentlySuccessful}
                                            enter="transition ease-in-out duration-200"
                                            enterFrom="opacity-0"
                                            leave="transition ease-in-out duration-200"
                                            leaveTo="opacity-0"
                                        >
                                            <p
                                                className={
                                                    surfaceMutedTextClass
                                                }
                                            >
                                                Password updated.
                                            </p>
                                        </Transition>
                                    </div>
                                </>
                            )}
                        </Form>
                    </div>
                </PageCard>
            </SettingsLayout>
        </MonitoringLayout>
    );
}

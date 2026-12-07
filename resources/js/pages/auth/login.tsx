import { Form, Head } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { OAuthProviderButtons } from '@/components/oauth-provider-buttons';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import AuthLayout from '@/layouts/auth-layout';
import {
    surfaceCheckboxClass,
    surfaceInputClass,
    surfaceLabelClass,
    surfaceMutedTextClass,
    surfacePrimaryButtonClass,
    surfaceSuccessClass,
} from '@/lib/realuptime-theme';
import { store } from '@/routes/login';

type Props = {
    status?: string;
    canResetPassword: boolean;
    canRegister: boolean;
    oauthProviders: Array<{
        key: string;
        label: string;
        enabled: boolean;
        redirectUrl: string;
    }>;
};

export default function Login({
    status,
    canResetPassword,
    canRegister,
    oauthProviders,
}: Props) {
    const hasOAuthProviders = oauthProviders.some(
        (provider) => provider.enabled,
    );

    return (
        <AuthLayout
            title="Sign in"
            description="Sign in to your RealUptime workspace."
            variant="form-only"
        >
            <Head title="Log in" />

            {status ? (
                <div role="status" className={surfaceSuccessClass}>
                    {status}
                </div>
            ) : null}

            {hasOAuthProviders ? (
                <>
                    <OAuthProviderButtons
                        providers={oauthProviders}
                        className="mb-6"
                    />

                    <div className="mb-6 flex items-center gap-3 font-ui text-xs font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                        <span className="h-px flex-1 bg-border" />
                        Or use email
                        <span className="h-px flex-1 bg-border" />
                    </div>
                </>
            ) : null}

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="flex flex-col gap-6"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-5">
                            <div className="grid gap-2.5">
                                <Label
                                    htmlFor="email"
                                    className={surfaceLabelClass}
                                >
                                    Email address
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    aria-invalid={!!errors.email}
                                    aria-describedby={
                                        errors.email ? 'email-error' : undefined
                                    }
                                    required
                                    autoFocus
                                    inputMode="email"
                                    autoComplete="email"
                                    placeholder="email@example.com"
                                    className={surfaceInputClass}
                                />
                                <InputError
                                    id="email-error"
                                    message={errors.email}
                                />
                            </div>

                            <div className="grid gap-2.5">
                                <div className="flex items-center gap-3">
                                    <Label
                                        htmlFor="password"
                                        className={surfaceLabelClass}
                                    >
                                        Password
                                    </Label>
                                    {canResetPassword ? (
                                        <TextLink
                                            href="/forgot-password"
                                            className="ml-auto text-sm"
                                        >
                                            Forgot password?
                                        </TextLink>
                                    ) : null}
                                </div>
                                <Input
                                    id="password"
                                    type="password"
                                    name="password"
                                    aria-invalid={!!errors.password}
                                    aria-describedby={
                                        errors.password
                                            ? 'password-error'
                                            : undefined
                                    }
                                    required
                                    autoComplete="current-password"
                                    placeholder="Password"
                                    className={surfaceInputClass}
                                />
                                <InputError
                                    id="password-error"
                                    message={errors.password}
                                />
                            </div>

                            <div className="flex items-center gap-3">
                                <Checkbox
                                    id="remember"
                                    name="remember"
                                    className={surfaceCheckboxClass}
                                />
                                <Label
                                    htmlFor="remember"
                                    className="cursor-pointer text-sm text-foreground"
                                >
                                    Keep this device signed in
                                </Label>
                            </div>

                            <Button
                                type="submit"
                                disabled={processing}
                                className={surfacePrimaryButtonClass}
                                data-test="login-button"
                            >
                                {processing ? <Spinner /> : null}
                                Log in
                            </Button>
                        </div>

                        {canRegister ? (
                            <div
                                className={`text-center ${surfaceMutedTextClass}`}
                            >
                                Don&apos;t have an account?{' '}
                                <TextLink href="/register">Create one</TextLink>
                            </div>
                        ) : null}
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}

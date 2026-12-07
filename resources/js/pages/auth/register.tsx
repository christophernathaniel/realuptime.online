import { Form, Head } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { OAuthProviderButtons } from '@/components/oauth-provider-buttons';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import AuthLayout from '@/layouts/auth-layout';
import {
    surfaceInputClass,
    surfaceLabelClass,
    surfaceMutedTextClass,
    surfacePrimaryButtonClass,
} from '@/lib/realuptime-theme';

type Props = {
    oauthProviders: Array<{
        key: string;
        label: string;
        enabled: boolean;
        redirectUrl: string;
    }>;
};

export default function Register({ oauthProviders }: Props) {
    const hasOAuthProviders = oauthProviders.some(
        (provider) => provider.enabled,
    );

    return (
        <AuthLayout
            title="Create your account"
            description="Set up a RealUptime workspace to monitor your services."
            variant="form-only"
        >
            <Head title="Register" />

            <p className="mb-5 text-sm leading-6 text-muted-foreground">
                By creating an account, you agree to the{' '}
                <TextLink href="/terms-and-conditions">
                    Terms and Conditions
                </TextLink>
                . See how we use your data in our{' '}
                <TextLink href="/privacy-policy">Privacy Policy</TextLink>.
            </p>

            {hasOAuthProviders ? (
                <>
                    <OAuthProviderButtons
                        providers={oauthProviders}
                        className="mb-6"
                    />

                    <div className="mb-6 flex items-center gap-3 font-ui text-xs font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                        <span className="h-px flex-1 bg-border" />
                        Or sign up with email
                        <span className="h-px flex-1 bg-border" />
                    </div>
                </>
            ) : null}

            <Form
                action="/register"
                method="post"
                resetOnSuccess={['password', 'password_confirmation']}
                disableWhileProcessing
                className="flex flex-col gap-6"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-5">
                            <div className="grid gap-2.5">
                                <Label
                                    htmlFor="name"
                                    className={surfaceLabelClass}
                                >
                                    Name
                                </Label>
                                <Input
                                    id="name"
                                    type="text"
                                    required
                                    autoFocus
                                    autoComplete="name"
                                    name="name"
                                    aria-invalid={!!errors.name}
                                    aria-describedby={
                                        errors.name ? 'name-error' : undefined
                                    }
                                    placeholder="Full name"
                                    className={surfaceInputClass}
                                />
                                <InputError
                                    id="name-error"
                                    message={errors.name}
                                />
                            </div>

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
                                    required
                                    inputMode="email"
                                    autoComplete="email"
                                    name="email"
                                    aria-invalid={!!errors.email}
                                    aria-describedby={
                                        errors.email ? 'email-error' : undefined
                                    }
                                    placeholder="email@example.com"
                                    className={surfaceInputClass}
                                />
                                <InputError
                                    id="email-error"
                                    message={errors.email}
                                />
                            </div>

                            <div className="grid gap-2.5">
                                <Label
                                    htmlFor="password"
                                    className={surfaceLabelClass}
                                >
                                    Password
                                </Label>
                                <Input
                                    id="password"
                                    type="password"
                                    required
                                    autoComplete="new-password"
                                    name="password"
                                    aria-invalid={!!errors.password}
                                    aria-describedby={
                                        errors.password
                                            ? 'password-error'
                                            : undefined
                                    }
                                    placeholder="Password"
                                    className={surfaceInputClass}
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
                                    type="password"
                                    required
                                    autoComplete="new-password"
                                    name="password_confirmation"
                                    aria-invalid={
                                        !!errors.password_confirmation
                                    }
                                    aria-describedby={
                                        errors.password_confirmation
                                            ? 'password_confirmation-error'
                                            : undefined
                                    }
                                    placeholder="Confirm password"
                                    className={surfaceInputClass}
                                />
                                <InputError
                                    id="password_confirmation-error"
                                    message={errors.password_confirmation}
                                />
                            </div>

                            <Button
                                type="submit"
                                disabled={processing}
                                className={surfacePrimaryButtonClass}
                                data-test="register-user-button"
                            >
                                {processing ? <Spinner /> : null}
                                Create account
                            </Button>
                        </div>

                        <div className={`text-center ${surfaceMutedTextClass}`}>
                            Already have an account?{' '}
                            <TextLink href="/login">Log in</TextLink>
                        </div>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}

import { Transition } from '@headlessui/react';
import { Form, Head, Link, router, usePage } from '@inertiajs/react';
import { CheckCircle2, Link2, Link2Off } from 'lucide-react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import DeleteUser from '@/components/delete-user';
import InputError from '@/components/input-error';
import { PageCard } from '@/components/monitoring/page-card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import MonitoringLayout from '@/layouts/monitoring-layout';
import SettingsLayout from '@/layouts/settings/layout';
import {
    surfaceInputClass,
    surfaceLabelClass,
    surfaceLinkClass,
    surfaceMutedTextClass,
    surfaceSecondaryButtonClass,
    surfaceSuccessClass,
} from '@/lib/realuptime-theme';
import { send } from '@/routes/verification';
import type { Auth } from '@/types/auth';

const sectionTitleClass = 'font-ui text-lg font-semibold text-foreground';
const sectionDescriptionClass =
    'mt-2 text-[14px] leading-6 text-muted-foreground';

export default function Profile({
    mustVerifyEmail,
    status,
    oauthProviders,
    passwordLoginEnabled,
}: {
    mustVerifyEmail: boolean;
    status?: string;
    oauthProviders: Array<{
        key: string;
        label: string;
        enabled: boolean;
        connected: boolean;
        connectedAs: string | null;
        avatarUrl: string | null;
        redirectUrl: string;
        disconnectUrl: string;
        canDisconnect: boolean;
    }>;
    passwordLoginEnabled: boolean;
}) {
    const page = usePage<{ auth: Auth }>();
    const user = page.props.auth.user;

    return (
        <MonitoringLayout>
            <Head title="Profile settings" />

            <SettingsLayout
                title="Profile"
                description="Manage your name, email address and connected sign-in methods."
            >
                <div
                    className={
                        oauthProviders.length
                            ? 'grid items-start gap-5 xl:grid-cols-2'
                            : 'max-w-3xl'
                    }
                >
                    <PageCard className="p-5 sm:p-7">
                        <div className="space-y-6">
                            <div>
                                <h2 className={sectionTitleClass}>
                                    Profile information
                                </h2>
                                <p className={sectionDescriptionClass}>
                                    Update your display name and sign-in email.
                                </p>
                            </div>

                            <Form
                                {...ProfileController.update.form()}
                                options={{ preserveScroll: true }}
                                className="space-y-6"
                            >
                                {({
                                    processing,
                                    recentlySuccessful,
                                    errors,
                                }) => (
                                    <>
                                        <div className="grid gap-5">
                                            <div className="grid gap-2.5">
                                                <Label
                                                    htmlFor="name"
                                                    className={
                                                        surfaceLabelClass
                                                    }
                                                >
                                                    Name
                                                </Label>
                                                <Input
                                                    id="name"
                                                    className={
                                                        surfaceInputClass
                                                    }
                                                    defaultValue={user.name}
                                                    name="name"
                                                    aria-invalid={!!errors.name}
                                                    aria-describedby={
                                                        errors.name
                                                            ? 'name-error'
                                                            : undefined
                                                    }
                                                    required
                                                    autoComplete="name"
                                                    placeholder="Full name"
                                                />
                                                <InputError
                                                    id="name-error"
                                                    message={errors.name}
                                                />
                                            </div>

                                            <div className="grid gap-2.5">
                                                <Label
                                                    htmlFor="email"
                                                    className={
                                                        surfaceLabelClass
                                                    }
                                                >
                                                    Email address
                                                </Label>
                                                <Input
                                                    id="email"
                                                    type="email"
                                                    readOnly={
                                                        user.is_main_admin
                                                    }
                                                    className={
                                                        surfaceInputClass
                                                    }
                                                    defaultValue={user.email}
                                                    name="email"
                                                    aria-invalid={
                                                        !!errors.email
                                                    }
                                                    aria-describedby={
                                                        errors.email
                                                            ? 'email-error'
                                                            : user.is_main_admin
                                                              ? 'main-admin-email-hint'
                                                              : undefined
                                                    }
                                                    required
                                                    autoComplete="username"
                                                    placeholder="Email address"
                                                />
                                                {user.is_main_admin && (
                                                    <p
                                                        id="main-admin-email-hint"
                                                        className="text-xs text-muted-foreground"
                                                    >
                                                        Your main admin email is
                                                        set in the site
                                                        configuration.
                                                    </p>
                                                )}
                                                <InputError
                                                    id="email-error"
                                                    message={errors.email}
                                                />
                                            </div>
                                        </div>

                                        {mustVerifyEmail &&
                                        user.email_verified_at === null ? (
                                            <div className="rounded-2xl border border-primary bg-primary/20 px-4 py-4 text-sm text-brand-ink">
                                                Your email address is not
                                                verified.{' '}
                                                <Link
                                                    href={send()}
                                                    as="button"
                                                    className={surfaceLinkClass}
                                                >
                                                    Resend verification email
                                                </Link>
                                            </div>
                                        ) : user.email_verified_at ? (
                                            <div className="text-sm text-muted-foreground">
                                                <span className="inline-flex items-center gap-2 font-medium">
                                                    <CheckCircle2 className="size-4 text-brand-ink" />
                                                    Email verified
                                                </span>
                                            </div>
                                        ) : null}

                                        {status === 'verification-link-sent' ? (
                                            <div
                                                className={surfaceSuccessClass}
                                            >
                                                A new verification link has been
                                                sent to your email address.
                                            </div>
                                        ) : null}

                                        <div className="flex flex-wrap items-center gap-3">
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                data-test="update-profile-button"
                                                className="workspace-primary-action"
                                            >
                                                Save changes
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
                                                    Profile updated.
                                                </p>
                                            </Transition>
                                        </div>
                                    </>
                                )}
                            </Form>
                        </div>
                    </PageCard>

                    {oauthProviders.length > 0 ? (
                        <PageCard className="p-5 sm:p-7">
                            <div className="space-y-6">
                                <div>
                                    <h2 className={sectionTitleClass}>
                                        Connected sign-in providers
                                    </h2>
                                    <p className={sectionDescriptionClass}>
                                        Choose which providers you can use to
                                        sign in.
                                    </p>
                                </div>

                                <div className="@container grid gap-3">
                                    {oauthProviders.map((provider) => (
                                        <div
                                            key={provider.key}
                                            className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 @lg:flex-row @lg:items-center @lg:justify-between"
                                        >
                                            <div className="flex items-center gap-3">
                                                {provider.avatarUrl ? (
                                                    <img
                                                        src={provider.avatarUrl}
                                                        alt={provider.label}
                                                        className="size-11 rounded-full border border-border object-cover"
                                                    />
                                                ) : (
                                                    <div className="inline-flex size-11 items-center justify-center rounded-full border border-border bg-muted text-[15px] font-semibold text-foreground">
                                                        {provider.label.slice(
                                                            0,
                                                            1,
                                                        )}
                                                    </div>
                                                )}
                                                <div>
                                                    <div className="text-[15px] font-semibold text-foreground">
                                                        {provider.label}
                                                    </div>
                                                    <div className="mt-1 text-sm text-muted-foreground">
                                                        {provider.connected
                                                            ? `Connected as ${provider.connectedAs ?? provider.label}`
                                                            : 'Not connected'}
                                                    </div>
                                                </div>
                                            </div>

                                            {provider.connected ? (
                                                <button
                                                    type="button"
                                                    className={`${surfaceSecondaryButtonClass} inline-flex items-center justify-center gap-2 px-4 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50`}
                                                    disabled={
                                                        !provider.canDisconnect
                                                    }
                                                    onClick={() =>
                                                        router.delete(
                                                            provider.disconnectUrl,
                                                            {
                                                                preserveScroll: true,
                                                            },
                                                        )
                                                    }
                                                >
                                                    <Link2Off className="size-4" />
                                                    Disconnect
                                                </button>
                                            ) : (
                                                <a
                                                    href={provider.redirectUrl}
                                                    className={`${surfaceSecondaryButtonClass} inline-flex items-center justify-center gap-2 px-4 text-sm font-medium`}
                                                >
                                                    <Link2 className="size-4" />
                                                    Connect
                                                </a>
                                            )}
                                        </div>
                                    ))}
                                </div>

                                {!passwordLoginEnabled ? (
                                    <p className={surfaceMutedTextClass}>
                                        <Link
                                            href="/settings/password"
                                            className={surfaceLinkClass}
                                        >
                                            Set a password
                                        </Link>{' '}
                                        before disconnecting your last sign-in
                                        provider.
                                    </p>
                                ) : null}
                            </div>
                        </PageCard>
                    ) : null}
                </div>
                <DeleteUser />
            </SettingsLayout>
        </MonitoringLayout>
    );
}

import { Form } from '@inertiajs/react';
import { useRef } from 'react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import InputError from '@/components/input-error';
import { PageCard } from '@/components/monitoring/page-card';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    surfaceDangerButtonClass,
    surfaceInputClass,
    surfaceLabelClass,
    surfaceSecondaryButtonClass,
} from '@/lib/realuptime-theme';

export default function DeleteUser() {
    const passwordInput = useRef<HTMLInputElement>(null);

    return (
        <PageCard className="p-5 sm:p-7">
            <div className="space-y-6">
                <div>
                    <h2 className="font-ui text-lg font-semibold text-foreground">
                        Delete account
                    </h2>
                    <p className="mt-2 text-[14px] leading-6 text-muted-foreground">
                        Permanently remove this account, including monitor
                        configuration, incidents, notifications, and public
                        status pages.
                    </p>
                </div>

                <Dialog>
                    <DialogTrigger asChild>
                        <Button
                            variant="destructive"
                            data-test="delete-user-button"
                            className={surfaceDangerButtonClass}
                        >
                            Delete account
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="border-border bg-card text-foreground sm:max-w-xl">
                        <DialogTitle className="text-[22px] font-semibold tracking-[-0.04em] text-foreground">
                            Delete this account?
                        </DialogTitle>
                        <DialogDescription className="text-[14px] leading-6 text-muted-foreground">
                            Once deleted, all monitors, incidents,
                            notifications, and status pages tied to this account
                            are permanently removed. Enter your password to
                            confirm.
                        </DialogDescription>

                        <Form
                            {...ProfileController.destroy.form()}
                            options={{ preserveScroll: true }}
                            onError={() => passwordInput.current?.focus()}
                            resetOnSuccess
                            className="space-y-6"
                        >
                            {({ resetAndClearErrors, processing, errors }) => (
                                <>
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
                                            name="password"
                                            aria-invalid={!!errors.password}
                                            aria-describedby={
                                                errors.password
                                                    ? 'password-error'
                                                    : undefined
                                            }
                                            ref={passwordInput}
                                            placeholder="Password"
                                            autoComplete="current-password"
                                            className={surfaceInputClass}
                                        />

                                        <InputError
                                            id="password-error"
                                            message={errors.password}
                                        />
                                    </div>

                                    <DialogFooter className="gap-3">
                                        <DialogClose asChild>
                                            <Button
                                                type="button"
                                                variant="secondary"
                                                className={
                                                    surfaceSecondaryButtonClass
                                                }
                                                onClick={() =>
                                                    resetAndClearErrors()
                                                }
                                            >
                                                Cancel
                                            </Button>
                                        </DialogClose>

                                        <Button
                                            variant="destructive"
                                            disabled={processing}
                                            className={surfaceDangerButtonClass}
                                            asChild
                                        >
                                            <button
                                                type="submit"
                                                data-test="confirm-delete-user-button"
                                            >
                                                Delete account
                                            </button>
                                        </Button>
                                    </DialogFooter>
                                </>
                            )}
                        </Form>
                    </DialogContent>
                </Dialog>
            </div>
        </PageCard>
    );
}

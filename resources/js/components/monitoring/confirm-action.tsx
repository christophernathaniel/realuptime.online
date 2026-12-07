import { router } from '@inertiajs/react';
import * as Dialog from '@radix-ui/react-dialog';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

type Confirmation = {
    title: string;
    description: string;
    confirmLabel: string;
    cancelLabel?: string;
    destructive?: boolean;
};

type ConfirmationRequest = Confirmation & {
    trigger: Element | null;
    settle: (accepted: boolean) => void;
};

let ask: ((options: Confirmation) => Promise<boolean>) | undefined;

export function confirmAction(options: Confirmation): Promise<boolean> {
    return ask?.(options) ?? Promise.resolve(false);
}

export function ConfirmationHost() {
    const [request, setRequest] = useState<ConfirmationRequest | null>(null);
    const cancelButton = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        let active: ConfirmationRequest | null = null;
        ask = (options) => {
            if (active) return Promise.resolve(false);

            return new Promise<boolean>((resolve) => {
                const next: ConfirmationRequest = {
                    ...options,
                    trigger: document.activeElement,
                    settle(accepted) {
                        if (active !== next) return;
                        active = null;
                        setRequest(null);
                        resolve(accepted);
                    },
                };
                active = next;
                setRequest(next);
            });
        };

        const dismiss = () => active?.settle(false);
        const stopOnStart = router.on('start', ({ detail }) => {
            if (!detail.visit.async) dismiss();
        });
        const stopOnNavigate = router.on('navigate', dismiss);
        return () => {
            ask = undefined;
            stopOnStart();
            stopOnNavigate();
            dismiss();
        };
    }, []);

    if (!request) return null;

    return (
        <Dialog.Root
            open
            onOpenChange={(open) => !open && request.settle(false)}
        >
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-[70] bg-black/35" />
                <Dialog.Content
                    role="alertdialog"
                    className="workspace-app fixed top-1/2 left-1/2 z-[71] max-h-[calc(100dvh-2rem)] w-[min(28rem,calc(100%-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto overscroll-contain rounded-2xl border border-border bg-card p-5 font-sans text-card-foreground shadow-2xl sm:p-7"
                    onOpenAutoFocus={(event) => {
                        event.preventDefault();
                        cancelButton.current?.focus();
                    }}
                    onCloseAutoFocus={(event) => {
                        event.preventDefault();
                        if (
                            request.trigger instanceof HTMLElement &&
                            request.trigger.isConnected
                        ) {
                            request.trigger.focus({ preventScroll: true });
                        }
                    }}
                >
                    <Dialog.Title className="text-xl leading-tight font-semibold tracking-tight break-words">
                        {request.title}
                    </Dialog.Title>
                    <Dialog.Description className="mt-2 text-sm leading-6 break-words text-muted-foreground">
                        {request.description}
                    </Dialog.Description>
                    <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-border pt-4">
                        <button
                            ref={cancelButton}
                            type="button"
                            className="min-h-10 rounded-lg bg-muted px-4 text-sm font-semibold text-foreground hover:bg-secondary"
                            onClick={() => request.settle(false)}
                        >
                            {request.cancelLabel ?? 'Cancel'}
                        </button>
                        <button
                            type="button"
                            className={cn(
                                'min-h-10 rounded-lg px-4 text-sm font-semibold',
                                request.destructive
                                    ? 'bg-red-700 text-white hover:bg-red-800'
                                    : 'bg-foreground text-background hover:bg-foreground/85',
                            )}
                            onClick={() => request.settle(true)}
                        >
                            {request.confirmLabel}
                        </button>
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}

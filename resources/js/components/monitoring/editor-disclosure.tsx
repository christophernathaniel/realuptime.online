import * as Dialog from '@radix-ui/react-dialog';
import { Pencil, Plus, X } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';

export function EditorDisclosure({
    label,
    title = label,
    primary = false,
    initiallyOpen = false,
    children,
}: {
    label: string;
    title?: string;
    primary?: boolean;
    initiallyOpen?: boolean;
    children: (close: () => void) => ReactNode;
}) {
    const [open, setOpen] = useState(initiallyOpen);
    const Icon = primary ? Plus : Pencil;
    return (
        <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger asChild>
                <button
                    type="button"
                    className={
                        primary
                            ? 'workspace-primary-action'
                            : 'inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground hover:bg-muted'
                    }
                >
                    <Icon aria-hidden className="size-4" />
                    {label}
                </button>
            </Dialog.Trigger>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-50 bg-black/35" />
                <Dialog.Content
                    aria-describedby={undefined}
                    className="workspace-app fixed inset-y-0 right-0 z-50 flex w-full flex-col border-l border-border bg-card text-foreground shadow-2xl sm:max-w-xl"
                >
                    <header className="flex items-center justify-between gap-4 border-b border-border px-5 py-5 sm:px-7">
                        <Dialog.Title className="text-xl font-semibold tracking-tight">
                            {title}
                        </Dialog.Title>
                        <Dialog.Close
                            aria-label="Close editor"
                            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-border hover:bg-muted"
                        >
                            <X className="size-4" />
                        </Dialog.Close>
                    </header>
                    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 sm:p-7">
                        {children(() => setOpen(false))}
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}

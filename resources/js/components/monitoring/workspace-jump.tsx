import { router } from '@inertiajs/react';
import { CornerDownLeft, Search } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import {
    Dialog,
    DialogContent,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

export type WorkspaceDestination = {
    label: string;
    href: string;
    icon: LucideIcon;
};

export default function WorkspaceJump({
    destinations,
}: {
    destinations: WorkspaceDestination[];
}) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [selected, setSelected] = useState('');
    const listId = useId();
    const results = destinations.filter(({ label }) =>
        label.toLowerCase().includes(query.trim().toLowerCase()),
    );
    const active = results.find(({ href }) => href === selected) ?? results[0];
    const opener = useRef<HTMLElement | null>(null);

    function changeOpen(value: boolean) {
        if (value) {
            opener.current =
                document.activeElement instanceof HTMLElement
                    ? document.activeElement
                    : null;
            setQuery('');
            setSelected('');
        }
        setOpen(value);
    }

    useEffect(() => {
        function handleShortcut(event: globalThis.KeyboardEvent) {
            if (
                !(event.metaKey || event.ctrlKey) ||
                event.key.toLowerCase() !== 'k' ||
                event.shiftKey ||
                event.altKey ||
                event.isComposing
            )
                return;
            // Leave other open dialogs in charge of their own keyboard focus.
            if (
                !open &&
                document.querySelector(
                    '[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"], dialog[open]',
                )
            )
                return;
            event.preventDefault();
            if (!event.repeat) changeOpen(!open);
        }
        window.addEventListener('keydown', handleShortcut);
        return () => window.removeEventListener('keydown', handleShortcut);
    }, [open]);

    function choose(item: WorkspaceDestination) {
        setOpen(false);
        router.visit(item.href);
    }

    function handleKey(event: KeyboardEvent<HTMLInputElement>) {
        if (!active || event.nativeEvent.isComposing) return;
        if (event.key === 'Enter') {
            event.preventDefault();
            choose(active);
        } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            const direction = event.key === 'ArrowDown' ? 1 : -1;
            const index =
                (results.indexOf(active) + direction + results.length) %
                results.length;
            setSelected(results[index].href);
            document
                .getElementById(`${listId}-${index}`)
                ?.scrollIntoView({ block: 'nearest' });
        }
    }

    return (
        <Dialog open={open} onOpenChange={changeOpen}>
            <DialogTrigger asChild>
                <button
                    type="button"
                    aria-label="Go to a page or action"
                    aria-keyshortcuts="Control+k Meta+k"
                    title="Go to a page or action (Ctrl or ⌘ K)"
                    className="inline-flex h-10 min-w-10 items-center justify-center gap-2 rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground xl:border xl:border-border xl:px-2.5"
                >
                    <Search className="size-4" aria-hidden />
                    <span className="hidden font-ui text-xs tracking-[0.08em] uppercase xl:inline">
                        Go to
                    </span>
                    <kbd className="hidden rounded bg-muted px-1.5 py-0.5 text-[0.65rem] xl:inline">
                        Ctrl K
                    </kbd>
                </button>
            </DialogTrigger>
            <DialogContent
                aria-describedby={undefined}
                className="workspace-app top-[12dvh] flex max-h-[74dvh] translate-y-0 flex-col gap-0 overflow-hidden rounded-2xl border-border bg-card p-0 shadow-2xl sm:max-w-xl [&>button]:top-3 [&>button]:right-3 [&>button]:grid [&>button]:size-8 [&>button]:place-items-center"
                onCloseAutoFocus={(event) => {
                    if (
                        opener.current?.isConnected &&
                        opener.current !== document.body
                    ) {
                        event.preventDefault();
                        opener.current.focus({ preventScroll: true });
                    }
                }}
            >
                <DialogTitle className="sr-only">
                    Go to a page or action
                </DialogTitle>
                <div className="flex items-center gap-3 border-b border-border py-4 pr-12 pl-5">
                    <Search
                        aria-hidden
                        className="size-5 shrink-0 text-muted-foreground"
                    />
                    <input
                        aria-label="Find a page or action"
                        aria-controls={listId}
                        aria-expanded="true"
                        aria-autocomplete="list"
                        aria-activedescendant={
                            active
                                ? `${listId}-${results.indexOf(active)}`
                                : undefined
                        }
                        role="combobox"
                        autoComplete="off"
                        spellCheck={false}
                        className="w-full bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground"
                        placeholder="Find a page or action…"
                        value={query}
                        onChange={(event) => {
                            setQuery(event.target.value);
                            setSelected('');
                        }}
                        onKeyDown={handleKey}
                    />
                </div>
                <div
                    id={listId}
                    role="listbox"
                    aria-label="Pages and actions"
                    className="min-h-0 overflow-y-auto overscroll-contain p-2"
                >
                    {results.map((item, index) => (
                        <button
                            id={`${listId}-${index}`}
                            key={item.href}
                            role="option"
                            aria-selected={active?.href === item.href}
                            type="button"
                            tabIndex={-1}
                            onMouseDown={(event) => event.preventDefault()}
                            onPointerMove={(event) => {
                                if (event.pointerType === 'mouse')
                                    setSelected(item.href);
                            }}
                            onClick={() => choose(item)}
                            className={cn(
                                'flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-1.5 text-left text-sm font-medium',
                                active?.href === item.href &&
                                    'bg-accent text-accent-foreground',
                            )}
                        >
                            <item.icon
                                aria-hidden
                                className="size-4 text-muted-foreground"
                            />
                            <span className="flex-1">{item.label}</span>
                            {active?.href === item.href && (
                                <CornerDownLeft
                                    aria-hidden
                                    className="size-3.5 text-muted-foreground"
                                />
                            )}
                        </button>
                    ))}
                </div>
                {results.length === 0 && (
                    <p
                        role="status"
                        className="px-5 pb-5 text-sm text-muted-foreground"
                    >
                        No matching pages or actions.
                    </p>
                )}
            </DialogContent>
        </Dialog>
    );
}

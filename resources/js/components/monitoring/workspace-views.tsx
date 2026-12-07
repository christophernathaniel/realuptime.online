import { router, usePage } from '@inertiajs/react';
import { cn } from '@/lib/utils';

export function workspaceViewUrl(url: string, view: string): string {
    const next = new URL(url, 'http://localhost');
    next.searchParams.set('view', view);
    return next.pathname + next.search + next.hash;
}

export function WorkspaceViews({
    label,
    views,
    current,
}: {
    label: string;
    views: { key: string; label: string; count?: number | string }[];
    current: string;
}) {
    const { url } = usePage();
    return (
        <nav
            aria-label={label}
            className="flex flex-wrap gap-x-5 gap-y-1 border-b border-border sm:gap-x-7"
        >
            {views.map((view) => {
                const href = workspaceViewUrl(url, view.key);
                return (
                    <a
                        key={view.key}
                        href={href}
                        aria-current={current === view.key ? 'page' : undefined}
                        onClick={(event) => {
                            if (
                                event.button !== 0 ||
                                event.metaKey ||
                                event.ctrlKey ||
                                event.altKey ||
                                event.shiftKey
                            )
                                return;
                            event.preventDefault();
                            if (current !== view.key)
                                router.push({
                                    url: href,
                                    preserveState: true,
                                    preserveScroll: true,
                                });
                        }}
                        className={cn(
                            '-mb-px inline-flex min-h-11 items-center gap-1.5 border-b-2 border-transparent px-0.5 text-sm font-medium text-muted-foreground hover:text-foreground',
                            current === view.key &&
                                'border-foreground text-foreground',
                        )}
                    >
                        {view.label}
                        {view.count !== undefined && (
                            <span className="inline-flex min-w-5 justify-center rounded-full bg-muted px-1.5 py-0.5 text-[11px] tabular-nums">
                                {view.count}
                            </span>
                        )}
                    </a>
                );
            })}
        </nav>
    );
}

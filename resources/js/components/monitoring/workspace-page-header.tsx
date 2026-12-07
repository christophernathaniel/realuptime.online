import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';

export function WorkspacePageHeader({
    title,
    description,
    actions,
    back,
}: {
    title: string;
    description?: ReactNode;
    actions?: ReactNode;
    back?: { href: string; label: string };
}) {
    return (
        <header className="min-w-0">
            {back && (
                <Link
                    href={back.href}
                    className="mb-2 inline-flex min-h-9 items-center gap-2 rounded text-sm font-medium text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    {back.label}
                </Link>
            )}
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
                <div className="min-w-0">
                    <h1 className="font-display text-[2rem] leading-tight font-medium tracking-[0.04em] break-words text-foreground uppercase sm:text-[2.35rem]">
                        {title}
                    </h1>
                    {description && (
                        <div className="mt-2 max-w-prose text-sm leading-relaxed text-muted-foreground">
                            {description}
                        </div>
                    )}
                </div>
                {actions && (
                    <div className="flex max-w-full flex-wrap items-center gap-2">
                        {actions}
                    </div>
                )}
            </div>
        </header>
    );
}

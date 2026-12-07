import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

type PaginationStripProps = {
    currentPage: number;
    lastPage: number;
    from: number | null;
    to: number | null;
    total: number;
    previousPageUrl: string | null;
    nextPageUrl: string | null;
    className?: string;
    label?: string;
};

function PageLink({
    href,
    previous,
}: {
    href: string | null;
    previous?: boolean;
}) {
    const Icon = previous ? ChevronLeft : ChevronRight;
    const label = previous ? 'Previous page' : 'Next page';
    const style =
        'inline-flex size-10 shrink-0 items-center justify-center rounded-lg border border-border';
    return href ? (
        <Link
            href={href}
            preserveScroll
            aria-label={label}
            title={label}
            rel={previous ? 'prev' : 'next'}
            className={cn(style, 'bg-card text-foreground hover:bg-secondary')}
        >
            <Icon aria-hidden="true" className="size-4" />
        </Link>
    ) : (
        <button
            type="button"
            disabled
            aria-label={label}
            className={cn(style, 'text-muted-foreground opacity-45')}
        >
            <Icon aria-hidden="true" className="size-4" />
        </button>
    );
}

export function PaginationStrip({
    currentPage,
    lastPage,
    from,
    to,
    total,
    previousPageUrl,
    nextPageUrl,
    className,
    label = 'Pagination',
}: PaginationStripProps) {
    if (lastPage <= 1) return null;

    return (
        <nav
            aria-label={label}
            className={cn(
                'flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-border pt-3 text-xs text-muted-foreground tabular-nums',
                className,
            )}
        >
            <span>
                {from ?? 0}–{to ?? 0} of {total}
            </span>
            <div className="flex items-center gap-2">
                <PageLink href={previousPageUrl} previous />
                <span aria-live="polite">
                    Page {currentPage} of {lastPage}
                </span>
                <PageLink href={nextPageUrl} />
            </div>
        </nav>
    );
}

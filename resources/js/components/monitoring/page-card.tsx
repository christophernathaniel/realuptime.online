import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export function PageCard({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div
            className={cn(
                'min-w-0 rounded-[1.65rem] border border-border bg-card text-card-foreground shadow-[0_2px_6px_rgba(20,31,52,.025)]',
                className,
            )}
            {...props}
        />
    );
}

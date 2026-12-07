import type { LucideIcon } from 'lucide-react';
import { PageCard } from '@/components/monitoring/page-card';

export function WorkspaceEmpty({
    icon: Icon,
    title,
    description,
}: {
    icon: LucideIcon;
    title: string;
    description: string;
}) {
    return (
        <PageCard className="flex flex-col items-center px-5 py-10 text-center sm:py-14">
            <div className="mb-4 grid size-11 place-items-center rounded-2xl bg-muted text-muted-foreground">
                <Icon aria-hidden className="size-5" />
            </div>
            <h2 className="text-base font-semibold text-foreground">{title}</h2>
            <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
                {description}
            </p>
        </PageCard>
    );
}

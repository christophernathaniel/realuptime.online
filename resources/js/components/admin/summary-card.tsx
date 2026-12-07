import { PageCard } from '@/components/monitoring/page-card';

export function SummaryCard({
    label,
    value,
}: {
    label: string;
    value: number;
}) {
    return (
        <PageCard className="flex flex-col gap-2 px-4 py-4 sm:px-5">
            <span className="font-ui text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                {label}
            </span>
            <span className="font-display text-3xl leading-none text-foreground tabular-nums">
                {value}
            </span>
        </PageCard>
    );
}

import { ArrowDown, ArrowUp, CircleHelp, Pause } from 'lucide-react';
import { cn } from '@/lib/utils';

const states = {
    up: {
        icon: ArrowUp,
        tone: 'bg-positive/12 text-positive',
        dot: 'bg-positive',
    },
    down: {
        icon: ArrowDown,
        tone: 'bg-negative/12 text-negative',
        dot: 'bg-negative',
    },
    paused: {
        icon: Pause,
        tone: 'bg-muted text-muted-foreground',
        dot: 'bg-muted-foreground',
    },
    unknown: {
        icon: CircleHelp,
        tone: 'bg-muted text-muted-foreground',
        dot: 'bg-muted-foreground',
    },
};
function getState(status: string) {
    return Object.hasOwn(states, status)
        ? states[status as keyof typeof states]
        : states.unknown;
}
export function StatusChip({
    status,
    large = false,
}: {
    status: string;
    large?: boolean;
}) {
    const { icon: Icon, tone } = getState(status);
    return (
        <span
            role="img"
            aria-label={`Status: ${status}`}
            className={cn(
                'inline-flex shrink-0 items-center justify-center rounded-xl',
                tone,
                large ? 'size-11' : 'size-8',
            )}
        >
            <Icon
                aria-hidden="true"
                className={large ? 'size-5' : 'size-4'}
                strokeWidth={2.4}
            />
        </span>
    );
}
export function StatusDot({ status }: { status: string }) {
    return (
        <span
            role="img"
            aria-label={`Status: ${status}`}
            className={cn(
                'inline-flex size-2 shrink-0 rounded-full',
                getState(status).dot,
            )}
        />
    );
}

import { cn } from '@/lib/utils';
import type { MonitorBarState } from '@/types/monitoring';

const tones: Record<MonitorBarState, string> = {
    up: 'fill-positive',
    down: 'fill-negative',
    unknown: 'fill-input',
};

export function UptimeBars({
    bars,
    compact = false,
}: {
    bars: MonitorBarState[];
    compact?: boolean;
}) {
    const paths: Record<MonitorBarState, string[]> = {
        up: [],
        down: [],
        unknown: [],
    };
    bars.forEach((state, index) =>
        paths[state].push(`M${index * 6} 0h4v18h-4z`),
    );
    const summary = `Uptime history: ${paths.up.length} up, ${paths.down.length} down, ${paths.unknown.length} unknown intervals`;
    return (
        <svg
            role="img"
            aria-label={summary}
            viewBox={`0 0 ${Math.max(1, bars.length * 6)} 18`}
            preserveAspectRatio="none"
            className={cn('w-full', compact ? 'h-4' : 'h-5')}
        >
            {(Object.keys(tones) as MonitorBarState[]).map(
                (state) =>
                    paths[state].length > 0 && (
                        <path
                            key={state}
                            d={paths[state].join(' ')}
                            className={tones[state]}
                        />
                    ),
            )}
        </svg>
    );
}

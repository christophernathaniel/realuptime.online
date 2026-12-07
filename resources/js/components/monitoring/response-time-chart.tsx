import { useId, useMemo, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import type { ResponsePoint } from '@/types/monitoring';

const tones = {
    up: 'var(--brand-ink)',
    warning: 'var(--warning)',
    down: 'var(--negative)',
};
const ticks = [4, 3, 2, 1, 0];

function plotResponseTimes(points: ResponsePoint[]) {
    const peak = points.reduce(
        (highest, point) => Math.max(highest, point.value ?? 0),
        100,
    );
    const step = 10 ** Math.floor(Math.log10(peak) - 1);
    const max = Math.ceil(peak / (4 * step)) * (4 * step);
    const first = points[0]?.bucketIndex ?? 0;
    const last = points[points.length - 1]?.bucketIndex ?? points.length - 1;

    const plotted = points.map((point, index) => {
        const bucket = point.bucketIndex ?? index;
        return {
            ...point,
            bucket,
            x: first === last ? 50 : ((bucket - first) / (last - first)) * 100,
            y: point.value === null ? null : (1 - point.value / max) * 100,
        };
    });
    const trace: string[] = [];
    const markers = plotted.filter((point, index) => {
        const previous = plotted[index - 1];
        const next = plotted[index + 1];
        const connectsBefore =
            previous?.y != null && previous.bucket === point.bucket - 1;
        const connectsAfter =
            next?.y != null && next.bucket === point.bucket + 1;
        if (point.y !== null) {
            trace.push(
                `${connectsBefore ? 'L' : 'M'}${point.x.toFixed(3)} ${point.y.toFixed(3)}`,
            );
        }
        return (
            point.status !== 'up' ||
            (point.y !== null &&
                (points.length <= 48 || (!connectsBefore && !connectsAfter)))
        );
    });

    return { max, plotted, markers, trace: trace.join(' ') };
}

export function ResponseTimeChart({ points }: { points: ResponsePoint[] }) {
    const { max, plotted, markers, trace } = useMemo(
        () => plotResponseTimes(points),
        [points],
    );
    const helpId = useId();
    const [selectedLabel, setSelectedLabel] = useState<string | null>(null);
    if (points.length === 0) {
        return (
            <p className="rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
                No response times recorded for this period.
            </p>
        );
    }
    const first = points[0];
    const last = points[points.length - 1];
    const selectedIndex = plotted.findIndex(
        (point) => point.label === selectedLabel,
    );
    const index = selectedIndex < 0 ? plotted.length - 1 : selectedIndex;
    const selected = plotted[index];
    const reading =
        selected.value === null ? 'No response time' : `${selected.value} ms`;
    const status = { up: 'Up', warning: 'Slow', down: 'Down' }[selected.status];

    function inspectAtPointer(event: PointerEvent<HTMLDivElement>) {
        const bounds = event.currentTarget.getBoundingClientRect();
        if (!bounds.width) return;
        const position = ((event.clientX - bounds.left) / bounds.width) * 100;
        const nearest = plotted.reduce((best, point) =>
            Math.abs(point.x - position) < Math.abs(best.x - position)
                ? point
                : best,
        );
        setSelectedLabel(nearest.label);
    }

    function inspectWithKeyboard(event: KeyboardEvent<HTMLDivElement>) {
        let next = index;
        switch (event.key) {
            case 'ArrowLeft':
            case 'ArrowDown':
                next = Math.max(0, index - 1);
                break;
            case 'ArrowRight':
            case 'ArrowUp':
                next = Math.min(plotted.length - 1, index + 1);
                break;
            case 'Home':
                next = 0;
                break;
            case 'End':
                next = plotted.length - 1;
                break;
            default:
                return;
        }
        event.preventDefault();
        setSelectedLabel(plotted[next].label);
    }

    return (
        <figure className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 text-xs text-muted-foreground tabular-nums">
            <figcaption className="col-span-full mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <strong className="text-xl font-semibold tracking-tight text-foreground">
                    {reading}
                </strong>
                <span>{selected.label}</span>
                <span className="inline-flex items-center gap-1.5 text-foreground">
                    <span
                        className="size-2 rounded-full"
                        style={{ backgroundColor: tones[selected.status] }}
                    />
                    {status}
                </span>
            </figcaption>
            <div aria-hidden="true" className="relative text-right">
                <span className="invisible">{max} ms</span>
                {ticks.map((tick) => (
                    <span
                        key={tick}
                        className="absolute right-0 -translate-y-1/2 whitespace-nowrap"
                        style={{ top: `${100 - tick * 25}%` }}
                    >
                        {(max * tick) / 4} ms
                    </span>
                ))}
            </div>
            <div
                role={points.length > 1 ? 'slider' : 'img'}
                tabIndex={points.length > 1 ? 0 : undefined}
                aria-label={
                    points.length > 1
                        ? 'Inspect response times'
                        : `${selected.label}, ${reading}, ${status}`
                }
                aria-valuemin={points.length > 1 ? 1 : undefined}
                aria-valuemax={points.length > 1 ? points.length : undefined}
                aria-valuenow={points.length > 1 ? index + 1 : undefined}
                aria-valuetext={
                    points.length > 1
                        ? `${selected.label}, ${reading}, ${status}`
                        : undefined
                }
                aria-describedby={points.length > 1 ? helpId : undefined}
                onKeyDown={inspectWithKeyboard}
                onPointerDown={inspectAtPointer}
                onPointerMove={(event) => {
                    if (event.pointerType === 'mouse' || event.buttons === 1)
                        inspectAtPointer(event);
                }}
                className="cursor-crosshair touch-pan-y rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
                <svg
                    aria-hidden="true"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="h-40 w-full overflow-visible sm:h-48"
                >
                    {ticks.map((tick) => (
                        <line
                            key={tick}
                            x1={0}
                            x2={100}
                            y1={tick * 25}
                            y2={tick * 25}
                            stroke="var(--border)"
                            vectorEffect="non-scaling-stroke"
                        />
                    ))}
                    <path
                        d={trace}
                        fill="none"
                        stroke={tones.up}
                        strokeWidth={2}
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                    />
                    {markers.map((point) => (
                        <g key={point.bucket}>
                            <title>{`${point.label} · ${point.value === null ? 'No response time' : `${point.value} ms`} · ${point.status}`}</title>
                            {point.status !== 'up' && (
                                <line
                                    x1={point.x}
                                    x2={point.x}
                                    y1={0}
                                    y2={100}
                                    stroke={tones[point.status]}
                                    strokeWidth={4}
                                    opacity={0.32}
                                    vectorEffect="non-scaling-stroke"
                                />
                            )}
                            {point.y !== null && (
                                <line
                                    x1={point.x}
                                    x2={point.x}
                                    y1={point.y}
                                    y2={point.y}
                                    stroke={tones[point.status]}
                                    strokeWidth={5}
                                    strokeLinecap="round"
                                    vectorEffect="non-scaling-stroke"
                                />
                            )}
                        </g>
                    ))}
                    <line
                        x1={selected.x}
                        x2={selected.x}
                        y1={0}
                        y2={100}
                        stroke="var(--muted-foreground)"
                        strokeDasharray="3 4"
                        vectorEffect="non-scaling-stroke"
                    />
                    {selected.y !== null && (
                        <line
                            x1={selected.x}
                            x2={selected.x}
                            y1={selected.y}
                            y2={selected.y}
                            stroke={tones[selected.status]}
                            strokeWidth={8}
                            strokeLinecap="round"
                            vectorEffect="non-scaling-stroke"
                        />
                    )}
                </svg>
            </div>
            <div
                aria-hidden="true"
                className={
                    points.length === 1
                        ? 'col-start-2 text-center'
                        : 'col-start-2 flex justify-between gap-2'
                }
            >
                <span>{first.shortLabel}</span>
                {points.length > 1 && <span>{last.shortLabel}</span>}
            </div>
            {points.length > 1 && (
                <p id={helpId} className="sr-only">
                    Use the arrow keys to inspect each interval. Home and End
                    jump to the first and last.
                </p>
            )}
        </figure>
    );
}

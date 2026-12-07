import { usePage } from '@inertiajs/react';
import { Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { MonitorOption, PaginatedData } from '@/types/monitoring';

export function WorkspaceMonitorPicker({
    value,
    onChange,
}: {
    value: number[];
    onChange: (ids: number[]) => void;
}) {
    const { props } = usePage<{
        monitorOptionQuery: string;
        monitorOptionResults: PaginatedData<MonitorOption>;
        monitorOptions: MonitorOption[];
    }>();
    const initial = props.monitorOptionResults;
    const [search, setSearch] = useState(props.monitorOptionQuery);
    const [page, setPage] = useState(initial.currentPage);
    const [retry, setRetry] = useState(0);
    const [selectedOnly, setSelectedOnly] = useState(false);
    const [chosenNames, setChosenNames] = useState<
        Record<number, MonitorOption>
    >({});
    const [response, setResponse] = useState<{
        query: string;
        page: number;
        data: PaginatedData<MonitorOption> | null;
    }>();
    const query = search.trim();
    const isInitial =
        query === props.monitorOptionQuery && page === initial.currentPage;
    const activeResponse =
        response?.query === query && response.page === page
            ? response
            : undefined;
    const results = isInitial ? initial : activeResponse?.data;
    const failed = results === null;
    const loading = results === undefined;

    useEffect(() => {
        if (isInitial || selectedOnly) return;
        const controller = new AbortController();
        const timer = window.setTimeout(async () => {
            const params = new URLSearchParams({
                monitor_query: query,
                monitor_page: String(page),
            });
            try {
                const res = await fetch(
                    '/workspace/monitor-options?' + params,
                    {
                        headers: { Accept: 'application/json' },
                        signal: controller.signal,
                    },
                );
                if (!res.ok) throw new Error('Monitor search failed');
                const data: PaginatedData<MonitorOption> = await res.json();
                if (!controller.signal.aborted)
                    setResponse({ query, page, data });
            } catch {
                if (!controller.signal.aborted)
                    setResponse({ query, page, data: null });
            }
        }, 200);
        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [isInitial, page, query, retry, selectedOnly]);

    function find(text: string) {
        setSearch(text);
        setPage(1);
    }

    function toggle(monitor: MonitorOption, checked: boolean) {
        if (checked) {
            setChosenNames((names) => ({ ...names, [monitor.id]: monitor }));
            onChange([...value, monitor.id]);
        } else {
            onChange(value.filter((id) => id !== monitor.id));
        }
    }

    const known = new Map(
        [...props.monitorOptions, ...Object.values(chosenNames)].map(
            (monitor) => [monitor.id, monitor],
        ),
    );
    const visible = selectedOnly
        ? value
              .map((id) => known.get(id))
              .filter(
                  (monitor): monitor is MonitorOption => monitor !== undefined,
              )
        : (results?.data ?? []);

    return (
        <fieldset className="min-w-0 space-y-3">
            <legend className="text-sm font-semibold">Included monitors</legend>
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="relative min-w-32 flex-1">
                    <Search
                        aria-hidden
                        className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground"
                    />
                    <input
                        type="search"
                        aria-label="Find monitors"
                        placeholder="Find monitors"
                        maxLength={255}
                        value={search}
                        onChange={(e) => {
                            setSelectedOnly(false);
                            find(e.target.value);
                        }}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') e.preventDefault();
                        }}
                        className="h-10 w-full rounded-lg border border-input bg-card pr-9 pl-9 text-base md:text-sm [&::-webkit-search-cancel-button]:hidden"
                    />
                    {search && (
                        <button
                            type="button"
                            aria-label="Clear monitor search"
                            className="absolute top-0 right-0 grid size-10 place-items-center"
                            onClick={() => find('')}
                        >
                            <X aria-hidden className="size-4" />
                        </button>
                    )}
                </div>
                <button
                    type="button"
                    aria-pressed={selectedOnly}
                    onClick={() => setSelectedOnly(!selectedOnly)}
                    className="min-h-10 rounded-lg border border-border px-3 text-sm font-medium hover:bg-muted aria-pressed:bg-secondary"
                >
                    Selected ({value.length})
                </button>
            </div>
            <div
                aria-busy={!selectedOnly && loading}
                className="max-h-56 divide-y divide-border overflow-auto rounded-xl border border-border"
            >
                {visible.length ? (
                    visible.map((monitor) => (
                        <label
                            key={monitor.id}
                            className="flex min-h-10 cursor-pointer items-center gap-3 px-3 py-2 text-sm hover:bg-muted"
                        >
                            <input
                                type="checkbox"
                                checked={value.includes(monitor.id)}
                                onChange={(e) =>
                                    toggle(monitor, e.target.checked)
                                }
                            />
                            <span className="min-w-0 flex-1 break-words">
                                {monitor.name}
                            </span>
                            <span className="text-xs text-muted-foreground">
                                {monitor.type}
                            </span>
                        </label>
                    ))
                ) : (
                    <div
                        role="status"
                        className="p-3 text-sm text-muted-foreground"
                    >
                        {selectedOnly ? (
                            'No monitors selected.'
                        ) : loading ? (
                            'Searching monitors…'
                        ) : failed ? (
                            <>
                                Couldn’t load monitors.{' '}
                                <button
                                    type="button"
                                    onClick={() => {
                                        setResponse(undefined);
                                        setRetry((n) => n + 1);
                                    }}
                                    className="font-medium text-brand-ink underline"
                                >
                                    Retry
                                </button>
                            </>
                        ) : query ? (
                            'No monitors match your search.'
                        ) : (
                            'No monitors in this workspace yet.'
                        )}
                    </div>
                )}
            </div>
            {!selectedOnly && results && results.lastPage > 1 && (
                <div className="flex items-center justify-between gap-2 text-xs">
                    <button
                        type="button"
                        disabled={page <= 1}
                        onClick={() => setPage(page - 1)}
                        className="min-h-9 rounded-lg border border-border px-3 disabled:opacity-40"
                    >
                        Previous
                    </button>
                    <span>
                        Page {page} of {results.lastPage}
                    </span>
                    <button
                        type="button"
                        disabled={page >= results.lastPage}
                        onClick={() => setPage(page + 1)}
                        className="min-h-9 rounded-lg border border-border px-3 disabled:opacity-40"
                    >
                        Next
                    </button>
                </div>
            )}
        </fieldset>
    );
}

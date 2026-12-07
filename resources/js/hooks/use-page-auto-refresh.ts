import { router } from '@inertiajs/react';
import { useEffect } from 'react';

type Options = {
    enabled?: boolean;
    intervalMs?: number;
    only?: string[];
};

export function usePageAutoRefresh({
    enabled = true,
    intervalMs = 30000,
    only,
}: Options) {
    useEffect(() => {
        if (!enabled) return;

        let disposed = false;
        let timer: number | undefined;
        let cancelRequest: (() => void) | undefined;
        let lastRefresh = Date.now();

        function schedule() {
            window.clearTimeout(timer);
            if (
                disposed ||
                cancelRequest ||
                document.hidden ||
                !navigator.onLine
            )
                return;

            // Stagger work across dashboards that open or reconnect together.
            const jitter = Math.random() * Math.min(5000, intervalMs * 0.2);
            const remaining = Math.max(
                0,
                lastRefresh + intervalMs - Date.now(),
            );
            timer = window.setTimeout(() => {
                router.reload({
                    only,
                    showProgress: false,
                    onCancelToken: (token) => {
                        cancelRequest = token.cancel;
                    },
                    onFinish: () => {
                        cancelRequest = undefined;
                        lastRefresh = Date.now();
                        schedule();
                    },
                });
            }, remaining + jitter);
        }

        schedule();
        document.addEventListener('visibilitychange', schedule);
        window.addEventListener('online', schedule);
        window.addEventListener('offline', schedule);

        return () => {
            disposed = true;
            window.clearTimeout(timer);
            cancelRequest?.();
            document.removeEventListener('visibilitychange', schedule);
            window.removeEventListener('online', schedule);
            window.removeEventListener('offline', schedule);
        };
    }, [enabled, intervalMs, only]);
}

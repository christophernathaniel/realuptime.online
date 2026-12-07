import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { useClipboard } from '@/hooks/use-clipboard';

export function CopyValueButton({
    value,
    label,
}: {
    value: string;
    label: string;
}) {
    const [copied, copy] = useClipboard();
    const [failed, setFailed] = useState(false);
    const Icon = copied === value && !failed ? Check : Copy;

    return (
        <div className="flex flex-wrap items-center gap-2">
            <button
                type="button"
                onClick={async () => setFailed(!(await copy(value)))}
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
            >
                <Icon aria-hidden className="size-4" />
                <span aria-live="polite">
                    {copied === value && !failed ? 'Copied' : label}
                </span>
            </button>
            {failed && (
                <span role="status" className="text-xs text-negative">
                    Select the text to copy it manually.
                </span>
            )}
        </div>
    );
}

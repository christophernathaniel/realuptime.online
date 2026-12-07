import { AlertCircleIcon } from 'lucide-react';

export default function AlertError({
    errors,
    title,
}: {
    errors: string[];
    title?: string;
}) {
    return (
        <div
            role="alert"
            className="rounded-xl border border-negative/25 bg-negative/10 p-4 text-negative"
        >
            <div className="flex items-start gap-3">
                <AlertCircleIcon className="mt-0.5 size-4 shrink-0" />
                <div>
                    <div className="text-sm font-semibold">
                        {title || 'Something went wrong.'}
                    </div>
                    <ul className="mt-2 list-inside list-disc space-y-1 text-sm">
                        {Array.from(new Set(errors)).map((error) => (
                            <li key={error}>{error}</li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
}

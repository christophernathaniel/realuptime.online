import type { LucideIcon } from 'lucide-react';
import { Monitor, Moon, Sun } from 'lucide-react';
import type { HTMLAttributes } from 'react';
import type { Appearance } from '@/hooks/use-appearance';
import { useAppearance } from '@/hooks/use-appearance';
import { cn } from '@/lib/utils';

export default function AppearanceToggleTab({
    className = '',
    ...props
}: HTMLAttributes<HTMLDivElement>) {
    const { appearance, updateAppearance } = useAppearance();

    const tabs: { value: Appearance; icon: LucideIcon; label: string }[] = [
        { value: 'light', icon: Sun, label: 'Light' },
        { value: 'dark', icon: Moon, label: 'Dark' },
        { value: 'system', icon: Monitor, label: 'System' },
    ];

    return (
        <div className={cn('grid gap-3 sm:grid-cols-3', className)} {...props}>
            {tabs.map(({ value, icon: Icon, label }) => {
                const active = appearance === value;

                return (
                    <button
                        key={value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => updateAppearance(value)}
                        className={cn(
                            'flex items-center gap-3 rounded-2xl border px-4 py-4 text-left transition',
                            active
                                ? 'border-brand-ink bg-primary/20 text-foreground'
                                : 'border-border bg-card text-foreground hover:bg-accent hover:text-foreground',
                        )}
                    >
                        <span
                            className={cn(
                                'inline-flex size-10 items-center justify-center rounded-xl border',
                                active
                                    ? 'border-primary bg-muted text-brand-ink'
                                    : 'border-border bg-muted text-muted-foreground',
                            )}
                        >
                            <Icon className="size-4" />
                        </span>
                        <span>
                            <span className="block text-[14px] font-semibold">
                                {label}
                            </span>
                            <span className="mt-1 block text-[12px] text-muted-foreground">
                                {value === 'system'
                                    ? 'Follow device preference'
                                    : `Use ${label.toLowerCase()} mode`}
                            </span>
                        </span>
                    </button>
                );
            })}
        </div>
    );
}

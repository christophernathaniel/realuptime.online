import { Chrome, Github } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const providerIcons = {
    google: Chrome,
    github: Github,
} as const;

type OAuthProvider = {
    key: string;
    label: string;
    enabled: boolean;
    redirectUrl: string;
};

export function OAuthProviderButtons({
    providers,
    className,
}: {
    providers: OAuthProvider[];
    className?: string;
}) {
    const enabledProviders = providers.filter((provider) => provider.enabled);

    if (enabledProviders.length === 0) {
        return null;
    }

    return (
        <div className={cn('grid gap-3', className)}>
            {enabledProviders.map((provider) => {
                const Icon =
                    providerIcons[provider.key as keyof typeof providerIcons] ??
                    Chrome;

                return (
                    <Button
                        key={provider.key}
                        asChild
                        variant="outline"
                        className="h-11 w-full gap-2 rounded-xl border-border bg-card text-foreground hover:bg-muted"
                    >
                        <a href={provider.redirectUrl}>
                            <Icon className="size-4" aria-hidden="true" />
                            Continue with {provider.label}
                        </a>
                    </Button>
                );
            })}
        </div>
    );
}

import { Link } from '@inertiajs/react';
import AppLogo from '@/components/app-logo';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="flex min-h-svh flex-col bg-background text-foreground">
            <header className="mx-auto flex w-full max-w-6xl items-center px-5 py-6 sm:px-8">
                <Link
                    href="/"
                    aria-label="RealUptime home"
                    className="rounded-md"
                >
                    <AppLogo />
                </Link>
            </header>
            <main className="mx-auto flex w-full max-w-lg flex-1 items-center px-4 py-6 sm:px-6 sm:py-10">
                <section className="w-full rounded-3xl border border-border bg-card p-6 shadow-[0_14px_54px_rgba(20,31,52,.06)] sm:p-9">
                    <header className="mb-7 space-y-2">
                        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight">
                            {title}
                        </h1>
                        {description && (
                            <p className="text-sm leading-6 text-muted-foreground">
                                {description}
                            </p>
                        )}
                    </header>
                    {children}
                </section>
            </main>
            <footer className="flex justify-center gap-5 px-5 py-6 text-xs text-muted-foreground">
                <Link href="/privacy-policy" className="hover:underline">
                    Privacy policy
                </Link>
                <Link href="/terms-and-conditions" className="hover:underline">
                    Terms and conditions
                </Link>
            </footer>
        </div>
    );
}

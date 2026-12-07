import type { PropsWithChildren } from 'react';

export function MarketingIntro({
    section,
    title,
    description,
    children,
}: PropsWithChildren<{
    section?: string;
    title: string;
    description?: string;
}>) {
    return (
        <header className="marketing-intro">
            <div className="marketing-container">
                {section && <p className="marketing-kicker">{section}</p>}
                <h1 className="max-w-4xl text-4xl leading-[1.08] font-semibold tracking-tight text-[#101b2c] sm:text-5xl lg:text-6xl">
                    {title}
                </h1>
                {description && (
                    <p className="marketing-subtitle mt-5 max-w-2xl">
                        {description}
                    </p>
                )}
                {children}
            </div>
        </header>
    );
}

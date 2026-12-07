import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { MarketingIntro } from '@/components/marketing/marketing-intro';
import MarketingLayout from '@/layouts/marketing-layout';

const legalEmail = 'legal@christophernathaniel.co.uk';

export function LegalEmailLink() {
    return (
        <a
            href={`mailto:${legalEmail}`}
            className="font-medium break-words text-teal-800 underline underline-offset-4"
        >
            {legalEmail}
        </a>
    );
}

export type LegalSection = {
    id: string;
    title: string;
    paragraphs: ReactNode[];
};

type LegalDocumentProps = {
    title: string;
    path: string;
    description: string;
    updated: { iso: string; label: string };
    sections: LegalSection[];
    related: { title: string; path: string };
};

export default function LegalDocument({
    title,
    path,
    description,
    updated,
    sections,
    related,
}: LegalDocumentProps) {
    const contents = (
        <ol className="space-y-1">
            {sections.map((section, index) => (
                <li key={section.id}>
                    <a
                        href={`#${section.id}`}
                        className="flex gap-2 rounded-md px-2 py-1.5 text-sm leading-snug text-slate-700 transition-colors hover:bg-teal-50 hover:text-teal-900 focus-visible:outline-2 focus-visible:outline-teal-700"
                    >
                        <span
                            aria-hidden="true"
                            className="w-5 shrink-0 text-right text-teal-700 tabular-nums"
                        >
                            {index + 1}.
                        </span>
                        {section.title}
                    </a>
                </li>
            ))}
        </ol>
    );

    return (
        <MarketingLayout
            title={title}
            description={description}
            seo={{ breadcrumbs: [{ name: title, path }] }}
        >
            <MarketingIntro title={title} description={description}>
                <p className="mt-4 text-sm text-slate-600">
                    Last updated{' '}
                    <time dateTime={updated.iso}>{updated.label}</time>
                </p>
            </MarketingIntro>
            <div className="marketing-container grid items-start gap-8 py-10 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-14 lg:py-16">
                <nav
                    aria-label="Page contents"
                    className="self-start lg:sticky lg:top-24 print:hidden"
                >
                    <details className="rounded-xl border border-slate-200 p-4 lg:hidden">
                        <summary className="cursor-pointer font-semibold text-slate-900">
                            On this page
                        </summary>
                        <div className="mt-3">{contents}</div>
                    </details>
                    <div className="hidden max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-xl border border-slate-200 p-4 lg:block">
                        <p className="mb-3 px-2 text-sm font-bold text-slate-900">
                            On this page
                        </p>
                        {contents}
                    </div>
                </nav>
                <article aria-label={title} className="max-w-[74ch] min-w-0">
                    <div className="divide-y divide-slate-200">
                        {sections.map((section, index) => (
                            <section
                                key={section.id}
                                aria-labelledby={section.id}
                                className="py-7 first:pt-0"
                            >
                                <h2
                                    id={section.id}
                                    tabIndex={-1}
                                    className="scroll-mt-24 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl"
                                >
                                    {index + 1}. {section.title}
                                </h2>
                                {section.paragraphs.map(
                                    (paragraph, paragraphIndex) => (
                                        <p
                                            key={paragraphIndex}
                                            className="mt-3 text-base leading-7 text-slate-700"
                                        >
                                            {paragraph}
                                        </p>
                                    ),
                                )}
                            </section>
                        ))}
                    </div>
                    <Link
                        href={related.path}
                        className="inline-flex items-center gap-2 rounded-sm py-2 text-sm font-semibold text-teal-800 underline decoration-teal-200 underline-offset-4 hover:decoration-current"
                    >
                        {related.title}{' '}
                        <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                </article>
            </div>
        </MarketingLayout>
    );
}

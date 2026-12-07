import { Plus } from 'lucide-react';

export type FaqItem = {
    question: string;
    answer: string;
};

export function FaqAccordion({
    items,
    title = 'Frequently asked questions',
}: {
    items: FaqItem[];
    title?: string;
}) {
    return (
        <section className="grid gap-7 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
            <h2 className="marketing-heading">{title}</h2>
            <div className="divide-y divide-[#dce4e9] border-y border-[#dce4e9]">
                {items.map(({ question, answer }) => (
                    <details key={question} className="group">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 text-base font-semibold [&::-webkit-details-marker]:hidden">
                            {question}
                            <Plus
                                className="size-4 shrink-0 text-[#106678] group-open:rotate-45"
                                aria-hidden="true"
                            />
                        </summary>
                        <p className="max-w-prose pb-5 text-sm leading-7 text-slate-600">
                            {answer}
                        </p>
                    </details>
                ))}
            </div>
        </section>
    );
}

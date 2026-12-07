import {
    Activity,
    Check,
    CircleCheck,
    Globe2,
    Radio,
    Server,
} from 'lucide-react';

const responseLine =
    'M0 56L17 54L32 58L48 47L62 51L75 46L87 53L96 51L108 59L122 46L136 51L153 44L164 52L177 49L188 14L195 41L208 50L225 46L243 51L255 43L270 47L281 40L294 50L312 45L323 52L338 38L354 43L370 39L384 48L397 46L405 53L423 46L439 49L452 42L468 48L482 43L500 46';

const services = [
    { name: 'Production API', latency: '142 ms', Icon: Activity },
    { name: 'Company website', latency: '98 ms', Icon: Globe2 },
    { name: 'Mail gateway', latency: '61 ms', Icon: Server },
];

export function MonitorPreview() {
    return (
        <figure
            aria-label="Illustrative monitoring dashboard showing three operational services"
            className="min-w-0 overflow-hidden rounded-xl border border-white/35 bg-white text-[#112033] shadow-2xl"
        >
            <figcaption className="flex items-center justify-between gap-2 border-b border-slate-200 bg-[#f7fafb] px-4 py-3 text-xs sm:px-6">
                <span className="flex items-center gap-2 font-semibold">
                    <Radio
                        className="size-4 text-[#107487]"
                        aria-hidden="true"
                    />{' '}
                    Monitoring overview
                </span>
                <span className="font-mono text-[.65rem] text-slate-500">
                    SAMPLE WORKSPACE
                </span>
            </figcaption>
            <div className="p-4 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <p className="text-xs font-medium text-slate-600">
                            Production API
                        </p>
                        <div className="mt-1 flex items-baseline gap-1.5">
                            <span className="text-4xl leading-none font-semibold tracking-tight">
                                142
                            </span>
                            <span className="text-sm text-slate-600">ms</span>
                        </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e3f6ed] px-2.5 py-1.5 text-xs font-semibold text-[#146142]">
                        <CircleCheck className="size-3.5" aria-hidden="true" />{' '}
                        Operational
                    </span>
                </div>
                <div className="mt-5">
                    <p className="mb-2 text-xs font-medium text-slate-600">
                        Response time
                    </p>
                    <svg
                        viewBox="0 0 500 80"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                        className="block h-[68px] w-full overflow-visible"
                    >
                        <path
                            d="M0 1H500 M0 26H500 M0 51H500 M0 76H500"
                            stroke="#e4ebee"
                            fill="none"
                        />
                        <path d={responseLine + 'V79H0Z'} fill="#def3f3" />
                        <path
                            d={responseLine}
                            stroke="#13878c"
                            strokeWidth="2"
                            vectorEffect="non-scaling-stroke"
                            fill="none"
                            strokeLinejoin="round"
                        />
                    </svg>
                    <div className="mt-1 flex justify-between font-mono text-[.62rem] text-slate-500">
                        <span>24h ago</span>
                        <span>Now</span>
                    </div>
                </div>
                <div className="mt-5 divide-y divide-slate-200 border-t border-slate-200">
                    {services.map(({ name, latency, Icon }) => (
                        <div
                            key={name}
                            className="flex items-center gap-2.5 pt-2.5 pb-2 text-xs sm:text-sm"
                        >
                            <Icon
                                className="size-4 text-[#54717e]"
                                aria-hidden="true"
                            />
                            <span className="font-medium">{name}</span>
                            <span className="ml-auto font-mono text-xs text-slate-600">
                                {latency}
                            </span>
                            <Check
                                className="size-4 text-[#167653]"
                                aria-label="Up"
                            />
                        </div>
                    ))}
                </div>
            </div>
        </figure>
    );
}

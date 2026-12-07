import type { SVGAttributes } from 'react';

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" {...props}>
            <rect width="48" height="48" rx="12" fill="#0f172a" />
            <path
                d="M8 26h8l5-13 6 22 4-12h9"
                stroke="#83e6ff"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <circle cx="40" cy="23" r="2.6" fill="#f8fafc" />
        </svg>
    );
}

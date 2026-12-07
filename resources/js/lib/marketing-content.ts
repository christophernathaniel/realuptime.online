export type FeatureSlug =
    | 'website-monitoring'
    | 'port-monitoring'
    | 'ping-monitoring'
    | 'incidents-management'
    | 'public-status-pages'
    | 'it-alerting-software';

export type MarketingFeatureSummary = {
    slug: FeatureSlug;
    shortLabel: string;
    menuDescription: string;
    icon: string;
};

export type MarketingPlan = {
    key: 'free' | 'premium' | 'ultra';
    label: string;
    monthlyPricePence: number;
    monitorLimit: number;
    intervalSeconds: number;
    advancedFeatures: boolean;
    downtimeWebhooks: boolean;
};

export const marketingDirectory: Record<FeatureSlug, MarketingFeatureSummary> =
    {
        'website-monitoring': {
            slug: 'website-monitoring',
            shortLabel: 'Website monitoring',
            menuDescription:
                'Watch websites, landing pages, and customer-facing flows for uptime and performance.',
            icon: 'globe',
        },
        'port-monitoring': {
            slug: 'port-monitoring',
            shortLabel: 'Port monitoring',
            menuDescription:
                'Check whether a public TCP service accepts connections on the port you specify.',
            icon: 'server',
        },
        'ping-monitoring': {
            slug: 'ping-monitoring',
            shortLabel: 'Ping monitoring',
            menuDescription:
                'Track host reachability and latency for servers, gateways, edge devices, and infrastructure targets.',
            icon: 'activity',
        },
        'incidents-management': {
            slug: 'incidents-management',
            shortLabel: 'Incident management',
            menuDescription:
                'Track first failure, retries, recovery, notes, root cause, and notification history in one place.',
            icon: 'siren',
        },
        'public-status-pages': {
            slug: 'public-status-pages',
            shortLabel: 'Public status pages',
            menuDescription:
                'Publish uptime, incidents, and maintenance updates on branded status pages for your users.',
            icon: 'broadcast',
        },
        'it-alerting-software': {
            slug: 'it-alerting-software',
            shortLabel: 'IT alerting software',
            menuDescription:
                'Send email alerts, escalations, and downtime webhooks when checks fail or performance degrades.',
            icon: 'bell',
        },
    };

export const marketingFeatures = Object.values(marketingDirectory);

export const marketingFaqs = [
    {
        question: 'What can I monitor with RealUptime?',
        answer: 'RealUptime supports HTTP(S), port, and ping checks. Paid workspaces can customize those checks in depth, while Free workspaces use a fixed operational profile.',
    },
    {
        question: 'Do I need a paid plan to start?',
        answer: 'No. The Free plan includes website, port and ping monitors with standard check settings. Premium and Ultra unlock full check customization, advanced workspace features, and higher monitor limits.',
    },
    {
        question: 'How are alerts delivered?',
        answer: 'Email alerts are built in. Premium and Ultra workspaces can also add monitor-level downtime webhooks for operational systems.',
    },
    {
        question: 'Can I share service status publicly?',
        answer: 'Yes. Paid workspaces can publish public status pages with live monitor health, incident updates, and maintenance notices.',
    },
    {
        question: 'Can I cancel later?',
        answer: 'Yes. You can manage or cancel your subscription from the billing settings area. Your workspace will return to the Free plan at the end of the billing period.',
    },
    {
        question: 'How am I billed?',
        answer: 'Paid plans are billed monthly. RealUptime does not currently offer annual billing on the public self-serve plans.',
    },
];

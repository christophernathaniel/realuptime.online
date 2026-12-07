import { marketingDirectory } from '@/lib/marketing-content';
import type {
    FeatureSlug,
    MarketingFeatureSummary,
} from '@/lib/marketing-content';

export type MarketingFeature = MarketingFeatureSummary & {
    label: string;
    title: string;
    summary: string;
    intro: string;
    bullets: string[];
    benefitCards: Array<{ title: string; description: string }>;
    useCases: string[];
    faqs: Array<{ question: string; answer: string }>;
};

const features: MarketingFeature[] = [
    {
        ...marketingDirectory['website-monitoring'],
        label: 'Website Monitoring',
        title: 'See when a website stops responding.',
        summary:
            'Monitor public websites, storefronts, docs portals, and sign-in pages with fast HTTP checks and clear incident history.',
        intro: 'Use RealUptime to probe any HTTP or HTTPS page, validate its response, measure latency, and confirm that the service your users depend on is actually available.',
        bullets: [
            'HTTP and HTTPS website checks',
            'Expected status code validation',
            'Redirect handling and response time tracking',
            'Optional authentication and headers on paid workspaces',
        ],
        benefitCards: [
            {
                title: 'Check the page response',
                description:
                    'Confirm that a live page returns the right status code and expected content rather than assuming the server is healthy.',
            },
            {
                title: 'Fast incident timelines',
                description:
                    'Every failed check is recorded with timing, status details, and incident history so you can explain what happened.',
            },
            {
                title: 'Clear uptime reporting',
                description:
                    'Track last 24 hours, 7 days, 30 days, and response-time ranges from the same monitor detail page.',
            },
        ],
        useCases: [
            'Marketing sites and homepages',
            'Sign-in and checkout pages',
            'Customer portals and dashboards',
            'Documentation and status portals',
        ],
        faqs: [
            {
                question: 'Can I follow redirects?',
                answer: 'Yes. Redirect handling is configurable on HTTP-style monitors so you can monitor the final destination your visitors reach.',
            },
            {
                question: 'Is website monitoring available on the Free plan?',
                answer: 'Yes. Free workspaces can create website checks, but they use the standard check profile with fixed timing and alert defaults.',
            },
        ],
    },
    {
        ...marketingDirectory['port-monitoring'],
        label: 'Port Monitoring',
        title: 'Check whether a TCP port is reachable.',
        summary:
            'Measure connection times for publicly reachable TCP services such as mail gateways and SSH endpoints.',
        intro: 'RealUptime port monitoring is built for the operational layer below your website checks. Use it for SSH, databases, cache nodes, brokers, and any TCP service that needs to stay reachable.',
        bullets: [
            'Host and port checks in the format host:port',
            'TCP connect time measurement',
            'Latency thresholds with degraded-performance incidents',
            'Useful alongside HTTP checks for faster root-cause direction',
        ],
        benefitCards: [
            {
                title: 'Infrastructure-first visibility',
                description:
                    'Validate that the actual service port is reachable even when there is no website to probe.',
            },
            {
                title: 'Separate transport failures from app failures',
                description:
                    'Pair port checks with website checks to tell whether the outage is at the socket or application layer.',
            },
            {
                title: 'Operationally lightweight',
                description:
                    'Port checks give teams a fast signal for hosts and services where HTTP assertions would be the wrong abstraction.',
            },
        ],
        useCases: [
            'PostgreSQL and MySQL ports',
            'SSH, SMTP, and IMAP services',
            'Redis, RabbitMQ, and broker ports',
            'Internal TCP services behind VPNs or load balancers',
        ],
        faqs: [
            {
                question: 'How should I format a port target?',
                answer: 'Use a host and port in the format `host:port`, for example `db.example.com:5432`.',
            },
            {
                question: 'Can I alert when a port stays slow?',
                answer: 'Yes. Paid workspaces can apply latency thresholds to port checks and open degraded-performance incidents when connect times stay elevated.',
            },
        ],
    },
    {
        ...marketingDirectory['ping-monitoring'],
        label: 'Ping Monitoring',
        title: 'Know when a server or network target stops responding.',
        summary:
            'Use ICMP checks to confirm that a host is reachable and to measure baseline latency for infrastructure you depend on.',
        intro: 'Ping monitoring gives you a direct way to watch network reachability for hosts, appliances, and infrastructure where HTTP is not the right signal.',
        bullets: [
            'Hostname or IP-based reachability checks',
            'Packet count and timeout controls',
            'Average latency tracking',
            'Optional degraded-performance incidents for high latency',
        ],
        benefitCards: [
            {
                title: 'Simple infrastructure signal',
                description:
                    'Track whether a host answers at all before you dig into application-layer diagnostics.',
            },
            {
                title: 'Useful for bare-metal and network edges',
                description:
                    'Watch routers, gateways, firewalls, VMs, or dedicated hosts that need a direct reachability check.',
            },
            {
                title: 'Fits alongside HTTP monitors',
                description:
                    'Pair ping with website or HTTP checks to distinguish network loss from application failure.',
            },
        ],
        useCases: [
            'Public servers and virtual machines',
            'VPN gateways and bastions',
            'Load balancers and edge devices',
            'Infrastructure providers and upstream hosts',
        ],
        faqs: [
            {
                question: 'Does RealUptime track ping latency?',
                answer: 'Yes. Ping monitors record average latency and can open degraded-performance incidents when that latency exceeds your threshold.',
            },
            {
                question: 'Should I use ping or HTTP checks?',
                answer: 'Use ping when you need network reachability. Use HTTP when you need to validate application responses. Many teams use both together.',
            },
        ],
    },
    {
        ...marketingDirectory['incidents-management'],
        label: 'Incidents Management',
        title: 'Turn failed checks into incidents your team can work from.',
        summary:
            'When checks fail, RealUptime opens incidents, records retries, stores notification history, and gives operators a place to capture notes and root cause.',
        intro: 'RealUptime treats incidents as first-class records. That means your team can review what happened, when the first failure appeared, which retries happened, and how alerts were sent.',
        bullets: [
            'Downtime and degraded-performance incidents',
            'Retry timeline and latest check details',
            'Operator notes and root cause summary fields',
            'Notification history linked to each incident',
        ],
        benefitCards: [
            {
                title: 'Trace the first failure',
                description:
                    'Open incidents include first failed checks, last good checks, retry sequences, and the latest recovery state.',
            },
            {
                title: 'Clear operational handoff',
                description:
                    'Use operator notes and root cause summaries to keep follow-up work attached to the incident itself.',
            },
            {
                title: 'Built for auditability',
                description:
                    'Notification history is stored alongside the incident so you can see exactly what was sent and when.',
            },
        ],
        useCases: [
            'Post-incident review',
            'Hand-off between responders',
            'Customer communication workflows',
            'Tracking recurring failures and recoveries',
        ],
        faqs: [
            {
                question: 'What types of incidents can RealUptime open?',
                answer: 'Downtime and degraded-performance incidents are supported today, each with its own severity and timeline.',
            },
            {
                question: 'Can I add notes to an incident?',
                answer: 'Yes. Incident detail pages include operator notes and a root cause summary field for postmortem-style context.',
            },
        ],
    },
    {
        ...marketingDirectory['public-status-pages'],
        label: 'Public Status Pages',
        title: 'Publish real-time service health without another tool.',
        summary:
            'Create public status pages that reflect your live monitor state, active incidents, and scheduled maintenance windows from the same workspace.',
        intro: 'Status pages in RealUptime are connected directly to your monitors. That means service health, incident updates, and maintenance windows stay in sync with your operational view.',
        bullets: [
            'Per-user public status pages',
            'Published or draft page controls',
            'Manual incident updates and lifecycle posts',
            'Maintenance windows included in the page view',
        ],
        benefitCards: [
            {
                title: 'Share the same truth your team sees',
                description:
                    'Public pages pull from monitor health, active incidents, and maintenance schedules so customers see the current operational state.',
            },
            {
                title: 'Manual updates when nuance matters',
                description:
                    'Post investigating, identified, monitoring, and resolved updates when your team needs to add context.',
            },
            {
                title: 'Built into the product flow',
                description:
                    'No separate service is required to publish live status information from the monitors you already manage.',
            },
        ],
        useCases: [
            'Customer-facing uptime pages',
            'Internal service health dashboards',
            'Maintenance and rollout notices',
            'Operational status communication during incidents',
        ],
        faqs: [
            {
                question: 'Can I publish incident updates manually?',
                answer: 'Yes. Status pages support incident posts and updates such as investigating, identified, monitoring, and resolved.',
            },
            {
                question: 'Are status pages tied to specific users?',
                answer: 'Yes. Public status pages are scoped per user workspace so the same slug can exist safely under different accounts.',
            },
        ],
    },
    {
        ...marketingDirectory['it-alerting-software'],
        label: 'IT Alerting Software',
        title: 'Escalate outages with alerts your team can act on.',
        summary:
            'RealUptime sends email alerts, recovery alerts, critical downtime escalations, and premium webhook notifications so responders get the right signal quickly.',
        intro: 'The alerting workflow is built around operational incidents. That means teams see what failed, how long it has been down, and what changed when recovery happens.',
        bullets: [
            'Email alerts and recovery notifications',
            'Critical downtime escalation after a chosen threshold',
            'Degraded-performance alerts for sustained slow responses',
            'Premium and Ultra downtime webhooks per monitor',
        ],
        benefitCards: [
            {
                title: 'Signal with context',
                description:
                    'Alerts tie directly back to incidents, monitors, and notification history so the message is only the first step.',
            },
            {
                title: 'Escalate when downtime continues',
                description:
                    'Critical alerts can trigger after a monitor remains down past your configured downtime threshold.',
            },
            {
                title: 'Webhook delivery for paid workspaces',
                description:
                    'Premium and Ultra workspaces can POST downtime payloads to operational systems whenever a monitor goes down.',
            },
        ],
        useCases: [
            'Operations and support teams',
            'Escalations to incident tooling',
            'Fallback workflows for maintenance and recovery',
            'Alerting on slow endpoints before a full outage',
        ],
        faqs: [
            {
                question: 'Which channels are supported today?',
                answer: 'Email is built in for all workspaces. Premium and Ultra workspaces can also configure monitor-level downtime webhooks.',
            },
            {
                question: 'Can I alert on slow services before they go down?',
                answer: 'Yes. RealUptime supports degraded-performance incidents driven by latency thresholds and consecutive slow checks.',
            },
        ],
    },
];

export const marketingFeatureMap = Object.fromEntries(
    features.map((feature) => [feature.slug, feature]),
) as Record<FeatureSlug, MarketingFeature>;

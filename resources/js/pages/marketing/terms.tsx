import { Link } from '@inertiajs/react';
import LegalDocument, {
    LegalEmailLink,
} from '@/components/marketing/legal-document';
import type { LegalSection } from '@/components/marketing/legal-document';

const sections: LegalSection[] = [
    {
        id: 'acceptance',
        title: 'Acceptance of terms',
        paragraphs: [
            'These terms apply when you access or use RealUptime, including its website at realuptime.online, monitoring workspace, public status pages and APIs. In these terms, “we”, “us” and “our” mean Christopher Nathaniel, the owner and operator of RealUptime.',
            'By using RealUptime you agree to these terms. They apply to visitors, account holders, workspace members and customers on free or paid plans. If you act on behalf of an organisation, you confirm that you have authority to accept these terms for it. If you do not agree, you must stop using the service.',
        ],
    },
    {
        id: 'owner',
        title: 'Ownership of the platform',
        paragraphs: [
            'As between you and us, Christopher Nathaniel exclusively owns RealUptime and retains all rights in its software, designs, interfaces, workflows, branding, documentation, improvements and updates. Third-party materials remain subject to the rights of their respective owners.',
            'Using the service, joining a workspace, paying subscription fees or contributing ideas gives you no ownership, equity or security interest in RealUptime. Your rights in the content you supply are addressed below.',
        ],
    },
    {
        id: 'licence',
        title: 'Limited licence to use',
        paragraphs: [
            'While you comply with these terms, we grant you a limited, revocable, non-exclusive, non-transferable and non-sublicensable licence to use RealUptime for its intended monitoring, incident management and status reporting purposes.',
            'Except to the extent permitted by applicable law or expressly agreed in writing, you may not sell, lease, white-label, sublicense or distribute the platform, reverse engineer its software, copy or mirror it, or create derivative works from it. You may use the published API and share public status pages as the service permits. Software distributed under a separate open-source licence remains subject to that licence.',
        ],
    },
    {
        id: 'accounts',
        title: 'Accounts, workspaces and access',
        paragraphs: [
            'Keep your account details accurate and protect your passwords, recovery codes, API tokens, sign-in providers and connected devices. You are responsible for activity carried out using your credentials, subject to any legal duties that we owe you.',
            'Workspace owners and administrators are responsible for inviting the right people, reviewing their roles and removing access when it is no longer needed. Keep notification destinations and connected services under review and let us know promptly if you suspect unauthorised access. We administer access to accounts, workspaces and features under these terms.',
        ],
    },
    {
        id: 'acceptable-use',
        title: 'Acceptable use and restrictions',
        paragraphs: [
            'Only monitor targets that you own, administer or have express permission to test. This includes websites, endpoints, hosts, ports and services. Ensure that the frequency and scope of each check fall within that permission.',
            'You must not generate abusive traffic, probe systems without authority, circumvent access controls, distribute malware, overload infrastructure, infringe third-party rights, misrepresent ownership of RealUptime or use the service unlawfully. You must not attempt to access another workspace or any account, data or feature beyond your permissions.',
        ],
    },
    {
        id: 'data',
        title: 'Data, content and administrative rights',
        paragraphs: [
            <>
                You remain responsible for the lawfulness and accuracy of the
                targets, configurations, contact details, incident updates and
                other content you supply. You choose what to publish on a public
                status page. Our{' '}
                <Link
                    href="/privacy-policy"
                    className="font-medium text-teal-800 underline underline-offset-4"
                >
                    Privacy Policy
                </Link>{' '}
                explains how we handle personal data.
            </>,
            'You retain your rights in your content and give us the permissions reasonably necessary to host, process, transmit, display, back up and manage it. We may review, restrict, remove or delete content to operate or protect the service, administer workspaces, address complaints or misuse, enforce these terms or comply with the law.',
            'Check history, logs and notifications may be aggregated, pruned or deleted under our retention rules. Keep independent copies of the data you need for record keeping, recovery or compliance. We do not promise to retain your data for a minimum period except where the law or a written agreement requires it.',
        ],
    },
    {
        id: 'pricing',
        title: 'Pricing, billing and commercial changes',
        paragraphs: [
            <>
                Current plans, limits and prices appear on the{' '}
                <Link
                    href="/pricing"
                    className="font-medium text-teal-800 underline underline-offset-4"
                >
                    pricing page
                </Link>{' '}
                and in checkout. Paid subscriptions renew until cancelled. You
                can manage future renewals in your billing settings. Fees
                already paid are generally non-refundable except where the law
                requires a refund or we expressly agree otherwise.
            </>,
            'We may introduce or change fees, plans, billing intervals, usage limits, discounts, trials and included features. We may withdraw a plan, introduce charges for previously free features or change pricing for future subscriptions or renewals, subject to your agreement with us and any notice, consent or cancellation rights required by law.',
        ],
    },
    {
        id: 'suspension',
        title: 'Suspension, removal and termination',
        paragraphs: [
            'We may suspend, restrict, disable or terminate access to RealUptime, an account, workspace, integration or feature. We may revoke permissions or remove content where necessary to address misuse, suspected fraud, non-payment or security risks, to meet legal obligations or to protect the service or its users. Where immediate action is necessary, we may act without advance notice.',
            'You may stop using the service at any time. To end recurring charges, cancel your paid subscription through billing settings. Your licence ends when your access is terminated and is restricted while your access is suspended. We may retain or delete records in accordance with the Privacy Policy and applicable law.',
        ],
    },
    {
        id: 'service-control',
        title: 'Platform changes, availability and discontinuation',
        paragraphs: [
            'We may change how RealUptime works, including its hosting, interfaces, APIs, integrations, supported checks, notification channels, geographic availability and service levels. We may suspend, replace, withdraw or discontinue part or all of the service, subject to applicable law and any separate written agreement.',
            'Monitoring depends on internet connectivity and third parties, including DNS and hosting providers, email services and webhook receivers. Results and alerts can be delayed, missed, duplicated or incorrect. Maintain your own escalation, continuity and recovery procedures. RealUptime is unsuitable as the sole means of emergency or safety-critical notification.',
        ],
    },
    {
        id: 'ip',
        title: 'Intellectual property and feedback',
        paragraphs: [
            'We reserve all rights in RealUptime except the limited licence expressly granted in these terms. Payments, suggestions, requests and participation in the operation of a workspace do not transfer any platform rights to you.',
            'If you submit feedback or ideas about RealUptime, we may use, adapt, implement and commercialise them without an obligation to pay you or give attribution. This permission applies to feedback and does not transfer ownership of your workspace content.',
        ],
    },
    {
        id: 'liability',
        title: 'Disclaimers and limitation of liability',
        paragraphs: [
            'RealUptime is provided as available and as is, subject to rights and warranties that cannot lawfully be excluded. We do not guarantee uninterrupted availability, detection of every outage, delivery of every notification or a particular operational outcome.',
            'To the extent permitted by law, we are not liable to business users for indirect or consequential loss or for loss of profit, revenue, contracts, business opportunity, goodwill, data or anticipated savings arising from the service or these terms. Our total aggregate liability to a business user is limited to the fees the user paid for RealUptime in the twelve months immediately before the event giving rise to the claim.',
            'Business users agree to indemnify us against claims, losses and reasonable costs arising from their unlawful use, unauthorised monitoring, breach of these terms or content they publish.',
            'Nothing in these terms excludes or limits liability for death or personal injury caused by negligence, fraud or fraudulent misrepresentation, or any other liability that cannot lawfully be excluded or limited. Your mandatory rights and remedies as a consumer are unaffected.',
        ],
    },
    {
        id: 'changes',
        title: 'Changes to these terms',
        paragraphs: [
            'We may amend these terms to reflect changes to RealUptime, its operation, our commercial arrangements or the law. We will publish the revised terms on the website or make them available through the service. They take effect on publication or on a later date we state, subject to any notice or consent the law requires.',
            'Review the terms periodically. Continued use after changes take effect signifies acceptance where the law permits. If you do not accept revised terms, stop using RealUptime and cancel any paid renewal.',
        ],
    },
    {
        id: 'governing-law',
        title: 'Governing law and interpretation',
        paragraphs: [
            'The laws of England and Wales govern these terms. For business users, the courts of England and Wales have exclusive jurisdiction. Consumers retain any protections and rights to bring claims in their home courts that mandatory local law provides.',
            'If any provision is held invalid or unenforceable, the remaining provisions continue in effect. A delay or failure to enforce a provision does not waive our right to enforce it later.',
        ],
    },
    {
        id: 'contact',
        title: 'Contact',
        paragraphs: [
            <>
                For questions about these terms, contact Christopher Nathaniel
                at <LegalEmailLink />.
            </>,
        ],
    },
];

export default function TermsPage() {
    return (
        <LegalDocument
            title="Terms & Conditions"
            path="/terms-and-conditions"
            description="The terms for using RealUptime to monitor services, manage incidents and publish status updates."
            updated={{ iso: '2026-12-07', label: '7 December 2026' }}
            sections={sections}
            related={{ title: 'Privacy Policy', path: '/privacy-policy' }}
        />
    );
}

import LegalDocument, {
    LegalEmailLink,
} from '@/components/marketing/legal-document';
import type { LegalSection } from '@/components/marketing/legal-document';

const sections: LegalSection[] = [
    {
        id: 'controller',
        title: 'Controller and scope',
        paragraphs: [
            'Christopher Nathaniel, the operator of realuptime.online, acts as the controller for personal data processed through the RealUptime website, account system, billing flow, and monitoring workspace. This notice covers the public website and the hosted product. If you publish a public status page, you remain responsible for the information you choose to make public through that page.',
        ],
    },
    {
        id: 'categories',
        title: 'Categories of data we process',
        paragraphs: [
            'We may process account details such as name, email address, login identifiers, connected sign-in providers, session and security records, workspace members, monitor configuration, target addresses you submit for monitoring, check results, incident history, maintenance windows, notification logs, billing and subscription metadata, support communications, and essential technical logs used to operate and secure the service.',
        ],
    },
    {
        id: 'purposes',
        title: 'How and why we use personal data',
        paragraphs: [
            'We use personal data to create and secure accounts, authenticate users, run monitors, deliver alerts, present uptime history, process payments, prevent abuse, troubleshoot service issues, and communicate product or billing matters. The main lawful bases relied on are performance of a contract, legitimate interests in running and protecting the service, compliance with legal obligations, and consent where optional cookies or similar technologies are used.',
        ],
    },
    {
        id: 'cookies',
        title: 'Cookies and similar technologies',
        paragraphs: [
            'RealUptime uses essential cookies and local storage for sign-in, session continuity, fraud prevention, security, and account functionality. Optional website experience cookies may be used only if you choose to accept them through the cookie banner. You can decline optional cookies without preventing core account access.',
        ],
    },
    {
        id: 'sharing',
        title: 'Sharing, subprocessors, and international transfers',
        paragraphs: [
            'When your browser loads fonts from Google Fonts, it sends Google your IP address so Google can deliver the requested files.',
            'We may share data with infrastructure, hosting, email delivery, authentication, payment, analytics, support, and security providers where reasonably necessary to operate RealUptime. Data may also be disclosed where required by law, regulation, court order, or the protection of legal rights. Where personal data is transferred outside the UK, EEA, or your home jurisdiction, we aim to use recognised safeguards such as adequacy decisions, standard contractual clauses, or equivalent transfer mechanisms.',
        ],
    },
    {
        id: 'retention',
        title: 'Security, retention, and public content',
        paragraphs: [
            'We use technical and organisational measures intended to protect personal data, but no internet service can guarantee absolute security or prevent every unauthorised access event. Data is retained for as long as reasonably necessary to operate the account, provide historical monitoring records, meet legal obligations, resolve disputes, enforce agreements, and prevent abuse. Information you choose to publish through a public status page may be visible to anyone with access to that page.',
        ],
    },
    {
        id: 'rights',
        title: 'Your rights',
        paragraphs: [
            'Depending on your location and applicable law, you may have rights to access, correct, delete, restrict, object to, or port certain personal data, and to withdraw consent where processing relies on consent. You may also have the right to complain to the UK Information Commissioner’s Office or another competent supervisory authority if you believe your data has been handled unlawfully.',
        ],
    },
    {
        id: 'contact',
        title: 'Contact and updates',
        paragraphs: [
            <>
                Send privacy and data protection requests to Christopher
                Nathaniel at <LegalEmailLink />.
            </>,
            'This notice may be updated from time to time to reflect legal, operational, or product changes. Material changes will be published on the website or in-product where appropriate.',
        ],
    },
];

export default function PrivacyPage() {
    return (
        <LegalDocument
            title="Privacy Policy"
            path="/privacy-policy"
            description="How RealUptime handles account, monitoring and public status data, and how you can exercise your privacy rights."
            updated={{ iso: '2026-12-07', label: '7 December 2026' }}
            sections={sections}
            related={{
                title: 'Terms & Conditions',
                path: '/terms-and-conditions',
            }}
        />
    );
}

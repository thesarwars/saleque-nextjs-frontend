import LegalPageView from "@/components/modules/public/LegalPageView";

export const metadata = {
  title: "Privacy Policy - Saleque CRM",
};

const SECTIONS = [
  {
    id: "overview",
    title: "1. Overview",
    content: `<p>Elegant IT Limited ("we", "us", or "our") operates Saleque CRM. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use the Service.</p>
<p>By using the Service, you consent to the data practices described in this policy. If you do not agree with the terms of this policy, please do not use the Service.</p>`,
  },
  {
    id: "collection",
    title: "2. Information We Collect",
    content: `<p><strong>Information you provide directly:</strong></p>
<ul>
<li>Account registration data (name, email, password)</li>
<li>Workspace and organisation details</li>
<li>Payment and billing information (processed securely via Stripe)</li>
<li>Profile information (avatar, phone number, timezone)</li>
<li>Customer Data you enter into the CRM (leads, deals, contacts, notes)</li>
</ul>
<p><strong>Information collected automatically:</strong></p>
<ul>
<li>Log data (IP address, browser type, pages visited, timestamps)</li>
<li>Device information (operating system, screen resolution)</li>
<li>Usage data (features used, clicks, session duration)</li>
<li>Cookies and similar tracking technologies</li>
</ul>`,
  },
  {
    id: "use",
    title: "3. How We Use Your Information",
    content: `<p>We use the information we collect to:</p>
<ul>
<li>Provide, operate, and maintain the Service</li>
<li>Process transactions and send billing notifications</li>
<li>Send service-related communications (account notifications, security alerts)</li>
<li>Respond to support requests and improve the Service</li>
<li>Monitor and analyse usage patterns to improve user experience</li>
<li>Detect and prevent fraud, abuse, and security incidents</li>
<li>Comply with legal obligations</li>
</ul>
<p>We do <strong>not</strong> sell your personal data to third parties or use your Customer Data for our own advertising purposes.</p>`,
  },
  {
    id: "sharing",
    title: "4. Information Sharing",
    content: `<p>We may share your information with:</p>
<ul>
<li><strong>Service providers:</strong> Third-party vendors that help us operate the Service (e.g., cloud infrastructure, payment processing, email delivery). These providers are contractually bound to protect your data.</li>
<li><strong>Your team members:</strong> Information you add to a shared workspace is visible to other authorised members of that workspace.</li>
<li><strong>Legal requirements:</strong> We may disclose your information if required by law, court order, or governmental authority.</li>
<li><strong>Business transfers:</strong> In the event of a merger, acquisition, or sale of assets, your data may be transferred with appropriate notice.</li>
</ul>`,
  },
  {
    id: "retention",
    title: "5. Data Retention",
    content: `<p>We retain your personal data for as long as your account is active or as needed to provide the Service. You may request deletion of your account and associated data at any time from <em>Settings → Profile → Delete Account</em>.</p>
<p>Upon account deletion:</p>
<ul>
<li>Your Customer Data is soft-deleted immediately and permanently purged within <strong>30 days</strong>.</li>
<li>Billing records are retained for up to <strong>7 years</strong> as required by financial regulations.</li>
<li>Anonymised, aggregated usage data may be retained indefinitely for analytics.</li>
</ul>`,
  },
  {
    id: "security",
    title: "6. Security",
    content: `<p>We implement industry-standard security measures to protect your data:</p>
<ul>
<li>All data in transit is encrypted using TLS 1.3.</li>
<li>Data at rest is encrypted using AES-256.</li>
<li>Access to production systems is restricted to authorised personnel with multi-factor authentication.</li>
<li>We perform regular security audits and vulnerability assessments.</li>
</ul>
<p>While we strive to protect your information, no method of internet transmission or electronic storage is 100% secure. We cannot guarantee absolute security.</p>`,
  },
  {
    id: "cookies",
    title: "7. Cookies",
    content: `<p>We use cookies and similar technologies to:</p>
<ul>
<li>Keep you logged in (session cookies)</li>
<li>Remember your preferences (theme, language)</li>
<li>Analyse usage patterns to improve the Service</li>
</ul>
<p>You can configure your browser to refuse cookies, but this may affect the functionality of the Service. We do not use third-party advertising cookies.</p>`,
  },
  {
    id: "rights",
    title: "8. Your Rights",
    content: `<p>Depending on your jurisdiction, you may have the following rights regarding your personal data:</p>
<ul>
<li><strong>Access:</strong> Request a copy of the personal data we hold about you.</li>
<li><strong>Correction:</strong> Request correction of inaccurate or incomplete data.</li>
<li><strong>Deletion:</strong> Request deletion of your personal data.</li>
<li><strong>Portability:</strong> Request an export of your data in a machine-readable format.</li>
<li><strong>Objection:</strong> Object to certain types of data processing.</li>
</ul>
<p>To exercise any of these rights, contact us at <a href="mailto:privacy@eleganttechbd.com" class="text-blue-600 dark:text-blue-400 hover:underline font-medium">privacy@eleganttechbd.com</a>. We will respond within 30 days.</p>`,
  },
  {
    id: "children",
    title: "9. Children's Privacy",
    content: `<p>The Service is not intended for individuals under the age of 16. We do not knowingly collect personal data from children. If you believe we have inadvertently collected information from a child, please contact us immediately and we will delete it.</p>`,
  },
  {
    id: "changes",
    title: "10. Changes to This Policy",
    content: `<p>We may update this Privacy Policy periodically. When we make material changes, we will notify you by email or by displaying a prominent notice in the Service at least 14 days before the changes take effect.</p>
<p>We encourage you to review this policy periodically to stay informed about how we protect your information.</p>`,
  },
  {
    id: "contact",
    title: "11. Contact Us",
    content: `<p>For any questions or concerns about this Privacy Policy, please contact our Data Protection Officer:</p>
<ul>
<li><strong>Email:</strong> privacy@eleganttechbd.com</li>
<li><strong>Address:</strong> Elegant IT Limited, Dhaka, Bangladesh</li>
</ul>`,
  },
];

export default function PrivacyPage() {
  return (
    <LegalPageView
      title="Privacy Policy"
      lastUpdated="June 1, 2026"
      effectiveDate="June 1, 2026"
      sections={SECTIONS}
    />
  );
}

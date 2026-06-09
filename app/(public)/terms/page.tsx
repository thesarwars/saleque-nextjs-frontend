import LegalPageView from "@/components/modules/public/LegalPageView";

export const metadata = {
  title: "Terms of Service - Saleque CRM",
};

const SECTIONS = [
  {
    id: "acceptance",
    title: "1. Acceptance of Terms",
    content: `<p>By accessing or using Saleque CRM ("Service"), you agree to be bound by these Terms of Service ("Terms"). If you do not agree to these Terms, please do not use the Service.</p>
<p>These Terms apply to all users, administrators, and anyone who accesses or uses the Service on behalf of an organisation. By using the Service you also represent that you have the authority to bind your organisation to these Terms.</p>`,
  },
  {
    id: "description",
    title: "2. Description of Service",
    content: `<p>Saleque CRM is a cloud-based customer relationship management platform that provides tools for lead management, deal tracking, task management, account management, integrated email communication, and analytics.</p>
<p>We reserve the right to modify, suspend, or discontinue the Service (or any part thereof) at any time with reasonable notice. We shall not be liable to you or any third party for any modification, suspension, or discontinuation of the Service.</p>`,
  },
  {
    id: "accounts",
    title: "3. User Accounts",
    content: `<p>To access the Service, you must create an account. You agree to:</p>
<ul>
<li>Provide accurate, current, and complete information during registration.</li>
<li>Maintain and promptly update your account information.</li>
<li>Keep your password confidential and not share it with any third party.</li>
<li>Notify us immediately of any unauthorised use of your account.</li>
<li>Be responsible for all activities that occur under your account.</li>
</ul>
<p>We reserve the right to suspend or terminate accounts that violate these Terms or engage in fraudulent, harmful, or illegal activity.</p>`,
  },
  {
    id: "acceptable-use",
    title: "4. Acceptable Use",
    content: `<p>You agree not to use the Service to:</p>
<ul>
<li>Violate any applicable local, national, or international law or regulation.</li>
<li>Transmit any unsolicited or unauthorised advertising or promotional material (spam).</li>
<li>Upload, transmit, or distribute malicious code, viruses, or any software designed to damage systems.</li>
<li>Attempt to gain unauthorised access to any part of the Service or its related systems.</li>
<li>Reverse-engineer, decompile, or disassemble any part of the Service.</li>
<li>Use the Service to store or transmit content that is unlawful, defamatory, or infringes intellectual property rights.</li>
</ul>`,
  },
  {
    id: "data",
    title: "5. Data & Privacy",
    content: `<p>Your privacy is important to us. Our <a href="/privacy" class="text-blue-600 dark:text-blue-400 hover:underline font-medium">Privacy Policy</a> explains how we collect, use, and share information about you when you use the Service. By using the Service, you agree to our Privacy Policy.</p>
<p>You retain ownership of all data you input into the Service ("Customer Data"). You grant us a limited licence to use your Customer Data solely for the purpose of providing the Service to you. We will not sell, share, or use your Customer Data for our own commercial purposes.</p>`,
  },
  {
    id: "billing",
    title: "6. Billing & Payment",
    content: `<p>Certain features of the Service require a paid subscription. By subscribing, you agree to pay all applicable fees as described on the pricing page. All fees are in USD and are non-refundable except as required by law.</p>
<p>We reserve the right to change our pricing with 30 days' notice. Continued use of the Service after a price change constitutes acceptance of the new price. Subscriptions automatically renew at the end of each billing period unless cancelled before the renewal date.</p>`,
  },
  {
    id: "ip",
    title: "7. Intellectual Property",
    content: `<p>The Service and its original content (excluding Customer Data), features, and functionality are and will remain the exclusive property of Elegant IT Limited and its licensors. The Service is protected by copyright, trademark, and other intellectual property laws.</p>
<p>You may not copy, modify, distribute, sell, or lease any part of the Service, or reverse-engineer or attempt to extract the source code, without our express written permission.</p>`,
  },
  {
    id: "termination",
    title: "8. Termination",
    content: `<p>We may terminate or suspend your account and access to the Service immediately, without prior notice or liability, for any reason, including if you breach these Terms.</p>
<p>Upon termination, your right to use the Service will immediately cease. You may export your data before terminating your account. We will retain your data for 30 days after termination, after which it may be permanently deleted.</p>`,
  },
  {
    id: "limitation",
    title: "9. Limitation of Liability",
    content: `<p>To the maximum extent permitted by law, Elegant IT Limited shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including but not limited to loss of profits, data, goodwill, or other intangible losses arising from your use of the Service.</p>
<p>Our total liability to you for any claims arising from your use of the Service shall not exceed the amount you paid us in the twelve (12) months preceding the claim.</p>`,
  },
  {
    id: "changes",
    title: "10. Changes to Terms",
    content: `<p>We reserve the right to update these Terms at any time. When we make significant changes, we will notify you by email or by posting a notice in the Service at least 14 days before the change takes effect.</p>
<p>Your continued use of the Service after the effective date of the revised Terms constitutes your acceptance of those Terms.</p>`,
  },
  {
    id: "contact",
    title: "11. Contact Us",
    content: `<p>If you have any questions about these Terms, please contact us:</p>
<ul>
<li><strong>Email:</strong> legal@eleganttechbd.com</li>
<li><strong>Address:</strong> Elegant IT Limited, Dhaka, Bangladesh</li>
<li><strong>Website:</strong> <a href="https://www.eleganttechbd.com" class="text-blue-600 dark:text-blue-400 hover:underline">www.eleganttechbd.com</a></li>
</ul>`,
  },
];

export default function TermsPage() {
  return (
    <LegalPageView
      title="Terms of Service"
      lastUpdated="June 1, 2026"
      effectiveDate="June 1, 2026"
      sections={SECTIONS}
    />
  );
}

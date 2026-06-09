export interface HelpArticle {
  id: string;
  title: string;
  summary: string;
  content: string;
  readTime: string;
}

export interface HelpCategory {
  id: string;
  emoji: string;
  title: string;
  description: string;
  articles: HelpArticle[];
}

export const HELP_CATEGORIES: HelpCategory[] = [
  {
    id: "getting-started",
    emoji: "🚀",
    title: "Getting Started",
    description: "Set up your workspace and get running",
    articles: [
      {
        id: "gs-1",
        title: "What is Saleque CRM?",
        summary: "An overview of what Saleque CRM offers and how it can help your team.",
        readTime: "2 min read",
        content: `<p>Saleque CRM is an all-in-one customer relationship management platform built for modern sales teams.</p>
<p>With Saleque, you can:</p>
<ul>
<li><strong>Track Leads</strong> — manage and qualify prospects through a visual pipeline.</li>
<li><strong>Close Deals</strong> — move opportunities through customizable stages.</li>
<li><strong>Manage Tasks</strong> — assign, track, and complete sales tasks with your team.</li>
<li><strong>Account Management</strong> — maintain a complete view of every account relationship.</li>
<li><strong>Integrated Mailbox</strong> — send and receive emails directly inside the CRM.</li>
</ul>
<p>Everything is connected — when you update a deal, the related lead, account, and task records update automatically.</p>`,
      },
      {
        id: "gs-2",
        title: "Setting up your workspace",
        summary: "Configure your workspace name, logo, and invite your first team members.",
        readTime: "3 min read",
        content: `<p>Your workspace is the central hub for your entire team's CRM activity. Here's how to set it up:</p>
<p><strong>1. Name your workspace</strong><br/>Click on the workspace name in the top-left corner of the sidebar, then select <em>Edit Workspace</em>. Choose a name that represents your company or team.</p>
<p><strong>2. Upload a logo</strong><br/>In the workspace settings, navigate to <em>Branding</em> and upload your company logo (PNG or SVG, recommended 512×512px).</p>
<p><strong>3. Invite team members</strong><br/>Click <em>Invite Members</em> at the bottom of the sidebar. Enter their email addresses and assign roles (Admin, Member, or View-only).</p>
<p><strong>4. Set up your pipeline stages</strong><br/>Go to <em>Settings → Pipelines</em> to customise the stages that match your sales process.</p>`,
      },
      {
        id: "gs-3",
        title: "Importing your existing data",
        summary: "Bring in leads, deals, and contacts from CSV or other tools.",
        readTime: "4 min read",
        content: `<p>You can import existing records into Saleque CRM using a CSV file.</p>
<p><strong>Supported record types:</strong></p>
<ul>
<li>Leads</li>
<li>Deals</li>
<li>Accounts (Companies)</li>
<li>Contacts</li>
</ul>
<p><strong>How to import:</strong></p>
<ol>
<li>Go to the module you want to import into (e.g., Leads).</li>
<li>Click the <strong>⋮</strong> menu in the top-right corner and select <em>Import CSV</em>.</li>
<li>Download the CSV template, fill it with your data, and re-upload.</li>
<li>Map your columns to the CRM fields and confirm the import.</li>
</ol>
<p><em>Note: Imports are limited to 5,000 rows per file on the free plan.</em></p>`,
      },
      {
        id: "gs-4",
        title: "Understanding the sidebar navigation",
        summary: "A quick tour of the main navigation and what each section does.",
        readTime: "2 min read",
        content: `<p>The sidebar gives you quick access to every section of Saleque CRM:</p>
<ul>
<li><strong>Search</strong> — instantly find any lead, deal, task, or account. Press <kbd>Ctrl+K</kbd> to open the quick search.</li>
<li><strong>Home</strong> — your personalised dashboard with key metrics and recent activity.</li>
<li><strong>Mailbox</strong> — integrated email with Inbox, Drafts, Sent, and Scheduled folders.</li>
<li><strong>Calendar</strong> — view and schedule meetings, follow-ups, and reminders.</li>
<li><strong>Analytics</strong> — charts and reports on pipeline performance and revenue.</li>
<li><strong>Leads / Accounts / Deals / Tasks</strong> — the four core CRM modules.</li>
<li><strong>Trash</strong> — recently deleted records (auto-purged after 30 days).</li>
</ul>`,
      },
    ],
  },
  {
    id: "core-features",
    emoji: "✨",
    title: "Core Features",
    description: "Make the most of leads, deals, tasks, and accounts",
    articles: [
      {
        id: "cf-1",
        title: "Managing Leads",
        summary: "How to create, qualify, and convert leads into deals.",
        readTime: "3 min read",
        content: `<p>Leads represent potential customers who have shown interest in your product or service.</p>
<p><strong>Creating a lead:</strong> Click <em>+ Add Lead</em> on the Leads page. Fill in the contact name, company, email, and lead source.</p>
<p><strong>Lead statuses:</strong></p>
<ul>
<li><strong>Hot</strong> — actively engaged, likely to convert soon.</li>
<li><strong>Qualified</strong> — meets your ideal customer profile.</li>
<li><strong>Warm</strong> — interested but not ready yet.</li>
<li><strong>Natural</strong> — neutral, needs more nurturing.</li>
<li><strong>Cold</strong> — low engagement or not a strong fit.</li>
</ul>
<p><strong>Converting to a deal:</strong> Open the lead detail page and click <em>Convert to Deal</em>. A new deal is created and linked to the lead automatically.</p>`,
      },
      {
        id: "cf-2",
        title: "Working with Deals",
        summary: "Move opportunities through your pipeline from Discovery to Closed Won.",
        readTime: "3 min read",
        content: `<p>Deals track opportunities as they move through your sales pipeline.</p>
<p><strong>Pipeline stages (default):</strong> Discovery → Qualification → Proposal → Negotiation → Closed Won / Closed Lost</p>
<p>You can customise these stages in <em>Settings → Pipelines</em>.</p>
<p><strong>Views:</strong></p>
<ul>
<li><strong>Grid (Kanban)</strong> — drag cards between columns to update stages.</li>
<li><strong>List</strong> — a sortable table view ideal for large deal volumes.</li>
</ul>
<p><strong>Deal health:</strong> Each deal shows an engagement score, timeline health, and stakeholder buy-in percentage calculated by our AI engine.</p>`,
      },
      {
        id: "cf-3",
        title: "Using the integrated Mailbox",
        summary: "Send, receive, and manage emails without leaving the CRM.",
        readTime: "3 min read",
        content: `<p>The Mailbox is a full email client built directly into Saleque CRM.</p>
<p><strong>Folders available:</strong> Inbox, Sent, Drafts, Scheduled, Important, Bin.</p>
<p><strong>Composing an email:</strong> Click the blue <em>+ Compose</em> button in the Mailbox sidebar. A floating compose window appears — you can continue browsing the CRM while writing.</p>
<p><strong>Rich text editor:</strong> The compose window supports bold, italic, lists, links, and inline attachments.</p>
<p><strong>Drafts:</strong> Emails are automatically saved as drafts. Access them from the <em>Drafts</em> folder at any time.</p>`,
      },
      {
        id: "cf-4",
        title: "Creating and assigning Tasks",
        summary: "Keep your team on track with tasks linked to deals and leads.",
        readTime: "2 min read",
        content: `<p>Tasks help your team track to-dos related to sales activities.</p>
<p><strong>Task priorities:</strong> High, Medium, Low — each with its own colour in the Kanban board.</p>
<p><strong>Creating a task:</strong> Click <em>+ Add Task</em> on the Tasks page, or create one directly from a lead or deal detail page.</p>
<p><strong>Fields:</strong> Assignee, Due Date, Estimated Time, Spent Time, Status, Priority, and Tags.</p>
<p><strong>Views:</strong></p>
<ul>
<li><strong>Grid (Kanban)</strong> — cards grouped by priority column.</li>
<li><strong>List</strong> — flat sortable table.</li>
</ul>`,
      },
    ],
  },
  {
    id: "billing",
    emoji: "💳",
    title: "Billing & Plans",
    description: "Understand your plan, invoices, and payment methods",
    articles: [
      {
        id: "b-1",
        title: "Available plans and pricing",
        summary: "Compare Starter, Growth, and Enterprise plans.",
        readTime: "2 min read",
        content: `<p>Saleque CRM offers three plans to suit teams of all sizes:</p>
<p><strong>Starter (Free)</strong><br/>Up to 3 users, 500 leads, 5GB storage. Perfect for small teams getting started.</p>
<p><strong>Growth ($29/user/month)</strong><br/>Unlimited leads and deals, 50GB storage, advanced analytics, AI insights, and email integration.</p>
<p><strong>Enterprise (Custom pricing)</strong><br/>Custom pipelines, SSO, dedicated support, SLA guarantees, and unlimited storage.</p>
<p>You can upgrade or downgrade your plan at any time from <em>Settings → Billing</em>.</p>`,
      },
      {
        id: "b-2",
        title: "Managing invoices and payment methods",
        summary: "View past invoices and update your payment card.",
        readTime: "2 min read",
        content: `<p>All billing is managed in <em>Settings → Billing</em>.</p>
<p><strong>Viewing invoices:</strong> Your invoice history shows the date, amount, and status (Paid / Due). Click any invoice to download the PDF.</p>
<p><strong>Updating payment method:</strong> Click <em>Add Payment Method</em> and enter your new card details. The new card becomes your default immediately.</p>
<p><strong>Cancelling your plan:</strong> Click <em>Cancel Subscription</em> at the bottom of the Billing page. Your account remains active until the end of the current billing period.</p>`,
      },
      {
        id: "b-3",
        title: "Credit balance and referrals",
        summary: "Earn credits by referring other teams to Saleque CRM.",
        readTime: "1 min read",
        content: `<p>Earn account credits by referring new workspaces to Saleque CRM.</p>
<p><strong>How it works:</strong></p>
<ol>
<li>Share your unique referral link (found in <em>Settings → Billing → Credits</em>).</li>
<li>When a referred workspace upgrades to a paid plan, you receive <strong>$20 credit</strong>.</li>
<li>Credits are applied automatically to your next invoice.</li>
</ol>
<p>Credits do not expire and can cover up to 100% of your monthly bill.</p>`,
      },
    ],
  },
  {
    id: "account-security",
    emoji: "🔒",
    title: "Account & Security",
    description: "Manage your profile, password, and sessions",
    articles: [
      {
        id: "as-1",
        title: "Updating your profile",
        summary: "Change your name, email, avatar, and notification preferences.",
        readTime: "2 min read",
        content: `<p>Your profile settings are accessible from <em>Settings → Profile</em>.</p>
<p><strong>What you can update:</strong></p>
<ul>
<li>Full name and display name</li>
<li>Profile picture (PNG/JPG, max 5MB)</li>
<li>Email address (requires re-verification)</li>
<li>Phone number</li>
<li>Timezone and language preferences</li>
</ul>
<p>Changes are saved automatically. If you update your email, a verification link is sent to the new address before the change takes effect.</p>`,
      },
      {
        id: "as-2",
        title: "Changing your password",
        summary: "Update your password and set up two-factor authentication.",
        readTime: "2 min read",
        content: `<p>Go to <em>Settings → Profile → Password</em> tab to update your credentials.</p>
<p><strong>Password requirements:</strong></p>
<ul>
<li>At least 8 characters</li>
<li>Contains uppercase and lowercase letters</li>
<li>Contains at least one number or special character</li>
</ul>
<p><strong>Two-factor authentication (2FA):</strong> Enable 2FA from the same tab. Saleque supports authenticator apps (Google Authenticator, Authy) and SMS codes.</p>
<p>If you've forgotten your password, use the <em>Forgot Password</em> link on the login page.</p>`,
      },
      {
        id: "as-3",
        title: "Managing active sessions",
        summary: "Review and revoke login sessions on other devices.",
        readTime: "1 min read",
        content: `<p>You can see all currently active sessions in <em>Settings → Profile → Sessions</em> tab.</p>
<p>Each session shows the:</p>
<ul>
<li>Device type and browser</li>
<li>Location (approximate, based on IP)</li>
<li>Last active time</li>
</ul>
<p>Click <em>Revoke</em> next to any session to sign that device out immediately. Use <em>Revoke All Other Sessions</em> to log out of all devices except the current one.</p>`,
      },
    ],
  },
];

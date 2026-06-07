import { Conversation } from "./types";

export const MOCK_CONVERSATIONS: Conversation[] = [
  {
    id: "conv-1",
    topic: "Confirmation of Permanent Employment",
    folder: "inbox",
    totalCount: 2,
    messages: [
      {
        id: "msg-1-1",
        conversationId: "conv-1",
        subject: "Confirmation of Permanent Employment",
        from: { name: "HR Of Elegant IT Limited", email: "hr@eleganttechbd.com" },
        toRecipients: [{ name: "Arfaz Ahamed", email: "arfazahamed31@gmail.com" }],
        ccRecipients: [{ name: "Management", email: "mgmt@eleganttechbd.com" }],
        bodyPreview: "We are pleased to inform you that your probation period has been completed successfully...",
        body: {
          contentType: "HTML",
          content: `<p>Dear <strong>Mr. Arfaz Ahamed</strong>,</p>
                    <p>We are pleased to inform you that your probation period has been completed successfully, and your employment has been confirmed as permanent.</p>
                    <p>Please find attached the official confirmation letter outlining your updated benefits and revised salary details for your reference.</p>
                    <p>We appreciate your contributions to date and look forward to your continued association with <strong>Elegant IT Limited</strong>.</p>
                    <br/>
                    <p>Warm regards,</p>
                    <p><span style="color: #8b5cf6"><strong>Elegant IT Limited</strong></span><br/><a href="https://www.eleganttechbd.com">www.eleganttechbd.com</a></p>`,
        },
        isRead: true,
        isDraft: false,
        hasAttachments: true,
        attachments: [
          { id: "att-1", name: "Confirmation_Letter_Arfaz.pdf", contentType: "application/pdf", size: 245760 },
          { id: "att-2", name: "Salary_Revised_Structure.xlsx", contentType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", size: 122880 }
        ],
        importance: "high",
        receivedDateTime: "2026-06-03T09:43:00Z",
        sentDateTime: "2026-06-03T09:42:00Z",
      },
      {
        id: "msg-1-2",
        conversationId: "conv-1",
        subject: "Re: Confirmation of Permanent Employment",
        from: { name: "Arfaz Ahamed", email: "arfazahamed31@gmail.com" },
        toRecipients: [{ name: "HR Of Elegant IT Limited", email: "hr@eleganttechbd.com" }],
        bodyPreview: "Dear HR, Thank you for the confirmation of my permanent employment at Elegant IT Limited...",
        body: {
          contentType: "HTML",
          content: `<p>Dear HR,</p>
                    <p>Thank you for the confirmation of my permanent employment at Elegant IT Limited.</p>
                    <p>I sincerely appreciate the opportunity and the trust the company has placed in me. I am grateful for the support and guidance I have received during my probation period. I look forward to continuing to contribute to the team and delivering my best in the days ahead.</p>
                    <p>Please let me know if there are any formalities or documents required from my side.</p>
                    <br/>
                    <p>Warm regards,</p>
                    <p>Arfaz Ahamed</p>`,
        },
        isRead: true,
        isDraft: false,
        hasAttachments: false,
        attachments: [],
        importance: "normal",
        receivedDateTime: "2026-06-03T10:22:00Z",
        sentDateTime: "2026-06-03T10:21:00Z",
      }
    ],
  },
  {
    id: "conv-2",
    topic: "Vibrant UI Refresh / Glassmorphism Styling Guidance",
    folder: "inbox",
    totalCount: 1,
    messages: [
      {
        id: "msg-2-1",
        conversationId: "conv-2",
        subject: "Vibrant UI Refresh / Glassmorphism Styling Guidance",
        from: { name: "Design Team", email: "design@eleganttechbd.com" },
        toRecipients: [{ name: "Arfaz Ahamed", email: "arfazahamed31@gmail.com" }],
        bodyPreview: "Hi Arfaz, We have drafted a preliminary design guidelines document outlining the transition to glassmorphism...",
        body: {
          contentType: "HTML",
          content: `<p>Hi Arfaz,</p>
                    <p>We have drafted a preliminary design guidelines document outlining the transition to glassmorphism UI components across the main CRM dashboards.</p>
                    <p>Please review and verify if these shadows, borders, and backdrop filters are feasible to run on both tailwind and vanilla CSS without degrading rendering performance.</p>
                    <br/>
                    <p>Thanks,<br/>Lead UX/UI Designer</p>`,
        },
        isRead: false,
        isDraft: false,
        hasAttachments: true,
        attachments: [
          { id: "att-3", name: "glassmorphism_design_system_v2.fig", contentType: "application/octet-stream", size: 4892700 }
        ],
        importance: "normal",
        receivedDateTime: "2026-06-04T04:12:00Z",
        sentDateTime: "2026-06-04T04:10:00Z",
      }
    ],
  },
  {
    id: "conv-3",
    topic: "Scheduled Release of Saleque CRM v1.4",
    folder: "scheduled",
    totalCount: 1,
    messages: [
      {
        id: "msg-3-1",
        conversationId: "conv-3",
        subject: "Scheduled Release of Saleque CRM v1.4",
        from: { name: "Devops Team", email: "devops@eleganttechbd.com" },
        toRecipients: [{ name: "Release Committee", email: "committee@eleganttechbd.com" }],
        bodyPreview: "This email is scheduled to go live right before deploy. Version 1.4 deployment logs and checklist attached...",
        body: {
          contentType: "HTML",
          content: `<p>Team,</p>
                    <p>This email is scheduled to go live right before deploy.</p>
                    <p>Version 1.4 deployment logs and checklist have been prepared. The deployment is scheduled for Sunday at 02:00 AM UTC. Please review the pipeline details and sign off.</p>
                    <br/>
                    <p>Cheers,<br/>DevOps Team</p>`,
        },
        isRead: true,
        isDraft: false,
        hasAttachments: true,
        attachments: [
          { id: "att-4", name: "release_checklist_v1.4.pdf", contentType: "application/pdf", size: 812000 }
        ],
        importance: "high",
        receivedDateTime: "2026-06-05T02:00:00Z",
        sentDateTime: "2026-06-05T02:00:00Z",
      }
    ],
  },
  {
    id: "conv-4",
    topic: "Urgent: Project Budget Signoff",
    folder: "important",
    totalCount: 1,
    messages: [
      {
        id: "msg-4-1",
        conversationId: "conv-4",
        subject: "Urgent: Project Budget Signoff",
        from: { name: "Finances SaleQue", email: "finance@saleque.com" },
        toRecipients: [{ name: "Arfaz Ahamed", email: "arfazahamed31@gmail.com" }],
        bodyPreview: "Dear Team, We need a formal confirmation regarding the allocated server budget for Q3...",
        body: {
          contentType: "HTML",
          content: `<p>Dear Team,</p>
                    <p>We need a formal confirmation regarding the allocated server budget for Q3. This needs to be approved today to proceed with infrastructure updates.</p>
                    <p>Please review and hit signoff ASAP.</p>`,
        },
        isRead: false,
        isDraft: false,
        hasAttachments: false,
        attachments: [],
        importance: "high",
        receivedDateTime: "2026-06-04T08:30:00Z",
        sentDateTime: "2026-06-04T08:29:00Z",
      }
    ],
  },
  {
    id: "conv-5",
    topic: "Spam Offer: Cheap Domain Registration",
    folder: "bin",
    totalCount: 1,
    messages: [
      {
        id: "msg-5-1",
        conversationId: "conv-5",
        subject: "Spam Offer: Cheap Domain Registration",
        from: { name: "Spam Register", email: "promo@cheapdomainz.xyz" },
        toRecipients: [{ name: "Arfaz Ahamed", email: "arfazahamed31@gmail.com" }],
        bodyPreview: "Buy domains for only $0.99! Limited time offer register today...",
        body: {
          contentType: "HTML",
          content: `<p>Buy domains for only $0.99! Limited time offer register today and get free SSL certificates and hosting for your site.</p>`,
        },
        isRead: true,
        isDraft: false,
        hasAttachments: false,
        attachments: [],
        importance: "low",
        receivedDateTime: "2026-06-01T12:00:00Z",
        sentDateTime: "2026-06-01T11:58:00Z",
      }
    ],
  },
  {
    id: "conv-6",
    topic: "Sent Draft: API Integration Contract",
    folder: "sent",
    totalCount: 1,
    messages: [
      {
        id: "msg-6-1",
        conversationId: "conv-6",
        subject: "Sent Draft: API Integration Contract",
        from: { name: "Arfaz Ahamed", email: "arfazahamed31@gmail.com" },
        toRecipients: [{ name: "Client Partner", email: "partner@clientapi.com" }],
        bodyPreview: "Hello Partner, As requested, here is the finalized API integration SLA contract draft...",
        body: {
          contentType: "HTML",
          content: `<p>Hello Partner,</p>
                    <p>As requested, here is the finalized API integration SLA contract draft. Let us know if we need to make any alterations to the data retention clauses.</p>
                    <br/>
                    <p>Kind regards,<br/>Arfaz Ahamed</p>`,
        },
        isRead: true,
        isDraft: false,
        hasAttachments: false,
        attachments: [],
        importance: "normal",
        receivedDateTime: "2026-06-02T15:30:00Z",
        sentDateTime: "2026-06-02T15:28:00Z",
      }
    ],
  }
];

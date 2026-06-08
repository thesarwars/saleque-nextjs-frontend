import MailFolderList from "@/components/modules/dashboard/MailBox/MailFolderList";

export const metadata = {
  title: "Drafts - Saleque CRM",
};

export default function DraftsPage() {
  return <MailFolderList folder="drafts" />;
}

import MailFolderList from "@/components/modules/dashboard/MailBox/MailFolderList";

export const metadata = {
  title: "Inbox - Saleque CRM",
};

export default function InboxPage() {
  return <MailFolderList folder="inbox" />;
}

import MailFolderList from "@/components/modules/dashboard/MailBox/MailFolderList";

export const metadata = {
  title: "Sent - Saleque CRM",
};

export default function SentPage() {
  return <MailFolderList folder="sent" />;
}

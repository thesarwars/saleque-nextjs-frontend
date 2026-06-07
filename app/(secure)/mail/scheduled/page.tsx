import MailFolderList from "@/components/modules/dashboard/MailBox/MailFolderList";

export const metadata = {
  title: "Scheduled - Saleque CRM",
};

export default function ScheduledPage() {
  return <MailFolderList folder="scheduled" />;
}

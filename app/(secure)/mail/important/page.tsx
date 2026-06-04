import MailFolderList from "@/components/modules/dashboard/MailBox/MailFolderList";

export const metadata = {
  title: "Important - Saleque CRM",
};

export default function ImportantPage() {
  return <MailFolderList folder="important" />;
}

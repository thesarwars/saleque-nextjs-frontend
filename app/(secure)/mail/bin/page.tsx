import MailFolderList from "@/components/modules/dashboard/MailBox/MailFolderList";

export const metadata = {
  title: "Bin - Saleque CRM",
};

export default function BinPage() {
  return <MailFolderList folder="bin" />;
}

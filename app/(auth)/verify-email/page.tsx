import { Suspense } from "react";

import VerifyEmailComponent from "@/components/modules/auth/VerifyEmailComponent";

export const metadata = {
  title: "Verify email | CRM",
  description: "Confirm your email address",
};

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<p className="text-muted-foreground font-medium">Loading…</p>}>
      <VerifyEmailComponent />
    </Suspense>
  );
}

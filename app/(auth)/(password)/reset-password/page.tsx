import { Suspense } from "react";

import ResetPasswordComponent from "@/components/modules/auth/ResetPasswordComponent";

export const metadata = {
  title: "Reset Password | CRM",
  description: "Set a new password to secure your account.",
};

const ResetPasswordPage = () => {
  return (
    <Suspense fallback={<p className="text-muted-foreground font-medium">Loading…</p>}>
      <ResetPasswordComponent />
    </Suspense>
  );
};

export default ResetPasswordPage;

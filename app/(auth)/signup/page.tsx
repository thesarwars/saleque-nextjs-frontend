import { Suspense } from "react";

import SignupComponent from "@/components/modules/auth/SignupComponent";

export const metadata = {
  title: "Signup | CRM",
  description: "Create an account to start managing your team and deals.",
};

const SignupPage = () => {
  return (
    <Suspense fallback={<p className="text-muted-foreground font-medium">Loading…</p>}>
      <SignupComponent />
    </Suspense>
  );
};

export default SignupPage;

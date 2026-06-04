import { Suspense } from "react";

import LoginComponent from "@/components/modules/auth/LoginComponent";

export const metadata = {
  title: "Login | CRM",
  description: "Sign in to your account to manage your deals and team.",
};

const LoginPage = () => {
  return (
    <Suspense fallback={<p className="text-muted-foreground font-medium">Loading…</p>}>
      <LoginComponent />
    </Suspense>
  );
};

export default LoginPage;

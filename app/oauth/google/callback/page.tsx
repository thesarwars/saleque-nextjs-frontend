import { Suspense } from "react";

import OAuthGoogleCallbackComponent from "@/components/modules/auth/OAuthGoogleCallbackComponent";

export const metadata = {
  title: "Signing in | CRM",
};

export default function OAuthGoogleCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#0e0e0d] text-white">
          Completing sign-in…
        </div>
      }
    >
      <OAuthGoogleCallbackComponent />
    </Suspense>
  );
}

// Spec wanted MDX /legal/*; per LOCKED DECISION Q6 we keep existing TSX /terms + /privacy
// and provide /legal/* redirects to satisfy spec-shaped URLs. No @next/mdx.
import { redirect } from "next/navigation";

export default function LegalPrivacyRedirect() {
  redirect("/privacy");
}

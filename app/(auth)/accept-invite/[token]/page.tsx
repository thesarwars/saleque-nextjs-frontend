"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { getInvitePreview, acceptInvite } from "@/lib/workspace/api";
import type { InvitePreview } from "@/lib/workspace/types";
import { getClientAccessToken } from "@/lib/auth/userProfile";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

type State =
  | { kind: "loading" }
  | { kind: "preview"; data: InvitePreview }
  | { kind: "expired" }
  | { kind: "error"; message: string }
  | { kind: "accepted" };

export default function AcceptInvitePage() {
  const { token } = useParams<{ token: string }>();
  const router = useRouter();
  const [state, setState] = useState<State>({ kind: "loading" });
  const [accepting, setAccepting] = useState(false);
  const isAuthenticated = Boolean(getClientAccessToken());

  useEffect(() => {
    getInvitePreview(token)
      .then((data) => setState({ kind: "preview", data }))
      .catch((err) => {
        const msg: string = err instanceof Error ? err.message : String(err);
        if (msg.toLowerCase().includes("expired")) {
          setState({ kind: "expired" });
        } else {
          setState({ kind: "error", message: msg });
        }
      });
  }, [token]);

  const handleAccept = async () => {
    setAccepting(true);
    try {
      const result = await acceptInvite(token);
      // Store new access token
      document.cookie = `accessToken=${encodeURIComponent(result.access_token)}; path=/; max-age=900; SameSite=Lax`;
      localStorage.setItem("saleque_active_workspace_id", result.workspace_id);
      setState({ kind: "accepted" });
      toast.success("You've joined the workspace!");
      setTimeout(() => router.push("/"), 1500);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to accept invite");
    } finally {
      setAccepting(false);
    }
  };

  if (state.kind === "loading") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-white">
        <div className="w-8 h-8 border-2 border-[#f8a982] border-t-transparent rounded-full animate-spin" />
        <p className="mt-4 text-sm text-muted-foreground">Loading invitation…</p>
      </div>
    );
  }

  if (state.kind === "expired") {
    return (
      <div className="flex flex-col items-center gap-4 text-center py-8">
        <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center">
          <span className="text-3xl">⏰</span>
        </div>
        <h2 className="text-2xl font-bold text-white">Invitation Expired</h2>
        <p className="text-muted-foreground max-w-sm">
          This invite link has expired. Ask an admin to send a new invitation.
        </p>
        <Link href="/login">
          <Button variant="outline" className="mt-2">Go to Login</Button>
        </Link>
      </div>
    );
  }

  if (state.kind === "error") {
    return (
      <div className="flex flex-col items-center gap-4 text-center py-8">
        <div className="w-16 h-16 rounded-full bg-yellow-500/10 flex items-center justify-center">
          <span className="text-3xl">⚠️</span>
        </div>
        <h2 className="text-2xl font-bold text-white">Invalid Invitation</h2>
        <p className="text-muted-foreground max-w-sm">{state.message}</p>
        <Link href="/login">
          <Button variant="outline" className="mt-2">Go to Login</Button>
        </Link>
      </div>
    );
  }

  if (state.kind === "accepted") {
    return (
      <div className="flex flex-col items-center gap-4 text-center py-8">
        <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center">
          <span className="text-3xl">✓</span>
        </div>
        <h2 className="text-2xl font-bold text-white">Welcome aboard!</h2>
        <p className="text-muted-foreground">Redirecting you to your workspace…</p>
      </div>
    );
  }

  const { data } = state;

  return (
    <div className="flex flex-col gap-8">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white tracking-tight">
          You&apos;ve been invited
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {data.inviter_name} invited you to join a workspace
        </p>
      </div>

      {/* Invite card */}
      <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#FF5E15] to-[#f8a982] flex items-center justify-center text-white font-bold text-xl">
            {data.org_name[0].toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-white">{data.org_name}</p>
            {data.workspace_name && (
              <p className="text-sm text-muted-foreground">{data.workspace_name}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-lg bg-white/5 p-3">
            <p className="text-muted-foreground text-xs mb-1">Invited by</p>
            <p className="text-white font-medium">{data.inviter_name}</p>
          </div>
          <div className="rounded-lg bg-white/5 p-3">
            <p className="text-muted-foreground text-xs mb-1">Role</p>
            <p className="text-white font-medium capitalize">{data.role_name}</p>
          </div>
          <div className="col-span-2 rounded-lg bg-white/5 p-3">
            <p className="text-muted-foreground text-xs mb-1">Invited email</p>
            <p className="text-white font-medium">{data.email}</p>
          </div>
        </div>

        <p className="text-xs text-muted-foreground text-center">
          Expires {new Date(data.expires_at).toLocaleDateString()}
        </p>
      </div>

      {/* CTA */}
      {isAuthenticated ? (
        <Button
          onClick={handleAccept}
          disabled={accepting}
          className="w-full bg-[#f8a982] hover:bg-[#f8a982]/90 text-black font-semibold rounded-xl h-12 shadow-lg shadow-[#f8a982]/20"
        >
          {accepting ? "Joining…" : "Accept & Join Workspace"}
        </Button>
      ) : (
        <div className="flex flex-col gap-3">
          <p className="text-center text-sm text-muted-foreground">
            Sign in or create an account to accept this invitation
          </p>
          <Link href={`/login?next=/accept-invite/${token}`} className="w-full">
            <Button className="w-full bg-[#f8a982] hover:bg-[#f8a982]/90 text-black font-semibold rounded-xl h-12">
              Sign In to Accept
            </Button>
          </Link>
          <Link
            href={`/signup?next=/accept-invite/${token}&email=${encodeURIComponent(data.email)}`}
            className="w-full"
          >
            <Button variant="outline" className="w-full rounded-xl h-12 border-white/10 text-white hover:bg-white/5">
              Create New Account
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}

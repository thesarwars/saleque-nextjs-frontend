"use client"

import { useState, useCallback, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { toast } from "sonner"
import { Loader2, CheckCircle2, AlertTriangle, ShieldAlert, MailCheck } from "lucide-react"

// ── Types ──────────────────────────────────────────────────────
type VerifyStatus = "loading" | "success" | "expired" | "error"

// ── Inner component (needs Suspense boundary for useSearchParams) ──
function VerifyEmailContent() {
    const searchParams = useSearchParams()

    const token = searchParams.get("token")

    // TODO: Replace with actual API call when ready
    // For now, just log the token
    if (token) {
        console.log("Verification token:", token)
    }

    // Determine initial status based on token presence
    // When the real API is integrated, this will become async state
    const initialStatus: VerifyStatus = token ? "loading" : "error"
    const initialMessage = token
        ? ""
        : "No verification token found. Please check your email link."

    const [status] = useState<VerifyStatus>(initialStatus)
    const [message] = useState(initialMessage)
    const [resending, setResending] = useState(false)

    // ── Resend handler ─────────────────────────────────────────
    const handleResend = useCallback(async () => {
        setResending(true)
        try {
            // TODO: Replace with actual resend API call
            console.log("Resending verification email...")
            await new Promise((resolve) => setTimeout(resolve, 1500))
            toast.success("Verification email sent!", {
                description: "Check your inbox for the new link.",
            })
        } catch {
            toast.error("Failed to resend email", {
                description: "Please try again in a moment.",
            })
        } finally {
            setResending(false)
        }
    }, [])

    // ── Status-based rendering config ──────────────────────────
    const statusConfig = {
        loading: {
            icon: <Loader2 className="h-12 w-12 text-[#FF5E15] animate-spin" />,
            title: "Verifying Your Email",
            titleColor: "text-white",
            ringColor: "ring-[#FF5E15]/20",
            bgGlow: "bg-[#FF5E15]/10",
        },
        success: {
            icon: <CheckCircle2 className="h-12 w-12 text-emerald-400" />,
            title: "Email Verified!",
            titleColor: "text-emerald-400",
            ringColor: "ring-emerald-400/20",
            bgGlow: "bg-emerald-400/10",
        },
        expired: {
            icon: <AlertTriangle className="h-12 w-12 text-amber-400" />,
            title: "Link Expired",
            titleColor: "text-amber-400",
            ringColor: "ring-amber-400/20",
            bgGlow: "bg-amber-400/10",
        },
        error: {
            icon: <ShieldAlert className="h-12 w-12 text-red-400" />,
            title: "Verification Failed",
            titleColor: "text-red-400",
            ringColor: "ring-red-400/20",
            bgGlow: "bg-red-400/10",
        },
    }

    const config = statusConfig[status]

    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-[#0e0e0d] selection:bg-[#f8a982]/30 relative overflow-hidden">
            {/* Background ambient glow */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-[-15%] left-[-10%] w-[35%] h-[35%] bg-[#FF5E15] blur-[180px] rounded-full opacity-15 animate-pulse" />
                <div className="absolute bottom-[-15%] right-[-10%] w-[35%] h-[35%] bg-[#576BFF] blur-[180px] rounded-full opacity-15 animate-pulse delay-700" />
            </div>

            {/* Card */}
            <div className="relative z-10 w-full max-w-md mx-4 animate-in fade-in slide-in-from-bottom-6 duration-700">
                <div
                    className={`
                        rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-2xl
                        p-8 sm:p-10 text-center space-y-6
                        shadow-[0_8px_60px_-10px_rgba(0,0,0,0.5)]
                        ring-1 ring-inset ${config.ringColor}
                        transition-all duration-500
                    `}
                >
                    {/* Icon with glow ring */}
                    <div className="flex justify-center">
                        <div
                            className={`
                                p-5 rounded-full ${config.bgGlow}
                                border border-white/10
                                transition-all duration-500
                            `}
                        >
                            {config.icon}
                        </div>
                    </div>

                    {/* Title */}
                    <h1
                        className={`text-2xl sm:text-3xl font-bold tracking-tight ${config.titleColor} transition-colors duration-500`}
                    >
                        {config.title}
                    </h1>

                    {/* Message */}
                    {message && (
                        <p className="text-sm sm:text-base text-neutral-400 leading-relaxed max-w-sm mx-auto">
                            {message}
                        </p>
                    )}

                    {/* Loading dots animation */}
                    {status === "loading" && (
                        <div className="flex items-center justify-center gap-1.5 pt-2">
                            {[0, 1, 2].map((i) => (
                                <span
                                    key={i}
                                    className="h-2 w-2 rounded-full bg-[#FF5E15]/60 animate-bounce"
                                    style={{ animationDelay: `${i * 150}ms` }}
                                />
                            ))}
                        </div>
                    )}

                    {/* Success — redirect indicator */}
                    {status === "success" && (
                        <div className="flex items-center justify-center gap-2 text-sm text-emerald-400/70 pt-1">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Redirecting to onboarding...</span>
                        </div>
                    )}

                    {/* Expired — Resend button */}
                    {status === "expired" && (
                        <div className="pt-2 space-y-3">
                            <button
                                onClick={handleResend}
                                disabled={resending}
                                className="
                                    w-full inline-flex items-center justify-center gap-2.5
                                    px-6 py-3 rounded-xl text-sm font-semibold
                                    bg-gradient-to-r from-[#FF5E15] to-[#FF7A3D]
                                    text-white shadow-lg shadow-[#FF5E15]/25
                                    hover:shadow-[#FF5E15]/40 hover:brightness-110
                                    active:scale-[0.98]
                                    disabled:opacity-50 disabled:cursor-not-allowed
                                    transition-all duration-200
                                "
                            >
                                {resending ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        Sending...
                                    </>
                                ) : (
                                    <>
                                        <MailCheck className="h-4 w-4" />
                                        Resend Verification Link
                                    </>
                                )}
                            </button>
                            <p className="text-xs text-neutral-500">
                                A new verification email will be sent to your registered address.
                            </p>
                        </div>
                    )}

                    {/* Generic error — retry hint */}
                    {status === "error" && (
                        <div className="pt-2">
                            <p className="text-xs text-neutral-500">
                                If this keeps happening, please contact support or try signing up again.
                            </p>
                        </div>
                    )}
                </div>

                {/* Bottom branding */}
                <p className="text-center text-xs text-neutral-600 mt-6">
                    Saleque <span className="text-[#f8a982]">·</span> Intelligent Sales & CRM
                </p>
            </div>
        </div>
    )
}

// ── Page wrapper with Suspense ─────────────────────────────────

export default function VerifyEmailPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen w-full flex items-center justify-center bg-[#0e0e0d]">
                    <Loader2 className="h-8 w-8 text-[#FF5E15] animate-spin" />
                </div>
            }
        >
            <VerifyEmailContent />
        </Suspense>
    )
}

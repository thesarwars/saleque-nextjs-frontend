import React from "react";
import Link from "next/link";

interface AuthLayoutProps {
  children: React.ReactNode;
}

const AuthLayout = ({ children }: AuthLayoutProps) => {
  return (
    <div className="min-h-screen w-full flex bg-[#0e0e0d] selection:bg-[#f8a982]/30">
      {/* Left Decoration Panel - Hidden on Small Screens */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-[#121211] border-r border-white/5 items-center justify-center p-12">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#FF5E15] blur-[150px] rounded-full animate-pulse" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#576BFF] blur-[150px] rounded-full animate-pulse delay-700" />
        </div>
        
        <div className="relative z-10 max-w-lg space-y-8 animate-in fade-in slide-in-from-left-8 duration-700 delay-200">
          <div className="space-y-4">
            <h1 className="text-5xl font-extrabold tracking-tighter text-white leading-[1.1]">
              Elevate Your <br />
              <span className="bg-gradient-to-r from-[#FF5E15] via-[#F42AA4] to-[#576BFF] bg-clip-text text-transparent italic">
                Productivity
              </span>
            </h1>
            <p className="text-lg text-muted-foreground font-medium leading-relaxed max-w-md">
              The ultimate workspace for modern teams. Streamline your workflow, manage deals, and collaborate in real-time.
            </p>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: "AI Powered", desc: "Smart automation" },
              { label: "Fast & Secure", desc: "Enterprise grade" },
            ].map((feature, i) => (
              <div key={i} className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
                <p className="text-sm font-bold text-white mb-1">{feature.label}</p>
                <p className="text-xs text-muted-foreground">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12 relative">
        {/* Mobile Accents */}
        <div className="lg:hidden absolute inset-0 opacity-10 pointer-events-none">
            <div className="absolute top-0 left-0 w-64 h-64 bg-[#FF5E15] blur-[100px] rounded-full" />
            <div className="absolute bottom-0 right-0 w-64 h-64 bg-[#576BFF] blur-[100px] rounded-full" />
        </div>
        
        <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="mb-8 block lg:hidden">
             <h2 className="text-3xl font-bold tracking-tight text-white">
                Workspace <span className="text-[#f8a982]">.</span>
             </h2>
          </div>
          {children}

          {/* Legal links footer — Spec wanted MDX /legal/*; per LOCKED DECISION Q6 we keep
              existing TSX /terms + /privacy and provide /legal/* redirects. No @next/mdx. */}
          <p className="mt-8 text-center text-[11px] text-muted-foreground/60">
            By signing in you agree to our{" "}
            <Link href="/terms" className="hover:text-muted-foreground underline underline-offset-2 transition-colors">
              Terms of Service
            </Link>
            {" "}and{" "}
            <Link href="/privacy" className="hover:text-muted-foreground underline underline-offset-2 transition-colors">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;

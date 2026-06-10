import Link from "next/link";
import Image from "next/image";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#fefeff] dark:bg-[#040404] text-foreground transition-colors duration-300">
      {/* Minimal Header */}
      <header className="sticky top-0 z-40 border-b border-border/60 dark:border-border/40 bg-[#fefeff]/80 dark:bg-[#040404]/80 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg overflow-hidden border border-border/50 shrink-0">
              <Image src="/assets/SquareProfile.png" alt="Saleque CRM" width={32} height={32} className="object-cover w-full h-full" />
            </div>
            <span className="text-sm font-bold text-foreground">Saleque CRM</span>
          </Link>
          <Link
            href="/"
            className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 rounded-lg border border-border/60 hover:bg-muted/40 dark:hover:bg-white/5"
          >
            ← Back to app
          </Link>
        </div>
      </header>

      {children}
    </div>
  );
}

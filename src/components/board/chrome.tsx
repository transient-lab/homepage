import Image from "next/image";
import Link from "next/link";

/**
 * Shared chrome for board pages (notice, and future boards like awards/news).
 * Server components — keep them free of hooks.
 */

export function BoardNav() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-border">
      <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <Image src="/logo-icon.svg" alt="" width={32} height={32} className="h-8 w-8" />
          <Image src="/logo-word.svg" alt="Transient Lab" width={63} height={24} className="h-6 w-auto" />
        </Link>
        <Link href="/" className="text-sm text-muted font-medium hover:text-primary transition-colors">
          ← 홈으로
        </Link>
      </div>
    </nav>
  );
}

export function BoardFooter() {
  return (
    <footer className="border-t border-border py-10 mt-24">
      <div className="max-w-4xl mx-auto px-6 flex justify-between text-xs text-muted">
        <span>© 2026 Transient Lab Inc. All rights reserved.</span>
        <span className="tracking-widest uppercase">Make Change in Music Industry</span>
      </div>
    </footer>
  );
}

export function BoardHeader({ label, title }: { label: string; title: string }) {
  return (
    <div className="mb-12">
      <p className="text-xs font-semibold tracking-widest text-muted uppercase mb-3">{label}</p>
      <h1 className="text-3xl md:text-4xl font-bold tracking-tight">{title}</h1>
    </div>
  );
}

export function formatDate(iso: string) {
  const d = new Date(iso);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
}

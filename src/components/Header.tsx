import Link from "next/link";
import { Wallet } from "lucide-react";

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-[#080b0d]/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <div className="grid h-9 w-9 place-items-center rounded-md border border-emerald-300/40 bg-emerald-300/10 font-mono text-sm font-semibold text-emerald-200">
            SC
          </div>
          <div>
            <div className="text-sm font-semibold text-white">SuperCycle</div>
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500">
              Fixed supply v4 curve
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-sm text-slate-300 sm:flex">
          <Link href="/" className="transition hover:text-white">
            Curve
          </Link>
          <Link href="/whitepaper" className="transition hover:text-white">
            Whitepaper
          </Link>
        </nav>

        <button
          type="button"
          disabled
          title="Wallet connection is enabled after contract deployment."
          className="inline-flex h-9 items-center gap-2 rounded-md border border-white/10 bg-white/[0.04] px-3 text-sm text-slate-300 opacity-80"
        >
          <Wallet className="h-4 w-4" />
          <span className="hidden sm:inline">Connect</span>
          <span className="sm:hidden">Wallet</span>
        </button>
      </div>
    </header>
  );
}

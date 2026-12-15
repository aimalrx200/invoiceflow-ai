import { FileSpreadsheet, Sparkles } from "lucide-react";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a href="#" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
            <FileSpreadsheet className="h-5 w-5" />
          </span>
          <span className="text-lg font-bold tracking-tight text-slate-900">
            InvoiceFlow<span className="text-brand-600">.ai</span>
          </span>
        </a>

        <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
          <a
            href="#demo"
            className="transition-colors hover:text-slate-900"
          >
            Live Extractor
          </a>
          <a
            href="#pricing"
            className="transition-colors hover:text-slate-900"
          >
            Pricing
          </a>
          <a
            href="#workflow"
            className="transition-colors hover:text-slate-900"
          >
            How It Works
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <a
            href="#pricing"
            className="hidden rounded-lg px-3.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 sm:inline-flex"
          >
            Sign in
          </a>
          <a
            href="#demo"
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-slate-800"
          >
            <Sparkles className="h-3.5 w-3.5 text-brand-200" />
            Try Free
          </a>
        </div>
      </div>
    </header>
  );
}

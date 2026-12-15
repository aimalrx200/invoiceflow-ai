import { FileSpreadsheet } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white py-12">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
            <FileSpreadsheet className="h-4 w-4" />
          </span>
          <span className="text-sm font-bold text-slate-900">
            InvoiceFlow.ai
          </span>
        </div>

        <p className="text-xs text-slate-500">
          © {new Date().getFullYear()} InvoiceFlow AI Inc. Automated invoice
          extraction for modern finance teams.
        </p>

        <div className="flex items-center gap-6 text-xs font-medium text-slate-500">
          <a href="#demo" className="hover:text-slate-900">
            Extractor
          </a>
          <a href="#pricing" className="hover:text-slate-900">
            Pricing
          </a>
          <a href="#workflow" className="hover:text-slate-900">
            Security
          </a>
        </div>
      </div>
    </footer>
  );
}

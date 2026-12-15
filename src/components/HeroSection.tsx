import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileJson,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const HERO_METRICS = [
  { label: "Field-level accuracy", value: "99.4%" },
  { label: "Avg. extraction speed", value: "1.4 sec" },
  { label: "Hours saved monthly", value: "42+ hrs" },
] as const;

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-b from-slate-50 via-white to-white pt-14 pb-20 sm:pt-20 sm:pb-28">
      {/* Subtle decorative radial backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 -z-0 flex justify-center overflow-hidden blur-3xl"
      >
        <div className="h-72 w-[44rem] rounded-full bg-gradient-to-tr from-brand-200/50 via-indigo-100/40 to-sky-100/50 opacity-70" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left column: Copy & CTAs */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50/80 px-3.5 py-1 text-xs font-semibold text-brand-700">
              <Sparkles className="h-3.5 w-3.5" />
              <span>AI-Powered Invoice Intelligence</span>
            </div>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]">
              Turn messy invoices into{" "}
              <span className="bg-gradient-to-r from-brand-600 to-violet-600 bg-clip-text text-transparent">
                clean accounting data
              </span>{" "}
              in seconds.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Drop any PDF or scanned invoice and let our multimodal AI extract
              vendors, line items, tax breakdowns, and totals with zero manual
              templates—ready for QuickBooks, Xero, or JSON APIs.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#demo"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
              >
                Test Live Extractor
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#pricing"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:border-slate-400 hover:bg-slate-50"
              >
                View Pricing Plans
              </a>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                No credit card required
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                SOC 2 Type II encrypted
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-emerald-500" />
                14-day free trial
              </span>
            </div>

            {/* Metrics bar */}
            <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-slate-200 pt-7 sm:max-w-lg">
              {HERO_METRICS.map((metric) => (
                <div key={metric.label}>
                  <dt className="text-xs font-medium text-slate-500">
                    {metric.label}
                  </dt>
                  <dd className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                    {metric.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Right column: Structured extraction preview card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <FileJson className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-slate-900">
                      invoice_dec_2026.pdf
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Extracted in 1.3s • 99.4% confidence
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  Verified
                </span>
              </div>

              <div className="mt-4 space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2.5 rounded-xl bg-slate-50 p-3">
                  <div>
                    <span className="block text-[11px] text-slate-500">
                      Vendor
                    </span>
                    <span className="font-semibold text-slate-900">
                      Northstar Logistics
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-slate-500">
                      Invoice #
                    </span>
                    <span className="font-mono font-semibold text-slate-900">
                      INV-90421
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-slate-500">
                      Due Date
                    </span>
                    <span className="font-medium text-slate-800">
                      Dec 31, 2026
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-slate-500">
                      Total Amount
                    </span>
                    <span className="font-bold text-brand-700">$4,820.00</span>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200/80 p-3">
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Parsed Line Items (3)
                  </p>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-slate-700">
                      <span>Freight Consolidation — EU</span>
                      <span className="font-mono font-medium">$2,400.00</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-700">
                      <span>Customs Clearance Fee</span>
                      <span className="font-mono font-medium">$1,120.00</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-700">
                      <span>Priority Cold-Chain Handling</span>
                      <span className="font-mono font-medium">$1,300.00</span>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-slate-900 p-3 font-mono text-[11px] leading-relaxed text-slate-300">
                  <span className="text-slate-500">{"// Webhook payload"}</span>
                  <br />
                  <span className="text-indigo-300">{`{ "status": `}</span>
                  <span className="text-emerald-300">{`"synced_to_xero"`}</span>
                  <span className="text-indigo-300">{`, "tax_valid": true }`}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

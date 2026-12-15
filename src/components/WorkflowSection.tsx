import { Cpu, FileUp, Webhook } from "lucide-react";

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Ingest from anywhere",
    description:
      "Drag and drop PDFs, forward vendor emails, or push documents via our REST API and S3 buckets.",
    icon: FileUp,
  },
  {
    step: "02",
    title: "AI extracts & validates",
    description:
      "Vision-language models parse headers, line items, SKU codes, and tax totals while flagging duplicates.",
    icon: Cpu,
  },
  {
    step: "03",
    title: "Sync to your ledger",
    description:
      "Stream structured JSON to QuickBooks, Xero, NetSuite, or custom webhooks in under two seconds.",
    icon: Webhook,
  },
] as const;

export function WorkflowSection() {
  return (
    <section
      id="workflow"
      className="border-t border-slate-200/70 bg-white py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            From inbox chaos to reconciled books in 3 steps
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {WORKFLOW_STEPS.map(({ step, title, description, icon: Icon }) => (
            <div
              key={step}
              className="rounded-2xl border border-slate-200 bg-slate-50/50 p-6 transition-colors hover:bg-white hover:shadow-soft"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="font-mono text-xs font-semibold text-slate-400">
                  {step}
                </span>
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

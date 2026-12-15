"use client";

import { useState } from "react";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { PRICING_TIERS } from "@/data/pricingTiers";
import type { BillingInterval, PricingTierId } from "@/types/invoice";

export function PricingSection() {
  const [billing, setBilling] = useState<BillingInterval>("annual");
  const [selectedTier, setSelectedTier] = useState<PricingTierId | null>(null);

  return (
    <section
      id="pricing"
      className="border-t border-slate-200/80 bg-slate-50/70 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
            Simple, Transparent Pricing
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Scale invoice automation at your pace
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Start with a 14-day free trial. Upgrade, downgrade, or cancel
            anytime with zero hidden per-line-item surcharges.
          </p>

          {/* Monthly / Annual Billing Toggle */}
          <div className="mt-8 inline-flex items-center rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
            <button
              type="button"
              onClick={() => setBilling("monthly")}
              className={[
                "rounded-lg px-4 py-2 text-xs font-semibold transition-all",
                billing === "monthly"
                  ? "bg-slate-900 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900",
              ].join(" ")}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBilling("annual")}
              className={[
                "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all",
                billing === "annual"
                  ? "bg-slate-900 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900",
              ].join(" ")}
            >
              Annual
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                Save 20%
              </span>
            </button>
          </div>
        </div>

        {/* 3-Tier Responsive Pricing Grid */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-8">
          {PRICING_TIERS.map((tier) => {
            const price =
              billing === "annual" ? tier.annualPrice : tier.monthlyPrice;
            const isHighlighted = Boolean(tier.highlighted);
            const isSelected = selectedTier === tier.id;

            return (
              <div
                key={tier.id}
                className={[
                  "relative flex flex-col rounded-2xl border p-7 transition-all",
                  isHighlighted
                    ? "border-brand-600 bg-slate-900 text-white shadow-xl ring-1 ring-brand-600"
                    : "border-slate-200 bg-white text-slate-900 shadow-soft hover:border-slate-300",
                  isSelected && !isHighlighted ? "ring-2 ring-brand-500" : "",
                ].join(" ")}
              >
                {tier.badge && (
                  <span className="absolute -top-3.5 right-6 inline-flex items-center gap-1 rounded-full bg-brand-600 px-3 py-1 text-xs font-semibold text-white shadow-sm">
                    <Sparkles className="h-3 w-3" />
                    {tier.badge}
                  </span>
                )}

                <div>
                  <h3 className="text-lg font-bold">{tier.name}</h3>
                  <p
                    className={[
                      "mt-1.5 text-sm leading-relaxed",
                      isHighlighted ? "text-slate-300" : "text-slate-600",
                    ].join(" ")}
                  >
                    {tier.tagline}
                  </p>
                </div>

                <div className="mt-6 flex items-baseline gap-1.5">
                  {price !== null ? (
                    <>
                      <span className="text-4xl font-extrabold tracking-tight">
                        ${price}
                      </span>
                      <span
                        className={[
                          "text-sm font-medium",
                          isHighlighted ? "text-slate-400" : "text-slate-500",
                        ].join(" ")}
                      >
                        / month
                      </span>
                    </>
                  ) : (
                    <span className="text-4xl font-extrabold tracking-tight">
                      {tier.customPriceLabel ?? "Custom"}
                    </span>
                  )}
                </div>

                <p
                  className={[
                    "mt-2 text-xs font-semibold",
                    isHighlighted ? "text-brand-200" : "text-brand-600",
                  ].join(" ")}
                >
                  {tier.limits}
                </p>

                <button
                  type="button"
                  onClick={() => setSelectedTier(tier.id)}
                  className={[
                    "mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-all",
                    isHighlighted
                      ? "bg-brand-600 text-white shadow-sm hover:bg-brand-500"
                      : "bg-slate-900 text-white hover:bg-slate-800",
                  ].join(" ")}
                >
                  {isSelected ? "Plan Selected" : tier.ctaLabel}
                  <ArrowRight className="h-4 w-4" />
                </button>

                <ul className="mt-7 flex-1 space-y-3 border-t border-slate-200/20 pt-6 text-sm">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <Check
                        className={[
                          "mt-0.5 h-4 w-4 shrink-0",
                          isHighlighted ? "text-emerald-400" : "text-brand-600",
                        ].join(" ")}
                      />
                      <span
                        className={
                          isHighlighted ? "text-slate-200" : "text-slate-700"
                        }
                      >
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {selectedTier && (
          <div className="mx-auto mt-8 flex max-w-xl items-center justify-between gap-4 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-xs font-medium text-brand-900">
            <span>
              You selected the{" "}
              <strong className="capitalize">{selectedTier}</strong> plan (
              {billing} billing). Connect your auth or checkout route here to
              complete onboarding.
            </span>
            <button
              type="button"
              onClick={() => setSelectedTier(null)}
              className="shrink-0 font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-900"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

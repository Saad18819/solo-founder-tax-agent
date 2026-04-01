"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Download, ShieldAlert, ShieldCheck, Sparkles } from "lucide-react";
import { jsPDF } from "jspdf";

import { Navbar } from "@/components/Navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { INR, computeSoloFounderTaxSummary } from "@/lib/TaxLogic";
import { loadLoginName, loadProfile } from "@/lib/Session";

function formatINR(amount: number) {
  const value = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

function useAnimatedNumber(target: number, durationMs = 450) {
  const [value, setValue] = useState(0);
  const raf = useRef<number | null>(null);
  const startAt = useRef<number | null>(null);
  const from = useRef(0);
  const to = useRef(0);

  useEffect(() => {
    from.current = value;
    to.current = Number.isFinite(target) ? target : 0;
    startAt.current = null;

    if (raf.current) cancelAnimationFrame(raf.current);

    const tick = (ts: number) => {
      if (startAt.current === null) startAt.current = ts;
      const t = Math.min(1, (ts - startAt.current) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(from.current + (to.current - from.current) * eased);
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };

    raf.current = requestAnimationFrame(tick);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, durationMs]);

  return value;
}

export default function Home() {
  const [revenueText, setRevenueText] = useState("");
  const [profileName, setProfileName] = useState<string | null>(null);
  const [profileProfession, setProfileProfession] = useState<string | null>(null);
  const [digital95, setDigital95] = useState(true);
  const [city, setCity] = useState<string | null>(null);

  useEffect(() => {
    const p = loadProfile();
    if (p) {
      setProfileName(p.name);
      setProfileProfession(p.profession);
      setDigital95(p.digital95);
      setCity(p.city);
      return;
    }
    const loginName = loadLoginName();
    if (loginName) setProfileName(loginName);
  }, []);

  const annualRevenue = useMemo(() => {
    const digits = revenueText.replace(/[^\d]/g, "");
    const n = digits.length ? Number(digits) : 0;
    return Number.isFinite(n) ? n : 0;
  }, [revenueText]);

  const summary = useMemo(
    () => computeSoloFounderTaxSummary(annualRevenue, { digital95 }),
    [annualRevenue, digital95],
  );
  const animatedTax = useAnimatedNumber(summary.incomeTaxNewRegimeFY2026_27.taxAfterMarginalRelief);

  const auditRequired = summary.presumptive44ADA.auditRequired;
  const grossReceipts = summary.presumptive44ADA.grossReceipts;
  const deemedProfit = summary.presumptive44ADA.deemedProfit;
  const taxableAfterStd = summary.presumptive44ADA.taxableIncomeAfterStdDeduction;
  const rebate = summary.incomeTaxNewRegimeFY2026_27.rebate87AApplied;
  const marginalReliefApplied = summary.incomeTaxNewRegimeFY2026_27.marginalReliefApplied;
  const qualifies44ADA = summary.presumptive44ADA.qualifies44ADA;

  const gstMandatory = summary.gst.registrationMandatory;
  const gstBase = Math.max(0, annualRevenue - summary.gst.threshold);

  const revenuePretty = useMemo(() => {
    const digits = revenueText.replace(/[^\d]/g, "");
    if (!digits) return "";
    return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(Number(digits));
  }, [revenueText]);

  function downloadSummary() {
    const doc = new jsPDF({ unit: "pt", format: "a4" });

    const marginX = 48;
    let y = 64;

    const addH1 = (text: string) => {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.text(text, marginX, y);
      y += 18;
    };

    const addMeta = (text: string) => {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(90);
      doc.text(text, marginX, y);
      doc.setTextColor(0);
      y += 18;
    };

    const addSection = (title: string) => {
      y += 8;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text(title, marginX, y);
      y += 14;
      doc.setDrawColor(220);
      doc.line(marginX, y, 547, y);
      y += 16;
    };

    const addLine = (label: string, value: string) => {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      const left = `${label}`;
      doc.text(left, marginX, y);
      doc.setFont("helvetica", "bold");
      doc.text(value, 547, y, { align: "right" });
      y += 16;
    };

    const ensureSpace = (minRemaining = 80) => {
      if (y < 760 - minRemaining) return;
      doc.addPage();
      y = 64;
    };

    const titleName = profileName?.trim() ? profileName.trim() : "Founder";
    const titleProfession = profileProfession?.trim() ? profileProfession.trim() : "Professional";
    addH1(`Tax Strategy Report for ${titleName} | ${titleProfession}`);
    addMeta(`Generated: ${new Date().toLocaleString("en-IN")}`);
    addMeta("Assumptions: 44ADA (50% deemed profit), standard deduction ₹75,000, new regime slabs FY 2026-27.");

    ensureSpace();
    addSection("Inputs");
    addLine("Total annual revenue", formatINR(grossReceipts));
    if (city?.trim()) addLine("City", city.trim());
    addLine("95%+ digital receipts (for 44ADA eligibility)", digital95 ? "Yes" : "No");

    ensureSpace();
    addSection("Presumptive (Section 44ADA)");
    addLine("Deemed profit (50%)", formatINR(deemedProfit));
    addLine("Standard deduction", formatINR(75_000));
    addLine("Taxable income (after standard deduction)", formatINR(taxableAfterStd));
    addLine("44ADA eligible (as configured)", qualifies44ADA ? "Yes" : "No");
    addLine("Audit required (> ₹75L receipts)", auditRequired ? "Yes" : "No");

    ensureSpace();
    addSection("Income Tax (New Regime FY 2026-27)");
    addLine("Tax before 87A rebate", formatINR(summary.incomeTaxNewRegimeFY2026_27.taxBeforeRebate));
    addLine("87A rebate applied (as configured)", rebate ? "Yes (tax NIL)" : "No");
    addLine(
      "Marginal relief applied",
      marginalReliefApplied ? "Yes (capped near ₹12L)" : "No",
    );
    addLine("Estimated income tax due", formatINR(summary.incomeTaxNewRegimeFY2026_27.taxAfterMarginalRelief));

    ensureSpace();
    addSection("GST Tracker");
    addLine("Turnover", formatINR(annualRevenue));
    addLine("Registration mandatory (> ₹20L)", gstMandatory ? "Yes" : "No");
    addLine("Amount above threshold", formatINR(gstBase));
    addLine("GST @ 18% on amount above threshold", formatINR(summary.gst.gstDueOnAmountAboveThreshold));

    ensureSpace(40);
    y += 12;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(110);
    const disclaimer =
      "Disclaimer: This PDF is an estimate for quick planning only. Please validate with your CA and latest notifications/circulars.";
    const wrapped = doc.splitTextToSize(disclaimer, 547 - marginX);
    doc.text(wrapped, marginX, y);

    doc.save("solo-founder-tax-summary.pdf");
  }

  return (
    <div className="min-h-full bg-black text-white">
      <Navbar />
      <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="flex items-start justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/80">
              <Sparkles className="h-3.5 w-3.5 text-[#00FF41]" />
              Zero-anxiety estimator • 44ADA + New Regime FY 2026-27 + GST
            </div>
            <h1 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              Solo-Founder Tax Agent
            </h1>
            <p className="max-w-2xl text-pretty text-sm text-white/60 sm:text-base">
              Type your total annual revenue. We assume 95%+ digital receipts for 44ADA eligibility.
            </p>
          </div>

          <Button
            variant="secondary"
            className="border border-white/10 bg-white/5 text-white hover:bg-white/10"
            onClick={downloadSummary}
          >
            <Download className="mr-2 h-4 w-4" />
            Download Summary
          </Button>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-12 border-white/10 bg-white/3">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-white/70">
                Total Annual Revenue
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="w-full">
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-white/40">
                    ₹
                  </div>
                  <Input
                    inputMode="numeric"
                    placeholder="0"
                    value={revenuePretty}
                    onChange={(e) => setRevenueText(e.target.value)}
                    className="h-16 border-white/10 bg-black/40 pl-7 text-2xl font-semibold tracking-tight text-white placeholder:text-white/20 focus-visible:ring-[#00FF41]/40"
                    aria-label="Total annual revenue in INR"
                  />
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-white/50">
                  <span>44ADA limit: {formatINR(75 * INR.lakh)}</span>
                  <span className="text-white/20">•</span>
                  <span>87A (as applied here): deemed profit ≤ {formatINR(12 * INR.lakh)}</span>
                  <span className="text-white/20">•</span>
                  <span>GST threshold: {formatINR(20 * INR.lakh)}</span>
                </div>
              </div>

              <div className="w-full sm:max-w-sm">
                <div className="rounded-xl border border-white/10 bg-linear-to-b from-white/6 to-white/2 p-4">
                  <div className="flex items-center justify-between text-xs text-white/60">
                    <span>Estimated Tax Due</span>
                    {rebate ? (
                      <Badge className="bg-[#00FF41]/15 text-[#00FF41] hover:bg-[#00FF41]/15">
                        87A → NIL
                      </Badge>
                    ) : marginalReliefApplied ? (
                      <Badge className="bg-white/10 text-white/80 hover:bg-white/10">
                        Marginal Relief Applied
                      </Badge>
                    ) : (
                      <Badge className="bg-white/10 text-white/80 hover:bg-white/10">
                        New Regime
                      </Badge>
                    )}
                  </div>
                  <div className="mt-2 text-3xl font-semibold tracking-tight text-[#00FF41]">
                    {formatINR(animatedTax)}
                  </div>
                  {auditRequired ? (
                    <div className="mt-2 text-xs text-amber-300/90">
                      Receipts exceed {formatINR(75 * INR.lakh)} — formal audit required (44ADA not applicable).
                    </div>
                  ) : !digital95 ? (
                    <div className="mt-2 text-xs text-white/50">
                      44ADA eligibility requires 95%+ digital receipts — you’ve marked “No”.
                    </div>
                  ) : (
                    <div className="mt-2 text-xs text-white/50">
                      Based on 44ADA deemed profit and ₹75,000 standard deduction.
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-4 border-white/10 bg-white/3">
            <CardHeader>
              <CardTitle className="text-base">Taxable Income (44ADA)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-end justify-between">
                <div className="text-sm text-white/60">Deemed profit (50%)</div>
                <div className="text-lg font-semibold">{formatINR(deemedProfit)}</div>
              </div>
              <div className="flex items-end justify-between">
                <div className="text-sm text-white/60">Standard deduction</div>
                <div className="text-sm font-medium text-white/80">- {formatINR(75_000)}</div>
              </div>
              <div className="h-px w-full bg-white/10" />
              <div className="flex items-end justify-between">
                <div className="text-sm text-white/60">Taxable income</div>
                <div className="text-lg font-semibold">{formatINR(taxableAfterStd)}</div>
              </div>
              {auditRequired ? (
                <div className="rounded-lg border border-amber-400/20 bg-amber-400/5 p-3 text-xs text-amber-200/90">
                  44ADA may not apply above {formatINR(75 * INR.lakh)} receipts. This is an estimate only.
                </div>
              ) : (
                <div className="rounded-lg border border-white/10 bg-black/20 p-3 text-xs text-white/55">
                  Assumes 95%+ digital receipts (as required for the ₹75L limit).
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-4 border-white/10 bg-white/3">
            <CardHeader>
              <CardTitle className="text-base">Estimated Income Tax</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-end justify-between">
                <div className="text-sm text-white/60">Tax before rebate</div>
                <div className="text-lg font-semibold">
                  {formatINR(summary.incomeTaxNewRegimeFY2026_27.taxBeforeRebate)}
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="text-sm text-white/60">87A rebate applied</div>
                {rebate ? (
                  <Badge className="bg-[#00FF41]/15 text-[#00FF41] hover:bg-[#00FF41]/15">
                    Yes
                  </Badge>
                ) : (
                  <Badge className="bg-white/10 text-white/80 hover:bg-white/10">No</Badge>
                )}
              </div>
              <div className="h-px w-full bg-white/10" />
              <div className="flex items-end justify-between">
                <div className="text-sm text-white/60">Tax due</div>
                <div className="text-lg font-semibold text-[#00FF41]">
                  {formatINR(summary.incomeTaxNewRegimeFY2026_27.taxAfterMarginalRelief)}
                </div>
              </div>
              {marginalReliefApplied ? (
                <div className="rounded-lg border border-white/10 bg-white/5 p-3 text-xs text-white/60">
                  Info: Marginal Relief Applied — tax capped for taxable income just above ₹12L.
                </div>
              ) : null}
              <div className="text-xs text-white/50">
                Slabs used (FY 2026-27): 0–4L nil, 4–8L 5%, 8–12L 10%, 12–16L 15%, 16–20L
                20%, 20–24L 25%, &gt;24L 30%.
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-4 border-white/10 bg-white/3">
            <CardHeader>
              <CardTitle className="text-base">GST Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-sm text-white/60">Registration</div>
                {gstMandatory ? (
                  <Badge className="bg-amber-400/15 text-amber-200 hover:bg-amber-400/15">
                    <ShieldAlert className="mr-1 h-3.5 w-3.5" />
                    Mandatory
                  </Badge>
                ) : (
                  <Badge className="bg-white/10 text-white/80 hover:bg-white/10">
                    <ShieldCheck className="mr-1 h-3.5 w-3.5 text-[#00FF41]" />
                    Safe
                  </Badge>
                )}
              </div>
              <div className="flex items-end justify-between">
                <div className="text-sm text-white/60">Amount above {formatINR(20 * INR.lakh)}</div>
                <div className="text-sm font-medium text-white/80">{formatINR(gstBase)}</div>
              </div>
              <div className="flex items-end justify-between">
                <div className="text-sm text-white/60">GST @ 18%</div>
                <div className="text-lg font-semibold">
                  {formatINR(summary.gst.gstDueOnAmountAboveThreshold)}
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-black/20 p-3 text-xs text-white/55">
                This is a tracker-style estimate: 18% on turnover above the threshold.
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

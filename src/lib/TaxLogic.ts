export const INR = {
  lakh: 100_000,
  crore: 10_000_000,
} as const;

export type TaxMode44ADAResult = {
  qualifies44ADA: boolean;
  digital95: boolean;
  auditRequired: boolean;
  grossReceipts: number;
  deemedProfit: number;
  standardDeduction: number;
  taxableIncomeAfterStdDeduction: number;
};

export type IncomeTaxResult = {
  taxableIncome: number;
  taxBeforeRebate: number;
  rebate87AApplied: boolean;
  marginalReliefApplied: boolean;
  taxAfterRebate: number;
  taxAfterMarginalRelief: number;
};

export type GstResult = {
  turnover: number;
  registrationMandatory: boolean;
  gstRate: number;
  gstDueOnAmountAboveThreshold: number;
  threshold: number;
};

export type SoloFounderTaxSummary = {
  inputs: {
    annualRevenue: number;
  };
  presumptive44ADA: TaxMode44ADAResult;
  incomeTaxNewRegimeFY2026_27: IncomeTaxResult;
  gst: GstResult;
};

function clampNonNegative(n: number) {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, n);
}

export function computePresumptive44ADA(
  grossReceipts: number,
  opts?: { digital95?: boolean },
): TaxMode44ADAResult {
  const receipts = clampNonNegative(grossReceipts);
  const limit = 75 * INR.lakh;
  const digital95 = opts?.digital95 ?? true;
  const auditRequired = receipts > limit;
  const qualifies44ADA = digital95 && !auditRequired;
  const deemedProfit = receipts * 0.5;
  const standardDeduction = 75_000;
  const taxableIncomeAfterStdDeduction = clampNonNegative(deemedProfit - standardDeduction);

  return {
    qualifies44ADA,
    digital95,
    auditRequired,
    grossReceipts: receipts,
    deemedProfit,
    standardDeduction,
    taxableIncomeAfterStdDeduction,
  };
}

export function computeNewRegimeTaxFY2026_27(taxableIncome: number) {
  const income = clampNonNegative(taxableIncome);

  const slabs: Array<{ upto: number; rate: number }> = [
    { upto: 4 * INR.lakh, rate: 0 },
    { upto: 8 * INR.lakh, rate: 0.05 },
    { upto: 12 * INR.lakh, rate: 0.1 },
    { upto: 16 * INR.lakh, rate: 0.15 },
    { upto: 20 * INR.lakh, rate: 0.2 },
    { upto: 24 * INR.lakh, rate: 0.25 },
    { upto: Number.POSITIVE_INFINITY, rate: 0.3 },
  ];

  let remaining = income;
  let lastUpto = 0;
  let tax = 0;

  for (const slab of slabs) {
    const slabWidth = slab.upto - lastUpto;
    const inSlab = Math.min(remaining, slabWidth);
    if (inSlab > 0) tax += inSlab * slab.rate;
    remaining -= inSlab;
    lastUpto = slab.upto;
    if (remaining <= 0) break;
  }

  return Math.max(0, tax);
}

export function computeIncomeTaxNewRegimeFY2026_27From44ADA(deemedProfit: number): IncomeTaxResult {
  const profit = clampNonNegative(deemedProfit);
  const standardDeduction = 75_000;
  const taxableIncome = clampNonNegative(profit - standardDeduction);

  // Section 87A rebate (per requirement): tax NIL if deemed profit <= 12L (=> gross receipts <= 24L under 44ADA).
  const rebateLimit = 12 * INR.lakh;
  const rebate87AApplied = profit <= rebateLimit;

  const taxBeforeRebate = computeNewRegimeTaxFY2026_27(taxableIncome);
  const taxAfterRebate = rebate87AApplied ? 0 : taxBeforeRebate;

  // Marginal relief (per requirement): if taxable income is just above 12L, cap tax to the excess over 12L.
  const marginalReliefLower = 12 * INR.lakh;
  const marginalReliefUpper = 12.75 * INR.lakh;
  const inMarginalReliefBand = taxableIncome > marginalReliefLower && taxableIncome <= marginalReliefUpper;
  const marginalCap = clampNonNegative(taxableIncome - marginalReliefLower);
  const marginalReliefApplied = !rebate87AApplied && inMarginalReliefBand && taxAfterRebate > marginalCap;
  const taxAfterMarginalRelief =
    !rebate87AApplied && inMarginalReliefBand ? Math.min(taxAfterRebate, marginalCap) : taxAfterRebate;

  return {
    taxableIncome,
    taxBeforeRebate,
    rebate87AApplied,
    marginalReliefApplied,
    taxAfterRebate,
    taxAfterMarginalRelief,
  };
}

export function computeGst(turnover: number): GstResult {
  const t = clampNonNegative(turnover);
  const threshold = 20 * INR.lakh;
  const registrationMandatory = t > threshold;
  const gstRate = 0.18;
  const taxableBase = clampNonNegative(t - threshold);
  const gstDueOnAmountAboveThreshold = taxableBase * gstRate;

  return {
    turnover: t,
    registrationMandatory,
    gstRate,
    gstDueOnAmountAboveThreshold,
    threshold,
  };
}

export function computeSoloFounderTaxSummary(
  annualRevenue: number,
  opts?: { digital95?: boolean },
): SoloFounderTaxSummary {
  const presumptive44ADA = computePresumptive44ADA(annualRevenue, { digital95: opts?.digital95 });
  const incomeTaxNewRegimeFY2026_27 = computeIncomeTaxNewRegimeFY2026_27From44ADA(
    presumptive44ADA.deemedProfit,
  );
  const gst = computeGst(annualRevenue);

  return {
    inputs: {
      annualRevenue: clampNonNegative(annualRevenue),
    },
    presumptive44ADA,
    incomeTaxNewRegimeFY2026_27,
    gst,
  };
}


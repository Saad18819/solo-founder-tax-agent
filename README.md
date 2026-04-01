# Solo-Founder Tax Agent (India)

A zero-anxiety dashboard for Indian freelancers, consultants, and agency owners to estimate **Income Tax (44ADA + New Regime FY 2026–27)** and **GST** in seconds — with a personalized PDF “Tax Strategy Report”.

## What it does

- **44ADA presumptive taxation**
  - Deemed profit = **50%** of gross receipts (when eligible)
  - Flags when receipts exceed **₹75L** (audit warning)
  - Standard deduction: **₹75,000**
- **Income Tax (New Regime FY 2026–27)**
  - Latest slab-based calculation
  - **87A rebate**: tax NIL when deemed profit ≤ **₹12L** (as configured in app)
  - **Marginal Relief**: for taxable income > **₹12L** and ≤ **₹12.75L**
- **GST tracker**
  - Warns if turnover > **₹20L**
  - Estimates **18% GST** on amount above threshold
- **Auth + onboarding (minimal mock)**
  - Cookie-gated login → 3-step onboarding (name, profession, digital mode, city)
- **PDF export**
  - Generates a personalized report header: `Tax Strategy Report for [Name] | [Profession]`

## Tech stack

- Next.js (App Router) + TypeScript
- Tailwind CSS + shadcn/ui
- Lucide icons
- jsPDF (PDF export)

## Run locally

```bash
cd solo-founder-tax-agent
npm install
npm run dev
```

Open `http://localhost:3000`.

## Disclaimer

This is an estimation tool for planning only. Always verify with a qualified CA and the latest government notifications/circulars.

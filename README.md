# PhoneCheck

A base (MVP) SaaS web application for verifying used smartphones before buying: IMEI / Serial Number validation, lock checks (SIM-lock, iCloud / Find My, MDM, Google FRP, GSMA Blacklist), and carrier installment block risk assessment.

> **Project status:** Base version with working local logic and a `MockImeiProvider` adapter layer. It does not yet connect to paid external B2B registries (Apple GSX, GSMA Device Check) or private carrier billing systems.

## Preview

![PhoneCheck UI Preview](./docs/screenshot.jpg)

---

## What works out of the box (no API keys required)

- **IMEI & Serial Number Validator (`src/lib/domain/imeiValidator.ts`):**
  - 15-digit IMEI validation using the **Luhn** algorithm with missing/invalid check digit hints.
  - 8-digit **TAC** extraction and alphanumeric Serial Number detection (8-14 characters).
- **Local TAC Decoder (`src/lib/domain/tacDatabase.ts`):**
  - Identifies popular models (Apple, Samsung, Google Pixel, Xiaomi) and the Reporting Body Identifier (`BABT`, `CTIA`, `TAF`) from the first 8 digits of an IMEI.
- **Carrier & Installment Risk Engine (`src/lib/domain/riskEngine.ts`):**
  - Computes a risk score (`0-100`) and level (`low`, `medium`, `high`, `critical`) with an explanation of how carrier non-payment blocks work.
  - Interactive second-hand buyer checklist.
- **Free Official Polish Carrier Checkers (`src/lib/domain/carrierCheckers.ts`):**
  - One-click IMEI copy and direct links to official free verification forms for **Play**, **Orange**, **T-Mobile**, and **Plus**.
- **Subscription Tiers & Simulator (`src/lib/domain/subscriptionTier.ts`):**
  - **Free + Ads:** daily quota, discrete ad slot, and +1 bonus check unlock via simulated ad view.
  - **Plus:** higher quota, ad-free UI, full lock details (iCloud/FMI, MDM, FRP).
  - **Premium:** **Batch Check** mode (up to 10 IMEIs at once), JSON export, and printable PDF view.
  - Header tier switcher lets you test all limits and features live.

---

## Project Architecture

```text
src/
├── app/
│   ├── api/check/          # POST /api/check (single verification + tier quota)
│   ├── api/check/batch/    # POST /api/check/batch (batch verification for Premium)
│   ├── globals.css         # Tailwind CSS v4 + print styles for PDF export
│   ├── layout.tsx          # Plus Jakarta Sans + JetBrains Mono fonts
│   └── page.tsx            # Main workspace wrapped in MotionConfig (reducedMotion)
├── components/             # IMEI Terminal, Report Dashboard, History, Plans, AdSlot
└── lib/
    ├── domain/             # Pure business logic (Luhn, TAC, RiskEngine, Tiers)
    └── providers/          # ImeiProviderAdapter interface + MockImeiProvider
```

### Connecting a Live API Provider

To switch from Demo mode to a live external data provider (e.g. SickW, IMEI.info, GSMA):
1. Implement `ImeiProviderAdapter` in a new class inside `src/lib/providers/`.
2. Register it in `src/lib/providers/providerRegistry.ts` using environment variables (e.g. `.env.local`).

---

## Roadmap

Planned next steps to evolve PhoneCheck from a base MVP into a full production SaaS:

- **Live IMEI & Carrier Providers:** Integrate paid APIs (e.g. SickW, IMEI.info, GSMA Device Check) behind `ImeiProviderAdapter` for real-time FMI, SIM-lock, MDM, and Blacklist lookups.
- **Expanded TAC Database:** Import a full open-source TAC dataset (e.g. Osmocom TAC DB) for broader device and manufacturer coverage offline.
- **Authentication & Database:** Add user accounts, persistent check history, and server-side quota enforcement (e.g. Supabase / PostgreSQL).
- **Payments & Subscriptions:** Integrate Stripe for Plus and Premium plans, webhook-driven tier upgrades, and invoice generation.
- **Monitoring & Alerts:** Add scheduled IMEI watchlists for Premium users to notify buyers/resellers if a device gets blacklisted after purchase.
- **E2E Testing:** Add Playwright browser tests covering IMEI validation, tier simulator gating, and report export flows.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, TypeScript)
- **Styling & Motion:** Tailwind CSS v4, Framer Motion, Lucide Icons
- **Testing:** Vitest (`src/lib/domain/__tests__/`)

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

### Scripts

```bash
npm test       # Run unit tests (Vitest)
npm run lint   # Run ESLint
npm run build  # Production build (Next.js + TypeScript)
```

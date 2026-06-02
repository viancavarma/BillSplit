# BillSplit

A user-side web app for splitting bills easily among a group. Built out of the genuine frustration of dividing massive bills in college.

The classic "just split it evenly" approach never felt right when half the table ordered appetizers, a bottle of wine, and dessert, and the other half got a single entrée. BillSplit solves this by letting you assign each item to whoever actually ordered it, then automatically distributes tax and tip.

**No login. No accounts. No data leaving your device.**

---

## Hosted here

[https://bill-split-v1-1.vercel.app/](https://bill-split-v1-1.vercel.app/)

---

## Features

- **Receipt scanning** — photograph a receipt and Claude AI extracts every line item, tax, and tip automatically
- **Itemized assignment** — assign each bill item to one or more people; items shared between people are split equally among those assigned
- **Proportional tax distribution** — each person's tax share is proportional to their item subtotal, not a flat split
- **Flexible tip splitting** — choose between proportional tip (weighted by what each person ordered) or equal per-head tip
- **Multi-line tax** — enter taxes separated by `+` (e.g. `3.50 + 1.20`) for bills that break out multiple tax types
- **Item quantities** — set a count per item instead of adding duplicate entries (3× Soda rather than three separate rows)
- **12 currencies** — USD, EUR, GBP, JPY, CAD, AUD, INR, CHF, BRL, MXN, KRW, CNY
- **Copy summary** — one-tap export of the full breakdown as plain text, ready to paste into a group chat

---

## How It Works

BillSplit is a four-step linear flow:

**Step 1 — Items**
Enter each line item from the bill manually, or tap **Scan Receipt** to upload a photo and have Claude fill everything in for you. Add tax (supports multi-value `+` expressions) and tip amount with a choice of split method. A live total updates as you type.

**Step 2 — People**
Add the names of everyone splitting the bill. Each person is auto-assigned a color for visual identification throughout the app.

**Step 3 — Assign**
For each item, select the people who ordered it. Shared items are split equally among all assigned people. A sticky footer shows each person's running item subtotal as you make assignments. Items with no one assigned are flagged with a warning.

**Step 4 — Results**
Each person gets a card showing their assigned items with the amount they owe per item, their items subtotal, their proportional tax share, their tip share, and their total. A grand total row at the bottom confirms the math adds up. Use "Copy Summary" to paste a plain-text breakdown into WhatsApp, iMessage, a group chat, etc.

---

## Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| [React](https://react.dev) | 19 | Component-based UI; all state managed with `useState` |
| [Vite](https://vite.dev) | 8 | Dev server with HMR and optimized production builds |
| [Tailwind CSS](https://tailwindcss.com) | 3 | Utility-first styling; no custom CSS files |
| [Claude Haiku](https://anthropic.com) | claude-haiku-4-5 | Receipt image parsing via Anthropic API |

---

## Receipt Scanning

Tapping **Scan Receipt** on Step 1 opens a modal where you upload a photo of your bill. The image is sent to Claude Haiku, which reads the receipt and returns a structured JSON payload of line items, tax, and tip. Those values are immediately populated into the form. You can review and edit anything before continuing.

**How the API key is handled:**

| Environment | Behavior |
|---|---|
| `npm run dev` (local) | An API key input appears in the scan modal. The key is saved to `localStorage` so you only enter it once. |
| Vercel (production) | The key is stored as the environment variable in the Vercel dashboard. |

---

## Architecture Notes

**Single source of truth** — All application state lives in one `useState` object in `App.jsx` and flows down via props. No external state library (Redux, Zustand, etc.) is needed at this scale. The state shape is flat and serializable, making it easy to reason about and extend.

**Pure calculation logic** — `calculateResults()` is a pure function: given items, assignments, tax, tip, and people, it deterministically returns per-person breakdowns with no side effects. This separation makes the math independently verifiable and easy to unit test.

**Proportional vs. equal tax/tip** — Tax is always distributed proportionally (each person's share = their subtotal ÷ bill subtotal × total tax). This is mathematically correct: someone who ordered more expensive items was responsible for more of the pre-tax bill, so they owe more of the tax. Tip can be toggled: proportional follows the same logic, while equal-per-head suits situations where everyone is tipping on the service they each received.

**Multi-value tax parsing** — `parseTaxString()` splits on `+` and sums each part, allowing entries like `"3.50 + 1.20"`. Some bills (especially in states/countries with multiple tax tiers) print multiple tax lines, and this avoids requiring the user to do that mental math themselves.

**Receipt scanning architecture** — In development, the scan request goes directly from the browser to the Anthropic API. In production, it routes through a Vercel serverless function that holds the API key server-side. The same `scanReceipt()` utility handles both paths transparently.

---

## Version History

**v1.1** — Receipt scanning via Claude AI; Vercel serverless function for secure API key handling

**v1.0** — Core bill splitting: itemized assignment, proportional tax, flexible tip, 12 currencies, copy summary

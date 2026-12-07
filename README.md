# Gordias · Midas Desktop Dashboard

Interactive web trading platform prototype built for the **Midas Desktop Dashboard Case Competition**.

**Live Demo:** [gordias.onurdenizozdemir.com](https://gordias.onurdenizozdemir.com)

---

## Overview

Gordias explores how Midas—currently a mobile-first Turkish brokerage—can expand into a desktop trading workspace tailored to three distinct investor personas, with a built-in interactive case tour (`?tour=1`).

### 1. Pro Investor Workspace (Selim)
Multi-panel, drag-resizable terminal with color-linked modules, `lightweight-charts` indicators, order book depth, symbol comparison, and unified spot, VİOP, and options risk tracking.

![Pro Investor Workspace](mockups/4-1a-selim-calisma-alani.png)

### 2. Broadcast Studio & Privacy Mode (Yağmur)
One-shortcut privacy/broadcast mode (`Ctrl/Cmd+Shift+Y`) that masks sensitive balances and suppresses toast notifications, alongside labeled portfolio spaces and verified share card exports.

![Broadcast Studio](mockups/4-2a-yagmur-yayin-modu.png)

### 3. AI Agent Console (Onur)
MCP-ready agent management console featuring scoped permissions, per-order and daily risk limits, duplicate-order protection (idempotency keys), human-in-the-loop approvals, and a full audit log.

![AI Agent Console](mockups/4-3a-onur-ajan-konsolu.png)

---

## Deep Links

The prototype supports query parameters for jumping directly into specific showcase states:

- `?tour=1` — Open the interactive case study tour
- `?view=studio&broadcast=1` — Broadcast Studio with privacy mode enabled
- `?view=agents` — AI Agent Console
- `?theme=light` — Light theme

---

## Tech Stack

- **React 19** + **TypeScript** + **Vite 8**
- **TradingView `lightweight-charts` v5** for financial charting
- **Lucide React** for iconography
- **Zero backend** — runs entirely client-side with simulated live market data and order execution

---

## Local Development

```bash
npm install
npm run dev
```

Other scripts:

```bash
npm run build     # Type-check and build production bundle to dist/
npm run preview   # Preview the production build locally
npm run lint      # Run Oxlint checks
```

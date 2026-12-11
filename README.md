# Nina: Multi-Agent AI Sales & Support Assistant (Case Study)

An interactive architecture map and live simulation of an autonomous AI sales assistant built and iterated in production from July to October 2026 for a high-ticket furniture e-commerce brand. It was retired in October 2026 when the company changed its CRM setup. It runs on **n8n**, the **OpenAI API (GPT-5 nano/mini)** and **GoHighLevel** (CRM & WhatsApp channel), with Shopify as the store.

🌐 **Live demo:** https://portfolio-nina-lyart.vercel.app (also deployable on Vercel via `vercel.json`).

---

## ⚡ Key Facts

| Metric / Item | Value |
|---|---|
| **Sales uplift** | **+20%**, reported by the author; not independently audited |
| **Response time** | **-70%**, reported by the author; not independently audited |
| **Main Workflow Nodes** | **76 nodes** on n8n |
| **AI Agents** | **10 specialized agents** (L0 Router, SDR, 5 Product Specialists, Upsell, Checkout, Support) |
| **Tools** | **24 tool connections** on the agents, backed by **18 sub-workflows** (Shopify GraphQL, MCP endpoint, Drive CDN, Postcodes, Carrier APIs) |
| **Models** | `gpt-5-nano` (Router classifier), `gpt-5-mini` (Specialist agents) |

---

## 🚀 What You Can Explore in the Web App

1. **📊 Overview & Business Impact:** High-level executive summary, architectural decisions (ADRs), tech stack, and core KPIs.
2. **💬 Live Customer Simulator:** Interactive WhatsApp phone mockup showcasing 4 scripted, illustrative customer journeys (made-up conversations and prices, not production logs) (Cold Lead & Shipping, Real Photos via CDN, Assisted Checkout Draft Orders, and Unified Tracking), with real-time state machine (`estado_ia`) and node activation traces.
3. **🗺️ Architecture Map (42 Interactive Cards):** Visual end-to-end flow from left to right (Inbound -> State & Guards -> Routing -> Agents -> Tools -> Output & Loop). Clicking any card reveals prompts, code, models, and design trade-offs.
4. **🔍 Full n8n Canvas:** The authentic 76-node production graph with original coordinates.
5. **🚀 Guided Tour (2 Minutes):** Animated walkthrough highlighting the 6 fundamental engineering steps of the architecture.
6. **🌐 Bilingual Support:** Instant toggle between **English (EN)** and **Portuguese (PT)** across all UI elements, tour steps, and cards.

---

## 🛠️ Running Locally

Double-click `site/index.html` or serve with any static server:

```bash
cd site && python3 -m http.server 8000
```
Open `http://localhost:8000`. You can deep-link to any view, card, or tool (e.g. `#view=simulator` or `#card=l4`).

---

## ☁️ Deploying to Vercel (Recommended)

This repository includes a pre-configured `vercel.json` and root fallback redirect:

1. Push this repository to your GitHub account (`git push origin main`).
2. Go to [Vercel](https://vercel.com/new) and click **Import Repository**.
3. Keep default settings and click **Deploy**.
4. Your portfolio is immediately live with HTTPS (e.g., `https://portfolio-nina-lyart.vercel.app`), ready to share with recruiters and engineering leaders.

---

## 📂 Repository Layout

```
├── vercel.json          # Zero-config deployment for Vercel
├── index.html           # Universal root redirect to /site/
├── site/                # Interactive portfolio web application
│   ├── index.html       # Single Page Application
│   ├── style.css        # Responsive dark/light styles & WhatsApp mockup
│   ├── app.js           # Navigation, simulator, tour, and i18n logic
│   └── data.js          # Pre-compiled workflow graph and metadata
├── workflows/           # Anonymized n8n JSON exports (main + 18 tools)
├── docs/                # Card texts (map.json) and call walkthrough guide
└── tools/build_data.py  # Script to regenerate site/data.js from workflows
```

---

## 🔒 Confidentiality & Anonymization

This repository contains real production logic from a company the author no longer works for. All identifying data has been thoroughly anonymized: company names, product links, CRM credentials, platform IDs, phone numbers, e-mails, and tax IDs. Prompts are in Portuguese because the real customers are Brazilian.

---

## ⚠️ Honest Limits

- It is an automation on n8n and the OpenAI API. It is **not** a production RAG system, and there are no formal automated evals. Quality came from reviewing real conversations and running end-to-end journey simulations.
- The business figures (+20% sales, -70% response time) are reported by the author and were not independently audited.
- The simulator conversations, prices and node traces are scripted for this demo. They follow the workflow design but are not captured from production.
- Voice: incoming audio is transcribed (speech to text). There is no voice reply.
- The bed specialist (L2.5) is in the export but is not routed in this version.
- Of the 18 tools, one calls the store's MCP endpoint; the others call REST or GraphQL APIs directly.

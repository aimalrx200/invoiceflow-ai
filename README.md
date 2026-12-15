# InvoiceFlow.ai

Automated AI invoice extraction web application built with Next.js, React, TypeScript, and Tailwind CSS.

**Live Demo:** https://invoiceflow-ai-phi.vercel.app/  
**Repository:** https://github.com/aimalrx200/invoiceflow-ai

## Features

- **Interactive Invoice Upload Zone:** Drag-and-drop or browse to upload PDF, PNG, JPEG, or WebP files (up to 10 MB) with progress states and file preview.
- **Structured & JSON Output:** View extracted vendor details, line items, taxes, and totals in a structured table or raw JSON view with one-click copy.
- **Workflow & Pricing Sections:** Overview of the extraction pipeline and pricing tiers.
- **Client-Side Demo Mode:** Currently uses deterministic mock extraction (`src/data/mockInvoices.ts`) so the full UI can be previewed in the browser without requiring API keys or a database.

## Tech Stack

- [Next.js 15](https://nextjs.org/) (App Router)
- [React 19](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Lucide React](https://lucide.dev/)

## Getting Started

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the development server with Turbopack |
| `npm run build` | Build the production bundle |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint via `next lint` |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |

## Project Structure

```text
src/
├── app/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── Footer.tsx
│   ├── HeroSection.tsx
│   ├── InvoiceUploadZone.tsx
│   ├── Navbar.tsx
│   ├── PricingSection.tsx
│   └── WorkflowSection.tsx
├── data/
│   ├── mockInvoices.ts
│   └── pricingTiers.ts
└── types/
    └── invoice.ts
```

## Deployment

This project is deployed on [Vercel](https://vercel.com/) and connected to GitHub. Pushing to the `main` branch automatically triggers a new production deployment.

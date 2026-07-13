# Revise Onboarding Portal UI

A Next.js (App Router) port of the Revise Onboarding Portal UI, originally generated with Figma Make (Vite + React).

## Getting Started

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view it.

## Tech stack

- [Next.js 15](https://nextjs.org/) (App Router)
- React 18 + TypeScript
- Tailwind CSS v4
- [Radix UI](https://www.radix-ui.com/) primitives + shadcn/ui-style components (`components/ui`)
- [Motion](https://motion.dev/) for animation
- [lucide-react](https://lucide.dev/) icons

## Project structure

```
app/
  layout.tsx            # Root layout, metadata, global styles
  page.tsx               # Home route, renders the onboarding portal
  onboarding-portal.tsx  # Main client component (all app logic/UI)
  globals.css             # Tailwind v4 + design tokens/theme
components/
  ui/                     # shadcn/ui-style primitives (button, card, dialog, etc.)
  figma/                  # ImageWithFallback helper
```

## Deploying

This is a standard Next.js app and can be deployed to [Vercel](https://vercel.com/new) or any Node.js host:

```bash
npm run build
npm run start
```

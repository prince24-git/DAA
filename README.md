# Northstar AI Commerce

A React/Vite e-commerce storefront with a browser-based voice shopping assistant, local product catalogue, and Supabase client configuration.

## Requirements

- Node.js 20 or newer
- pnpm 11.25.0 (or Corepack)

## Setup

```bash
corepack pnpm install
cp .env.example .env.local
```

Edit `.env.local` with your Supabase project URL and publishable key:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_YOUR_KEY
```

Do not use a Supabase secret or service-role key in frontend variables.

## Development

```bash
corepack pnpm dev
```

Vite serves the app at http://localhost:3000.

## Production build

```bash
corepack pnpm build
corepack pnpm preview
```

## Product images

Product images are stored locally in `public/products/` and are included in the Vite build.

## Shopping Mission Planner

The home page includes an outcome-first planner. A shopper describes what they are trying to accomplish, sets a maximum budget, and chooses whether to optimise for balanced fit, higher ratings, or lower spend. Northstar then builds a small product kit from the available catalogue, explains each match, shows the planned spend, and can add the full kit to the bag.

The current planner is a transparent, deterministic matching engine. It uses a small set of use-case playbooks plus product names, categories, descriptions, ratings, and stock values. It does not call an LLM, fetch live prices, or claim to understand products outside the local catalogue.

Run the planner tests with `npm test` (or `corepack pnpm test`).

## Voice shopping assistant

The voice assistant uses browser speech recognition and speech synthesis where supported. Recognition availability depends on browser and network support. Use the typed assistant input where speech recognition is unavailable.

## Current scope

This archive contains the frontend application and its local assets. Product catalogue and shopping demo state use the current frontend data/service implementation. Verify actual persistence and authentication behavior in Supabase before treating checkout, orders, or user data as production-ready.

## Security

- Never commit `.env.local`, `.env`, database URLs, or secret keys.
- Use Supabase publishable keys in the browser only with appropriate Row Level Security policies.
- Keep database credentials and service-role keys in server-side secrets.

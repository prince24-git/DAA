# Northstar AI Commerce

Northstar AI Commerce is a React and Vite e-commerce storefront demo with a curated product catalogue, local product photography, shopping interactions, a browser-based voice shopping assistant, and a recommendation research interface.

> **Project status:** This repository currently contains the frontend application. Several shopping features use demo data and browser `localStorage`. Supabase is used for authentication when configured; the product catalogue, cart, wishlist, orders, and research sample data are not yet fully backed by Supabase PostgreSQL.

## Features

- Responsive storefront with homepage, shop, category, and product-detail views.
- Product search, category filtering, price/rating/availability filters, and sorting.
- Local product photographs stored in `public/products/`.
- Shopping cart and wishlist interactions.
- Demo checkout and order confirmation flow.
- Account registration and sign-in using Supabase Auth when configured.
- Browser-based voice shopping assistant with speech recognition, speech synthesis, and typed input fallback where supported.
- Recommendation and Research Lab interfaces using the current local demo data.
- Admin interface for demo catalogue management.

## Technology stack

- React 18
- Vite 6
- JavaScript (ES modules)
- Supabase JavaScript client (`@supabase/supabase-js`)
- Browser Web Speech APIs for voice features where supported
- pnpm

## Requirements

- Node.js 20 or later recommended
- Corepack (included with current Node.js distributions)
- pnpm 11.25.0, as declared in `package.json`

Check your versions:

```bash
node --version
corepack --version
```

## Getting started

Clone the repository:

```bash
git clone https://github.com/prince24-git/DAA.git
cd DAA
```

Install dependencies:

```bash
corepack pnpm install
```

### Configure Supabase Auth (optional for local storefront work)

Create a `.env.local` file in the project root, beside `package.json`:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

Replace both placeholders with values from the same Supabase project:

- `VITE_SUPABASE_URL`: Supabase Project URL.
- `VITE_SUPABASE_ANON_KEY`: Supabase publishable key (`sb_publishable_...`). The application currently reads this value from the `VITE_SUPABASE_ANON_KEY` variable name.

The storefront can be explored without Supabase credentials, but registration and login require a configured Supabase project. Configure authentication providers and redirect URLs in the Supabase Dashboard.

**Never put a database connection string, database password, Supabase secret key, or service-role key in a `VITE_` variable.** Vite exposes `VITE_` values to browser code. Keep `.env.local` out of Git; the repository's `.gitignore` excludes `.env*` files except `.env.example`.

## Run locally

Start the development server:

```bash
corepack pnpm dev
```

Open:

```text
http://localhost:3000
```

Stop the server with `Ctrl+C`.

## Production build

Create an optimized production build:

```bash
corepack pnpm build
```

The build output is written to `dist/`.

Preview the production build locally:

```bash
corepack pnpm preview
```

Open `http://localhost:3000` while the preview server is running.

## Voice shopping assistant

The voice assistant is available from the storefront's **Voice shop** control.

1. Open the website in a supported browser.
2. Select **Voice shop**.
3. Allow microphone access when prompted.
4. Select the microphone / **Push to talk** control and speak a command.
5. Use the text input if speech recognition is unavailable.

Example commands include:

- “Find Orbit Desk Lamp.”
- “Show workspace products.”
- “Show products under 1500 rupees.”
- “Sort by price low to high.”
- “Add Orbit Desk Lamp to my cart.”
- “What’s in my cart?”
- “Show my wishlist.”

Voice recognition depends on browser support, microphone permissions, and network access to the browser's speech-recognition service. Speech recognition may not work in every browser or on every network. Speech synthesis support is separate and may still work when recognition is unavailable.

## Application routes

| Route | Page |
|---|---|
| `/` | Homepage |
| `/shop` | Product catalogue |
| `/category/:slug` | Category results |
| `/product/:id` | Product details |
| `/wishlist` | Wishlist |
| `/checkout` | Demo checkout |
| `/order-confirmation/:id` | Order confirmation |
| `/research` | Recommendation Research Lab |
| `/account` | Account dashboard |
| `/orders` | Demo order history |
| `/login` | Sign in |
| `/register` | Create account |
| `/admin` | Admin dashboard |

## Current data and integration scope

The current frontend service layer is in `src/api.js`, and the product catalogue is defined in `src/data.js`.

| Area | Current implementation |
|---|---|
| Product catalogue | Local seed data, with browser `localStorage` demo catalogue changes |
| Product images | Local WebP files in `public/products/` |
| Recommendations | Local demo recommendation logic |
| Research Lab | Sample research data; offline MovieLens benchmark has not been run for this frontend demo |
| Authentication | Supabase Auth when environment variables are configured |
| Cart | Browser `localStorage` |
| Wishlist | Browser `localStorage` |
| Orders / checkout | Demo-only flow stored in browser `localStorage`; no payment processing |
| Admin product changes | Demo catalogue stored in browser `localStorage` |

Do not treat the demo checkout as a real order or payment system. Do not present sample Research Lab values as measured MovieLens evaluation results.

## Project structure

```text
.
├── public/
│   ├── products/             # Local product images
│   └── manus-routes.json     # Route metadata
├── src/
│   ├── voice/                # Voice assistant, speech hooks, intent parsing
│   ├── App.jsx               # Main application and page components
│   ├── api.js                # Frontend service and demo persistence layer
│   ├── data.js               # Seed products and sample research data
│   ├── main.jsx              # React entry point
│   ├── styles.css            # Application styles
│   └── supabase.js           # Supabase browser client setup
├── index.html
├── package.json
├── pnpm-lock.yaml
└── vite.config.js
```

## Security notes

- Do not commit `.env.local`, `.env`, database URLs, database passwords, Supabase secret keys, or service-role keys.
- Only use a Supabase publishable key in frontend code.
- Protect any future Supabase tables with appropriate Row Level Security policies.
- Do not trust client-side role metadata alone to authorize administrative database operations.
- Add server-side authorization and validation before using this demo for real orders or payments.

## Troubleshooting

### Supabase authentication says it is not configured

Check that `.env.local` is in the project root and contains both `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Restart Vite after changing environment variables.

### Microphone is unavailable

Allow microphone access in the browser's site permissions. Try a current version of Chrome and a network that permits the browser's speech-recognition service. Use the typed assistant input when speech recognition is not available.

### Port 3000 is already in use

Stop the other process using port 3000, then run `corepack pnpm dev` again. The Vite script uses `--strictPort`, so it will not silently choose another port.

### Product images are missing

Confirm that `public/products/` exists and contains the `.webp` files. The catalogue references images using paths such as `/products/orbit-desk-lamp.webp`.

## License

No license has been specified in this repository. Add a `LICENSE` file before permitting reuse or redistribution.

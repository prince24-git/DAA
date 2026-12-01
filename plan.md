# Northstar AI Commerce — implementation plan

## Scope and approach

Build a polished React/Vite storefront that is fully interactive with realistic local mock data. The frontend will not connect to Supabase, PostgreSQL, D1, Hyperdrive, payments, or the existing Cloudflare Worker in this phase. A small service abstraction in `src/api.js` will expose catalogue, recommendation, auth, cart, order, and research operations backed by `localStorage`, so the implementation can later swap in real API calls without changing UI components.

The information architecture uses explicit browser routes: home/shop, category results, product detail, wishlist, checkout, order confirmation, Research Lab, account, order history, login/register, and admin. Navigation uses the History API with a synchronized route manifest in `public/manus-routes.json`. All controls have demo behavior, validation, loading/success/empty states, and toast feedback.

## Design

### Alternative styles considered

- **Editorial greenroom** — 0.04 probability: premium editorial commerce with moss green, warm paper, and sharp product storytelling.
- **Soft industrial** — 0.03 probability: restrained graphite UI, utility labels, and modular inventory panels.
- **Playful signal** — 0.02 probability: brighter citrus accents, friendly rounded cards, and bolder assistant moments.

### Chosen movement: Editorial greenroom

Northstar should feel like a thoughtful independent shop with an intelligent layer beneath it: calm, tactile, and more considered than a discount marketplace.

- **Core principles:** useful before flashy; quiet confidence; explain the recommendation; make every state feel complete.
- **Color philosophy:** deep moss and ink ground the experience; warm paper keeps the catalogue approachable; a sharp chartreuse accent marks moments of discovery and action.
- **Layout paradigm:** an asymmetrical split hero, generous editorial section breaks, and dense-but-readable catalogue rows instead of a generic centered dashboard grid.
- **Signature elements:** orbit/radar motifs for intelligence, lime discovery tags, and small uppercase utility labels that make the UI feel curated.
- **Interaction philosophy:** interactions should reveal intent. Wishlist, assistant, recommendation reasons, filters, and checkout all explain what happened instead of silently changing state.
- **Animation:** use small 160–220ms lifts, fades, and drawer transitions; never animate layout-heavy surfaces or block the user from acting.
- **Typography system:** Manrope for display/headlines and DM Sans for controls, metadata, and body copy. Headings are tight and editorial; labels are compact, uppercase, and tracked.
- **Brand essence:** a calm AI-assisted storefront for people who want better choices, not more noise. Personality: thoughtful, precise, quietly optimistic.
- **Brand voice:** headlines are concise and human; CTAs are specific; microcopy states the truth. Example lines: “Find your next favourite thing.” and “Why this pick: similar taste, lighter footprint.”
- **Wordmark & logo:** lower-case wordmark paired with a four-point north-star mark inside a rounded square; the star reappears as the assistant entry point and recommendation signal.
- **Signature brand color:** Northstar Moss `#1E654A`, paired with Discovery Lime `#C9EF75`.

## Project structure

- `src/main.jsx` mounts the React app.
- `src/App.jsx` owns route state, global demo state, and page composition; reusable visual primitives live in the same module for this compact project.
- `src/api.js` is the temporary frontend service layer and local persistence boundary.
- `src/data.js` contains the realistic catalogue, categories, research sample data, and demo account fixtures; no UI component owns mock records.
- `src/styles.css` contains the responsive design system, layout, states, drawers, dialogs, and mobile breakpoints.
- `public/manus-routes.json` declares all navigable page routes for Preview tooling.
- `app.config.ts` holds project logo metadata without changing platform branding behavior.

## Delivery workflow

Use the managed Webdev runtime on port 3000, run the production Vite build, verify the route manifest and key HTTP paths, inspect diagnostics, and capture Preview screenshots for desktop and mobile. Save the completed frontend as a checkpoint without enabling publication or modifying the existing Worker/backend.

# Northstar AI Commerce — delivery outcomes

## 1. Frontend foundation and responsive design

- Keep React and Vite.
- Use reusable React components and a clear project structure.
- Maintain a consistent design system for typography, spacing, colors, cards, buttons, and responsive layouts.
- Ensure the application is responsive across desktop, tablet, and mobile layouts.
- Add loading, empty, error, and success states.
- Avoid broken images and dead buttons.
- Add appropriate form validation.
- Ensure there are no browser console errors.
- Optimize frontend build size and loading performance.
- Keep the existing backend source untouched during this phase.

## 2. Storefront and catalogue experience

- Provide a premium homepage with a strong hero section.
- Provide navigation with a responsive mobile menu.
- Provide product categories and category result pages.
- Provide product cards with images/visuals, pricing, discounts, ratings, and availability.
- Provide product detail pages.
- Provide search with suggestions.
- Provide filters for category, price, rating, and availability.
- Provide sorting by popularity, price, rating, and relevance.
- Provide a shopping cart with quantity controls.
- Provide a wishlist.

## 3. AI-powered shopping experience

- Provide personalized product recommendations.
- Provide similar product suggestions.
- Provide frequently bought together suggestions.
- Provide trending products.
- Provide recently viewed products.
- Provide recommendation explanations.
- Provide an AI shopping assistant interface with functional local mock responses.
- Clearly identify that the assistant and recommendations are demo/local behavior; do not pretend a real AI model or external API is connected.
- Keep the recommendation interface compatible with a future backend API contract.

## 4. Temporary data and account flows

- Create a realistic local product catalogue with categories, prices, descriptions, ratings, images/visual treatments, stock, and discounts.
- Use a clean frontend service abstraction so the mock implementation can later be replaced with real backend API calls without rewriting the frontend.
- Support cart and wishlist interactions.
- Persist demo cart, wishlist, recently viewed items, user session, and demo orders locally where appropriate.
- Simulate login and registration for demonstration.
- Simulate checkout and order confirmation.
- Clearly identify demo-only authentication, checkout, and order persistence.
- Do not hardcode database credentials or introduce a database.

## 5. Account, admin, and research screens

- Provide an account dashboard.
- Provide order history.
- Provide login and registration pages.
- Provide an admin dashboard for demo product management.
- Preserve the Research Lab interface and existing recommendation-related concepts.
- Improve their presentation and usability.
- Do not invent benchmark results, recommendation accuracy, RMSE, MAE, or Precision@K values.
- Use clearly labelled sample data wherever real backend results are unavailable.

## 6. Route and verification coverage

- Ensure clean routing and navigation for all completed screens.
- Test the frontend production build.
- Test every route.
- Test search, filtering, and sorting.
- Test product detail navigation.
- Test cart and wishlist interactions.
- Test demo authentication.
- Test the checkout demonstration.
- Test the AI assistant demonstration.
- Test responsive layouts on desktop, tablet, and mobile.
- Fix errors found during testing.

## 7. Explicitly deferred

- Do not connect Supabase.
- Do not configure Hyperdrive.
- Do not create or modify database schemas.
- Do not execute database migrations.
- Do not modify or delete the existing D1 database.
- Do not replace the existing Cloudflare Worker.
- Do not change production Worker bindings or secrets.
- Do not introduce Railway or Render.
- Do not implement real payment processing.
- Do not remove existing project functionality.
- Do not deploy new Worker code to production during this phase.

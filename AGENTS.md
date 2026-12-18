# AGENTS.md — `checkout-store`

Standalone sample storefront (items → cart sidebar → checkout) built from North's Embedded Checkout **Form Integration Guide**. It runs **outside the monorepo** (own `.git`, deployed on Vercel), so it follows none of the monorepo's pnpm/Nx/catalog rules.

## Stack and commands

- Next.js 15 (App Router) + React 19 + TypeScript strict, plain CSS in [`app/globals.css`](app/globals.css). **npm** with real version numbers (no `catalog:`); commit `package-lock.json`.
- `npm run dev` → http://localhost:4500 · `npm run build` · `npm start`. No tests, no linter (Next's build lint is off in [`next.config.js`](next.config.js)).
- Excluded from the parent repo's pnpm workspace (`!apps/checkout-store` in its `pnpm-workspace.yaml`); don't add `catalog:` references back.

## Flow

1. [`app/page.tsx`](app/page.tsx) lists [`PRODUCTS`](lib/products.ts); "Add to cart" calls `add()` and opens the sidebar.
2. Cart state is in-memory React context ([`lib/cart.tsx`](lib/cart.tsx)); it resets on a full page refresh. [`app/cart-sidebar.tsx`](app/cart-sidebar.tsx) renders the header button and the slide-in cart.
3. [`app/checkout/page.tsx`](app/checkout/page.tsx) loads `checkout.js` (`next/script`), POSTs `{items:[{id,quantity}]}` to the session route, then `checkout.mount(token, 'checkout-container')`. `onPaymentComplete` only navigates to `/confirmation?token=…`.
4. [`app/api/create-checkout-session/route.ts`](app/api/create-checkout-session/route.ts) rebuilds `products` **from the server-side catalog** (never trusts browser prices) and calls `POST {CHECKOUT_API_URL}/api/sessions` with the private key.
5. [`app/confirmation/page.tsx`](app/confirmation/page.tsx) confirms the outcome server-side via `GET /api/sessions/status` (headers `SessionToken`, `checkoutId`, `User-Agent: Embedded Checkout`). The browser event is never the source of truth.

## Gotchas

- **`amount` is required.** The guide calls it optional when `products` is sent, but the checkout API's schema rejects the request without it (400 `must have required property 'amount'`). The route sends the product total; the API checks it equals the sum of product prices (+ tax/fees).
- **Container needs a fixed height.** `#checkout-container` is `height: 800px`; the iframe is `height: 100%`, which collapses against a `min-height`-only parent.
- The private key and session token stay server-side. Never add `NEXT_PUBLIC_` to `CHECKOUT_PRIVATE_KEY`, `CHECKOUT_ID` or `PROFILE_ID`.
- The checkout form may render only on domains allowed in the Checkout Designer; add the Vercel domain there.

## Env (copy `.env.example` → `.env.local`; set the same in Vercel)

`CHECKOUT_PRIVATE_KEY`, `CHECKOUT_ID`, `PROFILE_ID` (required, server-only). Optional: `CHECKOUT_API_URL` (default `https://checkout.north.com`), `NEXT_PUBLIC_CHECKOUT_JS_URL` (default `https://checkout.north.com/checkout.js`). For a local checkout stack use `:3800` (API) and `:3500` (checkout.js).

## Conventions

Single quotes, semicolons, trailing commas, width 100. Keep it small: no UI libraries, no state library, no persistence unless asked.

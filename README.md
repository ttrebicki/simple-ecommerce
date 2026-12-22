# Simple e-commerce

An online shop built with the Next.js App Router. Stripe is both the product catalog and the payment provider, and Firebase handles user accounts.

**Live demo:** https://simple-ecommerce-rho-nine.vercel.app

## Features

- **Catalog and search.** Products and prices come straight from Stripe, so the shop has no database of its own. Search uses the Stripe search API and returns results in pages of 12.
- **Cart.** The cart lives in a Zustand store persisted to `localStorage`, so it survives a page reload.
- **Checkout.** A Stripe Checkout Session in custom UI mode renders the Stripe Payment Element inside the shop's own layout, instead of redirecting to a Stripe-hosted page. You can buy a single product or the whole cart. The return page reads the session back from Stripe to show the result.
- **Accounts.** Sign-up and sign-in with email and password through Firebase Authentication. The server verifies the Firebase ID token with Firebase Admin and stores it in an `httpOnly` cookie, so server components know who is signed in.
- **Light and dark theme.** Follows the system setting until the visitor picks one with the toggle in the header.
- **Forms.** Validated with React Hook Form and Zod.

## Stack

Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Stripe (`stripe`, `@stripe/react-stripe-js`), Firebase Authentication and Firebase Admin, Zustand, SWR, React Hook Form, Zod.

## How it is built

The browser never talks to Stripe with a secret key. Every Stripe call that needs one goes through a Next.js route handler:

| Route | What it does |
| --- | --- |
| `GET /api/stripe/product-list` | Lists active products with their prices |
| `GET /api/stripe/products-search` | Searches products by name |
| `GET /api/stripe/product` | Returns one product |
| `GET /api/stripe/price` | Returns one price |
| `POST /api/stripe/session-key` | Creates a Checkout Session from the cart and returns its client secret |
| `POST /api/firebase/session` | Verifies a Firebase ID token and sets the session cookie; `DELETE` signs out |

## Run locally

You need Node.js 20 or newer, a Stripe account in test mode with a few products, and a Firebase project with email/password sign-in enabled.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` with these variables:

   ```bash
   NEXT_PUBLIC_APP_URL=http://localhost:3000

   STRIPE_SECRET_KEY=
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=

   NEXT_PUBLIC_FIREBASE_API_KEY=
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
   NEXT_PUBLIC_FIREBASE_APP_ID=
   NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=

   # Firebase Admin service account
   FIREBASE_CLIENT_EMAIL=
   FIREBASE_PRIVATE_KEY=
   ```

3. Start the dev server and open http://localhost:3000:

   ```bash
   npm run dev
   ```

## License

Copyright © 2025 Tomasz Trębicki. All rights reserved. See [LICENSE](LICENSE).

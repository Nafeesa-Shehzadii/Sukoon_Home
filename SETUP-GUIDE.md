# Sukoon Home — Headless Storefront Setup Guide

A simple guide explaining how we built and connected the Sukoon Home headless storefront using Shopify Hydrogen.

---

## What Is This?

Instead of using Shopify's default theme (Liquid), we built a **custom frontend** using **Hydrogen** — Shopify's React-based framework for headless commerce. Think of it like this:

- **Shopify Admin** = our backend (products, orders, customers, inventory)
- **Hydrogen** = our custom frontend (what customers see and interact with)
- **Storefront API** = the bridge that connects them (GraphQL)

```
┌─────────────────┐         ┌──────────────────┐         ┌─────────────────┐
│  Shopify Admin   │◄───────►│  Storefront API   │◄───────►│  Hydrogen App   │
│  (Backend)       │  GraphQL│  (Bridge)         │  GraphQL│  (Frontend)     │
│                  │         │                    │         │                  │
│  - Products      │         │  - Product queries │         │  - React pages   │
│  - Orders        │         │  - Cart mutations  │         │  - Custom design │
│  - Customers     │         │  - Customer data   │         │  - Fast & modern │
│  - Inventory     │         │  - Search          │         │  - Hosted on     │
│  - Discounts     │         │  - Collections     │         │    Oxygen (CDN)  │
└─────────────────┘         └──────────────────┘         └─────────────────┘
```

---

## Step 1: Create the Shopify Store

1. Created a Shopify store: **sukoon-home-hzd7sgw7.myshopify.com**
2. Added products, collections, images, and pricing in Shopify Admin
3. This is our "backend" — all product data lives here

---

## Step 2: Install the Hydrogen Sales Channel

1. In Shopify Admin → **Apps** → Search for **Hydrogen**
2. Installed the **Hydrogen sales channel**
3. This gives us:
   - A **Storefront API token** (to read product data)
   - **Oxygen hosting** (to deploy our custom frontend)
   - **Customer Account API** access (for login/signup)

---

## Step 3: Create the Hydrogen Project

Ran this command to scaffold a new Hydrogen project:

```bash
npm create @shopify/hydrogen@latest
```

This created the project with:
- React + React Router (for pages and navigation)
- Vite (for fast development builds)
- TypeScript (for type safety)
- Pre-built routes for products, collections, cart, accounts, etc.

---

## Step 4: Connect to Our Shopify Store

### Link the project to our store:

```bash
npx shopify hydrogen link
```

This connected our local code to the "Sukoon Home Headless" storefront in Shopify Admin.

### Pull environment variables:

```bash
npx shopify hydrogen env pull
```

This created a `.env` file with all the API keys needed:

| Variable | What It Does |
|---|---|
| `PUBLIC_STORE_DOMAIN` | Our Shopify store URL |
| `PUBLIC_STOREFRONT_API_TOKEN` | Public API key to read products, collections, etc. |
| `PRIVATE_STOREFRONT_API_TOKEN` | Private API key for server-side queries |
| `PUBLIC_CUSTOMER_ACCOUNT_API_CLIENT_ID` | OAuth client ID for customer login |
| `PUBLIC_CUSTOMER_ACCOUNT_API_URL` | Customer Account API endpoint |
| `SESSION_SECRET` | Secret for encrypting session cookies |
| `SHOP_ID` | Unique store identifier |

---

## Step 5: How the Backend Connection Works

### Product Data (Storefront API)

When a customer visits a product page, this is what happens:

```
Customer visits /products/luxury-linen-sheet-set
        ↓
Hydrogen server runs a GraphQL query:
        ↓
    query Product($handle: "luxury-linen-sheet-set") {
      product(handle: $handle) {
        title
        description
        price
        images
        variants
      }
    }
        ↓
Shopify Storefront API returns the product data
        ↓
Hydrogen renders a React page with the data
        ↓
Customer sees the styled product page
```

### Cart (Storefront API Mutations)

When a customer adds to cart, updates quantity, or applies a discount:

```
Customer clicks "Add to Cart"
        ↓
Hydrogen sends a mutation to Storefront API:
    cartLinesAdd(cartId, lines: [{variantId, quantity}])
        ↓
Shopify creates/updates the cart server-side
        ↓
Hydrogen updates the UI instantly (optimistic UI)
        ↓
Customer clicks "Checkout" → redirected to Shopify Checkout
```

### Customer Accounts (Customer Account API)

Customer login uses OAuth (same as "Sign in with Google" concept):

```
Customer clicks "Sign In"
        ↓
Redirected to Shopify's login page (shopify.com/authentication/...)
        ↓
Customer enters email + password
        ↓
Shopify redirects back to our app at /account/authorize
        ↓
Our app exchanges the code for an access token
        ↓
Customer is now logged in — can see orders, addresses, profile
```

### Checkout

We don't build checkout ourselves — Shopify handles it:

```
Customer clicks "Checkout" on cart page
        ↓
Redirected to Shopify's hosted checkout (checkout.shopify.com)
        ↓
Customer enters shipping, payment, completes order
        ↓
Order appears in Shopify Admin
```

---

## Step 6: What We Customized (Frontend Design)

Started from the default Hydrogen skeleton template and redesigned everything:

### Design System
- **Fonts**: Playfair Display (headings) + Inter (body text) — loaded from Google Fonts
- **Colors**: Warm neutrals — cream, charcoal, warm gray (premium feel)
- **Layout**: Generous whitespace, editorial style, full-bleed hero images

### Pages Built

| Page | What It Shows |
|---|---|
| **Homepage** | Hero image, trust bar, featured products, collection callout, newsletter |
| **Collections** | Product grids (2/3/4 columns responsive) |
| **Product Page** | Product image, price, variant picker, Add to Cart, accordion details |
| **Cart** | Line items, quantity controls, discount codes, gift cards, checkout button |
| **Search** | Full-page search with product results |
| **Contact** | Contact form + business info |
| **Account - Orders** | Order history with status badges |
| **Account - Profile** | Edit name |
| **Account - Addresses** | Add/edit/delete shipping addresses |

### Quality Scores (Lighthouse)

| Category | Score |
|---|---|
| Accessibility | 100 |
| SEO | 100 |
| Best Practices | 92 |

---

## Step 7: Customer Account Setup for Production

Customer login requires the OAuth redirect URIs to be registered. We did this with:

```bash
# For local development (creates an HTTPS tunnel):
yarn dev --customer-account-push

# For production on Oxygen:
npx shopify hydrogen customer-account-push \
  --dev-origin "https://sukoon-home-headless-ed15f8aa631d62cb8fdf.o2.myshopify.dev"
```

Without this, customers see a "redirect_uri mismatch" error when trying to log in.

**Where to verify:** Shopify Admin → Hydrogen → Sukoon Home Headless → Storefront settings → Customer Account API → Application setup

---

## Step 8: Deploy to Oxygen

Oxygen is Shopify's hosting platform (like Vercel/Netlify but built for Hydrogen).

### Deploy:

```bash
shopify hydrogen deploy
```

### What happens:
1. Code is built (React → optimized HTML/JS/CSS)
2. Uploaded to Shopify's global edge network (CDN)
3. Live at: **https://sukoon-home-headless-ed15f8aa631d62cb8fdf.o2.myshopify.dev**

### Auto-deploy:
- Push to `main` branch → automatically deploys to production
- Push to any other branch → creates a preview deployment

---

## How to Run Locally

```bash
# 1. Install dependencies
yarn install

# 2. Start dev server
yarn dev
# → Open http://localhost:3000

# 3. Start with customer account login support
yarn dev --customer-account-push
# → Open the https://*.tryhydrogen.dev URL shown in terminal

# 4. Build for production
yarn build

# 5. Preview production build
yarn preview
```

---

## Project File Structure (Simplified)

```
sukoon-home-hydrogen/
├── .env                    ← API keys (DO NOT commit to git)
├── server.ts               ← Server entry point (CSP headers, request handling)
├── vite.config.ts           ← Build configuration
├── app/
│   ├── root.tsx            ← Main layout (fonts, analytics, meta tags)
│   ├── components/         ← Reusable React components
│   │   ├── Header.tsx      ← Navigation bar with logo, search, cart, account
│   │   ├── Footer.tsx      ← Footer with links
│   │   ├── CartMain.tsx    ← Cart component
│   │   ├── ProductForm.tsx ← Variant picker + Add to Cart
│   │   └── ...
│   ├── routes/             ← Each file = one page
│   │   ├── _index.tsx           ← Homepage (/)
│   │   ├── products.$handle.tsx ← Product page (/products/xyz)
│   │   ├── collections.$handle.tsx ← Collection page
│   │   ├── cart.tsx             ← Cart page
│   │   ├── search.tsx           ← Search page
│   │   ├── account.tsx          ← Account layout
│   │   ├── account.orders._index.tsx ← Order history
│   │   └── ...
│   ├── styles/
│   │   ├── app.css         ← All custom styles
│   │   └── tailwind.css    ← Tailwind theme (fonts, colors)
│   └── lib/
│       └── context.ts      ← Storefront + Cart + CustomerAccount setup
└── dist/                   ← Built output (generated by `yarn build`)
```

---

## Key Concepts Learned

### 1. Headless Commerce
The frontend (what customers see) is completely separate from the backend (Shopify Admin). They communicate through APIs. This gives us full design control.

### 2. GraphQL
Instead of REST APIs, Shopify uses GraphQL — we ask for exactly the data we need (product title, price, images) and nothing more. This makes pages faster.

### 3. Server-Side Rendering (SSR)
Pages are rendered on the server first, then sent to the browser. This is faster for the customer and better for SEO (Google can read the content).

### 4. OAuth for Customer Accounts
Customer login doesn't happen on our site. Shopify hosts the login page, and redirects back to our app with a token. This is more secure.

### 5. Optimistic UI
When a customer clicks "Add to Cart", the UI updates immediately (before the server responds). This makes the app feel instant.

### 6. File-Based Routing
Each file in `app/routes/` becomes a page. For example:
- `_index.tsx` → `/` (homepage)
- `products.$handle.tsx` → `/products/any-product-name`
- `account.orders._index.tsx` → `/account/orders`

---

## What's Still Needed for Full Production

| Priority | Feature | Why It Matters |
|---|---|---|
| High | Custom domain (e.g. sukoonhome.com) | Professional URL instead of .o2.myshopify.dev |
| High | Cookie consent banner | Legal requirement (GDPR/CCPA) |
| High | `PUBLIC_CHECKOUT_DOMAIN` env var | Needed for CSP and consent to work properly |
| Medium | Product image gallery | Customers expect to see multiple product photos |
| Medium | Product recommendations API | Show "You might also like" with real recommendations |
| Low | Multi-language/currency | For international customers |
| Low | Product reviews integration | Social proof (Yotpo, Judge.me, etc.) |
| Low | Wishlist | Nice-to-have for returning customers |

---

## Useful Commands Reference

| Command | What It Does |
|---|---|
| `yarn dev` | Start local dev server |
| `yarn build` | Build for production |
| `yarn preview` | Preview production build locally |
| `npx shopify hydrogen link` | Connect project to Shopify store |
| `npx shopify hydrogen env pull` | Download API keys from Shopify |
| `npx shopify hydrogen deploy` | Deploy to Oxygen (production) |
| `npx shopify hydrogen env list` | Show deployment environments |
| `npx shopify hydrogen customer-account-push --dev-origin <url>` | Register OAuth redirect URIs |

---

## Links

- **Live site**: https://sukoon-home-headless-ed15f8aa631d62cb8fdf.o2.myshopify.dev
- **Shopify Admin**: https://sukoon-home-hzd7sgw7.myshopify.com/admin
- **Hydrogen docs**: https://shopify.dev/docs/storefronts/headless/hydrogen
- **Storefront API docs**: https://shopify.dev/docs/api/storefront
- **Customer Account API docs**: https://shopify.dev/docs/api/customer

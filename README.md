# Sukoon Home — Headless Storefront

A premium, editorial-style headless storefront for **Sukoon Home**, built with Shopify Hydrogen. Designed to feel like a luxury home textiles brand — minimal, product-focused, and elegant.

## Tech Stack

- **Shopify Hydrogen** 2026.4.4 — headless commerce framework
- **React** 18 + **React Router** 7 — file-based routing
- **Tailwind CSS** v4 — CSS-first configuration
- **TypeScript** 5.9
- **Vite** 8 — build tooling
- **Shopify Oxygen** — serverless deployment
- **Customer Account API** — OAuth-based customer authentication

## Design

Inspired by Restoration Hardware, Brooklinen, and Parachute Home:

- **Typography:** Playfair Display (serif headings) + Inter (sans-serif body), loaded via Google Fonts with `display=swap`
- **Color palette:** Warm neutrals — cream (`#f7f5f3`), charcoal (`#2c2c2c`), warm gray (`#6b6057`), soft black (`#1a1a1a`). All colors pass WCAG 2.1 AA contrast ratios (4.5:1 minimum)
- **Layout:** Generous whitespace, editorial sections, full-bleed hero imagery
- **Interactions:** Hover zoom on product cards (0.6s ease), hero image slow zoom (8s), slide-out cart drawer, accordion product details

## Pages

### Storefront

| Route | Description |
|---|---|
| `/` | Full-height hero (90vh) with gradient overlay, trust bar, "Our Favorites" product grid, collection callout split section, newsletter signup |
| `/collections` | Collection cards with image overlay text and hover zoom |
| `/collections/:handle` | Responsive product grid (2/3/4 columns) with collection header |
| `/collections/all` | All products catalog with pagination |
| `/products/:handle` | Large product image + details panel, variant picker, "Add to Cart" button, accordion sections (Description, Shipping & Returns, Care Instructions) |
| `/cart` | Cart page with line items, quantity controls (+/-), discount code input, gift card input, order summary, checkout button |
| `/search` | Full search page with styled input, product results with images/prices, pagination |
| `/pages/contact` | Two-column layout — contact form (name, email, subject, message) + business info (email, hours, shipping) |
| `/pages/:handle` | Styled content pages (about, policies, etc.) |

### Customer Account

| Route | Description |
|---|---|
| `/account` | Account layout with tabbed navigation (Orders / Profile / Addresses) and sign out |
| `/account/orders` | Order history with search/filter, paginated order cards with status badges and totals |
| `/account/orders/:id` | Order detail — line items with images, totals breakdown, shipping address, fulfillment status, link to Shopify status page |
| `/account/profile` | Edit first/last name with save confirmation |
| `/account/addresses` | Saved address cards with edit/delete, collapsible "Add New Address" form, default address toggle |
| `/account/login` | Redirects to Shopify's hosted Customer Account login (OAuth) |
| `/account/logout` | Signs out and redirects to homepage |

### Utility Routes

| Route | Description |
|---|---|
| `/discount/:code` | Auto-applies discount code and redirects |
| `/cart/:lines` | Creates cart from URL params (`variantId:quantity`) and redirects to checkout |
| `/robots.txt` | Dynamic robots.txt |
| `/sitemap.xml` | Dynamic sitemap |

## Cart & Checkout Flow

The complete cart-to-checkout flow uses Hydrogen's `CartForm` with optimistic UI:

1. **Add to Cart** — Product page button posts `CartForm.ACTIONS.LinesAdd` to `/cart` action, opens cart drawer
2. **Update Quantity** — +/- buttons use `CartForm.ACTIONS.LinesUpdate` with `fetcherKey` to deduplicate concurrent requests
3. **Remove Items** — Remove link uses `CartForm.ACTIONS.LinesRemove`
4. **Discount Codes** — Input + Apply button posts `CartForm.ACTIONS.DiscountCodesUpdate`, shows applied codes with remove option
5. **Gift Cards** — Add/remove gift cards with focus management for accessibility
6. **Checkout** — "Checkout" button links to `cart.checkoutUrl` (Shopify-hosted checkout)
7. **Optimistic UI** — `useOptimisticCart` hook provides instant feedback before server response

## Accessibility (Lighthouse: 100)

- **Skip-to-content link** — visible on keyboard focus, bypasses header navigation
- **ARIA landmarks** — distinct `aria-label` on every `<nav>` region (Main menu, Mobile menu, Account and cart, Footer quick links, Customer care)
- **Drawer/modal** — proper `aria-modal`, `role="dialog"`, focus management (auto-focus close button on open), Escape key to close
- **Cart badge** — `aria-label="Cart, 3 items"` for screen readers
- **Icons** — all decorative SVGs have `aria-hidden="true"`, all interactive icons have button `aria-label`
- **Touch targets** — 44x44px minimum on all header icons and interactive elements
- **Color contrast** — all text passes 4.5:1 ratio (warm gray `#6b6057` on white = 5.2:1)
- **Price accessibility** — screen-reader-only labels: "Sale price:" and "Original price:" on compare-at prices
- **Heading hierarchy** — sequential `h1` → `h2` → `h3`, no skipped levels
- **Forms** — all inputs have associated `<label>` elements, `aria-label`, `autoComplete` attributes, `required` validation
- **Search** — `aria-live="polite"` on results region, `aria-busy` on loading state
- **Error boundary** — `role="alert"` for error messages

## SEO (Lighthouse: 100)

- **Meta tags** — title, description, og:title, og:description, og:type, og:image, og:url, twitter:card on all pages
- **Structured data (JSON-LD):**
  - Homepage: `Organization` schema
  - Product pages: `Product` schema with name, description, image, brand, price, availability
- **Robots directives** — `noindex, nofollow` on cart and account pages; `noindex, follow` on search
- **Dynamic sitemap** and **robots.txt** with 24-hour cache
- **Canonical URLs** on product pages
- **Theme color** meta tag (`#1a1a1a`)

## Performance

- **Streaming SSR** — critical data loaded above the fold, deferred data (footer, cart, recommended products) loaded below
- **Image optimization** — Shopify `<Image>` component with responsive `sizes`, `loading="eager"` for above-fold images, `loading="lazy"` for below-fold
- **Cache strategy** — `CacheLong()` on header and footer queries
- **CSP headers** — Content Security Policy with nonce-based script injection
- **Google Fonts** — preconnected, loaded with `display=swap`
- **Bot detection** — `isbot` library waits for full render on bot user agents

## CSS Architecture

All styling uses CSS custom properties and classes in `app.css` (not Tailwind utility classes, which had compilation issues in v4):

| Token | Purpose |
|---|---|
| `--page-gutter` | Responsive horizontal padding: `clamp(1.25rem, 4vw, 3rem)` |
| `--page-width` | Max content width: `1280px` |
| `--header-height` | Sticky header height: `72px` |
| `--color-*` | Brand color palette (cream, charcoal, warm-gray, soft-black, border) |
| `--font-serif` | Playfair Display |
| `--font-sans` | Inter |

| Class | Purpose |
|---|---|
| `.page-container` | Max-width + auto margins + gutters |
| `.btn-primary` | Full-width dark button (Add to Cart, Checkout) |
| `.btn-outline` | Bordered button (View All Products, Continue Shopping) |
| `.products-grid` | Responsive grid: 2 → 3 → 4 columns |
| `.hero-*` | Hero section (image, overlay, content, badge, title, subtitle, CTA) |
| `.accordion-body` | Product detail accordion content |

## Getting Started

**Requirements:** Node.js 22.x or 24.x

```bash
# Install dependencies
yarn install

# Start dev server (localhost:3000)
yarn dev

# Start with customer account support (required for /account pages)
yarn dev --customer-account-push
# Then open the tunnel URL (https://*.tryhydrogen.dev) shown in terminal

# Production build
yarn build

# Preview production build
yarn preview

# Generate GraphQL types
yarn codegen
```

## Project Structure

```
app/
  components/         # React components
    Header.tsx        # Sticky header with logo, nav, search/account/cart icons
    Footer.tsx        # 3-column footer with nav sections
    PageLayout.tsx    # Main layout wrapper with skip link, header, footer, drawers
    Aside.tsx         # Slide-out drawer (cart, search, mobile menu)
    CartMain.tsx      # Cart component (drawer + page layouts)
    CartLineItem.tsx  # Cart line with image, options, quantity, remove
    CartSummary.tsx   # Order summary with discounts, gift cards, checkout
    ProductForm.tsx   # Variant picker + Add to Cart
    ProductItem.tsx   # Product card with hover zoom
    ProductImage.tsx  # Product detail image
    ProductPrice.tsx  # Price with sale/compare-at support
    AddToCartButton.tsx
    SearchResults.tsx # Styled search results with product images
    PaginatedResourceSection.tsx
  routes/             # File-based routes (31 files)
  lib/                # Utilities (context, session, fragments, variants, search, redirect, orderFilters)
  graphql/
    customer-account/ # Customer Account API queries and mutations
  styles/
    tailwind.css      # Tailwind v4 theme (@theme directive with fonts, colors)
    app.css           # All component styles, layout primitives, hero, cart, search
    reset.css         # Minimal CSS reset (no opinionated styles)
  assets/             # Static assets (favicon)
server.ts             # Oxygen server entry with CSP headers
vite.config.ts        # Vite + Hydrogen + React Router + Tailwind
```

## Store Connection

Connected to **sukoon-home-hzd7sgw7.myshopify.com** via the Hydrogen sales channel ("Sukoon Home Headless"). Environment variables in `.env`:

- `PUBLIC_STORE_DOMAIN` — store domain
- `PUBLIC_STOREFRONT_API_TOKEN` — Storefront API token
- `PUBLIC_CUSTOMER_ACCOUNT_API_CLIENT_ID` — Customer Account API client
- `PUBLIC_CUSTOMER_ACCOUNT_API_URL` — Customer Account API URL
- `SESSION_SECRET` — session cookie secret

## Customer Account API

The Customer Account API uses OAuth and requires a public HTTPS URL.

### Local Development

1. Run `yarn dev --customer-account-push` to create a tunnel
2. Open the tunnel URL (`https://*.tryhydrogen.dev`) instead of `localhost:3000`
3. The tunnel URL is automatically registered as a valid OAuth redirect URI

### Production (Oxygen)

After deploying to Oxygen, you must register the Oxygen URL as an authorized origin for the Customer Account API. Without this, customers will see a `redirect_uri mismatch` error when trying to log in.

```bash
npx shopify hydrogen customer-account-push --dev-origin "https://<your-storefront>.o2.myshopify.dev"
```

For this storefront:

```bash
npx shopify hydrogen customer-account-push --dev-origin "https://sukoon-home-headless-ed15f8aa631d62cb8fdf.o2.myshopify.dev"
```

This registers the callback URI (`/account/authorize`), JavaScript origin, and logout URI with Shopify's Customer Account API. You can verify the configuration in **Shopify Admin → Hydrogen → Sukoon Home Headless → Storefront settings → Customer Account API → Application setup**.

### Auth Flow

| Route | Action |
|---|---|
| `/account/login` | Redirects to Shopify's hosted OAuth login |
| `/account/authorize` | Handles OAuth callback, exchanges code for tokens |
| `/account/logout` | Clears session, redirects to homepage |
| `/account` | Protected — redirects to login if unauthenticated |

See the [Hydrogen Customer Account setup guide](https://shopify.dev/docs/custom-storefronts/building-with-the-customer-account-api/hydrogen#step-1-set-up-a-public-domain-for-local-development) for details.

## Deployment

Deploy to Shopify Oxygen:

```bash
shopify hydrogen deploy
```

## Testing

### Lighthouse (SEO, Accessibility, Performance, Best Practices)

Run Lighthouse against the dev server or a production build:

```bash
# Install Lighthouse (one-time)
npm install -g lighthouse

# Run full audit against dev server
npx lighthouse http://localhost:3000 \
  --only-categories=accessibility,performance,seo,best-practices \
  --output=html --output-path=./lighthouse-report.html \
  --chrome-flags="--headless --no-sandbox"

# Run against a specific page
npx lighthouse http://localhost:3000/products/luxury-linen-sheet-set \
  --only-categories=accessibility,seo \
  --output=html --output-path=./lighthouse-pdp.html \
  --chrome-flags="--headless --no-sandbox"

# JSON output for CI/scripting
npx lighthouse http://localhost:3000 \
  --only-categories=accessibility,performance,seo,best-practices \
  --output=json --output-path=./lighthouse.json \
  --chrome-flags="--headless --no-sandbox"
```

For accurate **performance** scores, test against a production build:

```bash
yarn build && yarn preview
# Then run Lighthouse against the preview URL
```

### Responsiveness

Test responsive breakpoints in Chrome DevTools (Cmd+Shift+M) at these widths:

| Breakpoint | Columns (product grid) | Header |
|---|---|---|
| 375px (mobile) | 2 columns | Hamburger + icons |
| 768px (tablet) | 3 columns | Desktop nav visible |
| 1024px+ (desktop) | 4 columns | Full nav + icons |

Key responsive elements to verify:
- Hero section scales from full-bleed mobile to 90vh desktop
- Product grid: 2 → 3 → 4 columns
- Collection callout: stacked (mobile) → side-by-side (desktop)
- Cart drawer: full-width on mobile, 420px on desktop
- Header: hamburger menu on mobile, inline nav on desktop
- Footer: single column (mobile) → 3 columns (desktop)
- All touch targets are at least 44x44px on mobile

### Accessibility

Beyond Lighthouse, manually verify:

```bash
# Keyboard navigation (in browser)
# Tab through the page — every interactive element should have a visible focus ring
# Press Escape to close drawers
# Skip-to-content link appears on first Tab press

# Screen reader testing (macOS)
# Cmd+F5 to toggle VoiceOver, then navigate the site
```

Checklist:
- [ ] Skip-to-content link visible on first Tab
- [ ] All images have alt text
- [ ] Cart badge announces item count ("Cart, 3 items")
- [ ] Drawers trap focus and return focus on close
- [ ] Sale prices announce "Sale price" and "Original price"
- [ ] Form inputs have associated labels
- [ ] Error messages have `role="alert"`
- [ ] No color-only information (status badges have text)

### SEO

Verify structured data and meta tags:

```bash
# Check meta tags in page source
curl -s http://localhost:3000 | grep -E '<meta|<title|ld\+json' | head -20

# Validate JSON-LD structured data
# Copy the JSON-LD from page source and paste into:
# https://search.google.com/test/rich-results

# Check robots.txt
curl http://localhost:3000/robots.txt

# Check sitemap
curl http://localhost:3000/sitemap.xml
```

### Type Checking & Build

```bash
# TypeScript type check (no emit)
npx tsc --noEmit

# Production build (catches SSR errors)
yarn build
```

## Lighthouse Scores

Tested on dev server (localhost:3000). Production scores on Oxygen will be higher for performance.

| Category | Score |
|---|---|
| Accessibility | 100 |
| SEO | 100 |
| Best Practices | 92 |
| Performance | 56 (dev mode; no minification, no CDN) |

## Development Process — What Was Done

This project started from the default Hydrogen skeleton template (`npm create @shopify/hydrogen@latest`) and was transformed into a production-ready premium storefront through the following phases:

### Phase 1: Premium Design System

**Problem:** The skeleton template was generic — system fonts, no brand identity, unstyled components.

**What we did:**
- Replaced `reset.css` entirely — the original had opinionated styles (`h1 { font-weight: 700 }`, `a:hover { text-decoration: underline }`, `form { max-width: 400px }`, `body > main { margin: 0 1rem }`) that conflicted with our premium design
- Set up **Tailwind v4 CSS-first theme** in `tailwind.css` with `@theme` directive defining custom fonts (Playfair Display + Inter) and a warm neutral color palette
- Added **Google Fonts** preconnect and stylesheet links in `root.tsx`
- Built all styling in `app.css` using CSS custom properties and classes — we discovered that Tailwind v4 arbitrary value classes (e.g. `px-[clamp(1rem,4vw,3rem)]`, `text-warm-gray`, `tracking-[0.2em]`) were not compiling, so we switched to inline styles and CSS classes for reliability
- Created layout primitives: `--page-gutter`, `.page-container`, `.btn-primary`, `.btn-outline`, `.products-grid`

### Phase 2: Page-by-Page Redesign

**What we did for each page:**

- **Header** (`Header.tsx`): Replaced text links with SVG icons (search, account, cart) sized at 24px. Added hamburger menu for mobile (hidden at `min-width: 48em`). Cart badge as a small black dot with count. Logo in serif uppercase
- **Footer** (`Footer.tsx`): 3-column layout (brand description, quick links, customer care) on a dark background with proper `<nav>` landmarks
- **Homepage** (`_index.tsx`): Built 5 sections — hero (90vh with slow zoom, gradient overlay, badge pill, italic title), trust bar (4-column grid), "Our Favorites" product grid, collection callout (split text+image), newsletter signup (dark background with email form)
- **Product page** (`products.$handle.tsx`): Two-column layout (image + details), vendor label, price with compare-at, variant picker with styled option buttons, full-width "Add to Cart" button, 3 accordion sections (Description, Shipping & Returns, Care Instructions) built with `useState` for open/close
- **Collection pages** (`collections.$handle.tsx`, `collections._index.tsx`, `collections.all.tsx`): Section headers with "Collection" label, responsive product grids, collection index with image overlay cards
- **Cart page** (`cart.tsx`): Styled line items with product images, quantity +/- buttons (32px squares), "Remove" as underlined text, order summary with discount/gift card inputs, full-width checkout button
- **Search page** (`search.tsx`): Full-page search with styled input + button, product results with images and prices, empty state messaging
- **Contact page** (`pages.$handle.tsx`): Detects `handle === 'contact'` and renders a two-column layout — contact form (name, email, subject dropdown, message textarea) + business info (email, hours, shipping policy link)
- **Product cards** (`ProductItem.tsx`): Square aspect ratio with overflow hidden, 1.05x zoom on hover (0.6s ease), sans-serif title + warm gray price

### Phase 3: Accessibility & SEO Audit

**How we audited:** Ran Lighthouse CLI (`npx lighthouse http://localhost:3000 --output=json`) and parsed the JSON output to identify every failing audit.

**Accessibility fixes (scored 95 → 100):**
- Added **skip-to-content link** in `PageLayout.tsx` with CSS that makes it visible only on keyboard focus (`:focus` override on `.sr-only`)
- Fixed **color contrast** — darkened `--color-warm-gray` from `#8a7d72` (3.99:1 ratio) to `#6b6057` (5.2:1). Bumped newsletter text from `rgba(255,255,255,0.4)` to `0.78`
- Fixed **heading order** — changed `<h4>` in product cards to `<h3>` to maintain sequential hierarchy under `<h2>` section headings
- Added `aria-label` to all navigation regions, cart badge, icon buttons, search input
- Added `aria-hidden="true"` to all decorative SVGs
- Set `aria-modal="true"` on expanded drawers, `role="dialog"` only when expanded
- Added **focus management** — auto-focus close button when drawer opens (`useRef` + `requestAnimationFrame`)
- Added `aria-live="polite"` on search results and `aria-busy` on loading state
- Added screen-reader-only labels on sale prices ("Sale price:", "Original price:")
- Set minimum **44x44px touch targets** on all header icons via CSS
- Fixed drawer `pointer-events` — set `pointer-events: none` on `aside` by default, only enabling on `.overlay.expanded aside`

**SEO fixes (scored to 100):**
- Added root `meta` export in `root.tsx` with description, og:site_name, twitter:card, theme-color
- Added per-page meta descriptions and Open Graph tags on homepage, product pages, collection pages
- Added `Product` **JSON-LD structured data** on product pages (name, description, image, brand, price, availability)
- Added `Organization` **JSON-LD** on homepage
- Fixed search page title from "Hydrogen" to "Sukoon Home"
- Added `noindex, nofollow` on cart pages, `noindex, follow` on search
- Added meta function to `collections._index.tsx` (was completely missing)

### Phase 4: Cart Flow Verification

**How we verified:** Read every cart-related file, traced the data flow from product page → cart action → cart drawer → checkout, and tested via curl against the live dev server.

**What we confirmed working:**
- `CartForm.ACTIONS.LinesAdd` — adds items from product page, opens cart drawer
- `CartForm.ACTIONS.LinesUpdate` — +/- quantity with `fetcherKey` deduplication
- `CartForm.ACTIONS.LinesRemove` — remove line items
- `CartForm.ACTIONS.DiscountCodesUpdate` — apply/remove discount codes
- `CartForm.ACTIONS.GiftCardCodesAdd/Remove` — gift card management
- `useOptimisticCart` — instant UI feedback before server response
- `cart.checkoutUrl` — redirects to Shopify-hosted checkout
- `/discount/:code` route — auto-applies discount codes from URL
- `/cart/:lines` route — creates cart from URL and redirects to checkout

**One fix applied:** Changed `.cart-summary-aside` from `position: absolute` to normal flow so the checkout button doesn't get pushed off-screen in the drawer.

### Phase 5: Customer Account Pages

**What existed:** All account routes were scaffolded from the Hydrogen skeleton with working auth flow (OAuth via Customer Account API) and GraphQL queries/mutations — but completely unstyled.

**What we did:**
- **Account layout** (`account.tsx`): Added tabbed navigation (Orders / Profile / Addresses) with active-state underline, sign-out button aligned right
- **Orders list** (`account.orders._index.tsx`): Order cards with border, status badges (financial + fulfillment), date formatting, search/filter form with styled inputs
- **Order detail** (`account.orders.$id.tsx`): Back link, line items with product images, totals breakdown (discount/subtotal/tax/total), shipping address, link to Shopify status page
- **Profile** (`account.profile.tsx`): Two-column name form with save confirmation and error feedback
- **Addresses** (`account.addresses.tsx`): Collapsible "Add New Address" form, saved address cards that toggle between view mode (address display) and edit mode (inline form), default address badge, delete with confirmation
- All forms use consistent `fieldStyle` and `labelStyle` constants for visual coherence
- All account pages have `noindex, nofollow` meta tags

**Auth flow (untouched — already working from skeleton):**
- `/account/login` → `customerAccount.login()` → Shopify hosted OAuth login
- `/account/authorize` → `customerAccount.authorize()` → handles OAuth callback
- `/account/logout` → `customerAccount.logout()` → clears session, redirects home
- Requires `yarn dev --customer-account-push` for local development (OAuth needs public HTTPS URL)

### Key Lessons Learned

1. **Tailwind v4 arbitrary values don't compile reliably** — classes like `px-[clamp(...)]`, `text-warm-gray`, `tracking-[0.2em]` produced no output. We switched to inline styles and CSS classes in `app.css`
2. **reset.css can silently break everything** — the skeleton's `reset.css` had `h1 { font-weight: 700 }`, `form { max-width: 400px }`, `body > main { margin: 0 1rem }` which overrode our premium styles. Replacing it with a minimal reset fixed all layout issues
3. **`img { border-radius: 4px }` from the skeleton** caused rounded corners on all product images — fixed with `img { border-radius: 0 !important }` and `!rounded-none` class on Shopify `<Image>` components
4. **Aside drawer accessibility** — `aria-hidden="false"` still blocks interaction in some browsers. Removing `aria-hidden` and `inert` when not needed, and using `pointer-events: none` on the `aside` element, fixed the search input blocking issue
5. **Touch targets matter** — the CSS rule `.header-ctas button { display: inline-flex }` for 44px touch targets accidentally overrode `display: none` on the mobile menu toggle. Fixed by excluding `.header-menu-mobile-toggle` from that selector
6. **Metaobject `field(key: "...")` queries need aliases** — Hydrogen's codegen validates GraphQL and rejects multiple `field()` calls with different `key` arguments as conflicting fields. Fix by aliasing each: `_name: field(key: "name") { value }`, `_steps: field(key: "steps") { ... }`, etc. The parser in `configurator-utils.ts` accesses these as `raw['_name']`, `raw['_steps']`, etc.

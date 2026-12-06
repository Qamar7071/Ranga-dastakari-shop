# Rang-o-Dastakari — Phase 1: Architecture & Plan

**رنگ و دستکاری · Smart Handmade Shopping & Customisation Platform**
*"Don't just buy handmade. Design it your way."*

Status: **Implemented.** This was the planning document written before the build; it is kept for
reference. For setup, deployment and daily use, see the [README](../README.md). Where the build
differs from this plan, the README and the code are correct (for example: no composite indexes
are needed, and App Check and email notifications are not yet set up).
This document replaces "CROCHÉA" with the brand name **Rang-o-Dastakari** everywhere.

---

## 0. Summary

Rang-o-Dastakari is a single-page React app (Vite + Tailwind) on Vercel. It talks directly to
Firebase (Auth, Firestore, Storage), with no custom server. Security comes from Firebase Security
Rules plus an admin role stored in **Firebase custom claims**, which customers cannot edit.

| Area | Decision |
|---|---|
| Frontend | React 19 + Vite, JavaScript (JSX), React Router 7, Tailwind CSS v4 |
| Backend | Firebase Auth (email/password), Cloud Firestore, Firebase Storage |
| Admin role | Custom claim `admin: true`, set once by a local script (`scripts/set-admin.mjs`) |
| Animation | GSAP + ScrollTrigger + Lenis smooth scroll, plus CSS transitions (all respect "reduce motion") |
| Charts / icons | Recharts (admin only, lazy-loaded), Lucide React |
| Payments | Cash on Delivery + manual WhatsApp confirmation. **No online payment is simulated.** |
| WhatsApp | `wa.me` click-to-chat links with a pre-filled message. Not automated; a person presses Send. |
| Currency / market | PKR (Rs), Pakistan cities, COD. All of it is configurable in Settings. |
| Hosting | Vercel (frontend); Firebase project (data, auth, files) |
| Testing | Vitest (pricing and order logic), Firebase Emulator + rules tests, Playwright smoke tests |

---

## 1. Requirements analysis

### 1.1 What the platform must do (MVP scope)

1. **Shop ready-made items**: browse, search, filter, sort, view details, add to bag, check out with COD.
2. **Customise**: a 5-step Customisation Studio with a live price estimate. The customer submits a
   custom order with a reference image.
3. **Gift Finder**: discover products by occasion.
4. **Accounts**: register, log in, profile, order history, live order timeline, wishlist, reviews.
5. **Order workflow**: Received → Confirmed → Designing → Making → Quality Check → Dispatched →
   Delivered, plus `Rejected` and `Cancelled` side states.
6. **Admin**: products, categories, orders (accept/reject, final price, status), customers, reviews,
   coupons, pricing rules, store settings, analytics.

### 1.2 What we will be honest about

| Request | How it will actually work |
|---|---|
| "Preview" in the Studio | Shows the product photo for the selected colour if the admin uploaded one. Otherwise it shows the base photo with a swatch strip and a note: "Photo shows original colour; yours will be made in *Rose & Cream*." No fake 3D render. |
| Price estimate | Clearly labelled **Estimate**. The final price is confirmed by the owner, and the order shows both numbers. |
| WhatsApp notifications | Buttons open WhatsApp with a ready-made message (customer → owner after ordering; owner → customer on status change). Automatic sending would need the paid WhatsApp Business API, so it is out of scope. |
| Payments | COD or "Confirm on WhatsApp". `payment.status` is set by the admin by hand. |
| Demo products | Seeded with `isDemo: true`, shown with a "Sample" badge, removable in one click from admin. |

### 1.3 Additions to the brief (small, needed to make it work)

* **Bag (cart)** for ready-made items, kept in `localStorage`. The brief lists "place orders" but no cart; multi-item orders need one.
* **Two extra collections**: `newsletter` (subscriptions) and `messages` (contact form). Both are create-only for the public.
* **Login required to place an order** (browsing is open). Accounts are needed for tracking, reviews and security rules. Studio and bag drafts survive the login redirect.
* **Review moderation**: reviews appear after the admin approves them. This stops spam and lets the admin client update rating totals safely.

---

## 2. Brand & design direction

### 2.1 Identity

* **Name**: Rang-o-Dastakari (رنگ و دستکاری: "colour and handcraft").
* **Logo**: SVG wordmark. "RANG-O-DASTAKARI" in condensed caps with a small Nastaliq "رنگ و دستکاری"
  underneath, and a yarn-loop mark between "Rang" and "Dastakari". It is an SVG, so no Urdu web font has to load.
* **Voice**: warm, personal, proud of being handmade in Pakistan.

### 2.2 Colour tokens (with accessibility check)

> **Update after the build:** at the owner's request the deep brown was replaced, first with blue
> and then with the colours of two yarn photos the owner chose: lilac and ivory, made lighter and
> pinker on request. In code: `ink` `#985079`, a soft pink-mauve from the lilac's hue and the
> lightest shade still easy to read (text, buttons, dark sections; 5.1:1 on cream, 5.6:1 with white
> text), `ink-dark` `#7D4062` (button hover), `ink-soft` `#75616C` (secondary text; 5.2:1 on cream),
> `lilac` `#DEB5CE` (decorative fills only), `lilac-light` `#F7E9F1` (accent text on pink-mauve;
> 4.8:1), `blush` `#F0D6E4` (newsletter panel, with `ink-dark` text at 5.6:1), `cream` `#F6F4EC`
> and `beige` `#ECE8DD`. The table below is the original plan.

| Token | Hex | Role |
|---|---|---|
| `cream` | `#FAF6F0` | Page background |
| `beige` | `#EDE2D5` | Cards, image backdrops (the Nike-style grey image bed, made warm) |
| `brown` | `#49352E` | Text, **primary pill buttons**, footer background |
| `terracotta` | `#B9755B` | Accents, large headings, hover, active states |
| `terracotta-dark` | `#9A5C44` | *Derived.* Links and small text on cream, button variant |
| `sage` | `#A5AE91` | Badges ("Made to order", "Delivered"), success, secondary sections |
| `white` | `#FFFFFF` | Inputs, modals |

Measured contrast (WCAG 2.1):

| Pair | Ratio | Use |
|---|---|---|
| brown on cream | **10.6 : 1** | Body text ✅ |
| cream on brown | **10.6 : 1** | Primary buttons, footer ✅ |
| terracotta on cream | 3.4 : 1 | **Large text (≥ 24 px) and icons only** |
| white on terracotta | 3.6 : 1 | Large text only, so not used for small button labels |
| terracotta-dark on cream | **4.9 : 1** | Links, prices, small labels ✅ |
| white on terracotta-dark | **5.3 : 1** | Secondary buttons ✅ |
| brown on sage | **5.0 : 1** | Badges ✅ |

This is why the main button is **brown with cream text** (like Nike's black pill) and terracotta is
used for accents. Terracotta buttons with small white text would fail accessibility.

### 2.3 Typography

| Role | Font | Notes |
|---|---|---|
| Display | **Anton** (condensed, uppercase) | Nike-style big statements: hero, section titles |
| Accent | **Fraunces Italic** | One warm word per headline, e.g. "Designed by *you*" |
| Body / UI | **DM Sans** | Paragraphs, buttons, forms, admin |

Scale (mobile → desktop): Hero 56→128 px · H2 36→64 px · H3 22→28 px · Body 16 px · Small 14 px.
Fonts self-hosted through `@fontsource` so there are no external font requests.

### 2.4 Layout patterns taken from Nike (inspiration, not copying)

Read from nike.com/za on 5 Dec 2026. We reuse the **structure** only; none of Nike's branding,
wording or images.

| Nike pattern (seen on the page) | Rang-o-Dastakari version |
|---|---|
| Thin **utility bar** above the nav (Find a Store · Help · Join Us · Sign In) | "COD across Pakistan · Free delivery over Rs 5,000" left; Track Order · Help · Sign In right |
| **Nav**: logo left; New · Men · Women · Kids · Sport in the centre; search, favourites, bag right | Logo left; Shop · Customise · Gift Finder · About centre; search, wishlist, bag, account right. Hides on scroll down, returns on scroll up; full-screen menu on mobile |
| **Hero**: full-bleed photo (separate mobile crop), small **eyebrow** label, huge uppercase headline ("READY FOR EVERY PLAY"), one pill button "Shop" | Eyebrow "Handmade in Pakistan" · headline **HANDMADE WITH LOVE, DESIGNED BY *YOU*.** · pills **Shop Now** (brown) + **Customise Yours** (outline). Image collage until there's a large photo (see §2.6) |
| **Two-button promo** ("Presents for the Whole Team": Shop Adults / Shop Kids) | **Personalised gifts** block: "Gifts with their name on it" with *Shop Gifts* / *Design One* |
| **Editorial cards**, each = image + eyebrow + headline + "Shop" (football, outdoor, collection, athlete) | **Collection cards**: Baby Wear · Amigurumi & Toys · Wall Art · Name Pieces, same eyebrow → headline → button rhythm |
| **"Shop Our Icons"** horizontal product carousel | **"Loved right now"**: featured products carousel, scroll-snap, round arrows top-right |
| **"Inside Nike"**: story carousel ("the people and ideas behind the brand") | **"Behind the stitches"**: brand story, the maker, creative process |
| **Footer**: 4 link columns, a Guides sub-footer, location selector, legal row | Dark-brown footer: Shop · Help · About · Follow columns, newsletter, WhatsApp, legal row |

Product cards follow the common Nike card style: image on a soft backdrop (beige here), name, category in muted
text, price underneath, no borders. Hover shows a second image and a heart. Badges top-left
(Sample, Made to order, Low stock).

### 2.5 Animation plan ("Awwwards feel")

The Awwwards "Premium Barber Shop" page could not be read: even after the host was allowed, the
connection was dropped every time. So this is my own selection of the effects such award-style
sites typically use. If you tell me (or send a screen recording of) the effect you liked there,
I will match it in Phase 2.

| # | Effect | Where | How |
|---|---|---|---|
| 1 | **Yarn preloader**: an SVG thread draws a loop, a 0–100 counter runs, then a cream curtain slides up | First visit per session only | GSAP timeline, `sessionStorage` flag |
| 2 | **Line-mask text reveal**: headline lines slide up out of a mask, staggered | Hero, section titles | GSAP SplitText (free) |
| 3 | **Clip-path image reveal** with a slight zoom-out (scale 1.15 → 1) | Product images, editorial blocks | ScrollTrigger |
| 4 | **Smooth inertial scroll** | Public pages (not admin) | Lenis |
| 5 | **Infinite marquee**: "HANDMADE • PERSONALISED • MADE IN PAKISTAN • رنگ و دستکاری •" | Between hero and products | CSS keyframes |
| 6 | **Magnetic pill buttons** and a "View" cursor bubble over product cards | Desktop pointer devices only | Pointer events + GSAP quickTo |
| 7 | **Pinned horizontal "How it works"** (4 steps slide sideways while you scroll) | Home, desktop; stacked on mobile | ScrollTrigger pin |
| 8 | **Route transition**: a terracotta panel sweeps across between pages | Public routes | GSAP + React Router location key |

Rules: every effect switches off for `prefers-reduced-motion`. Admin and dashboards get simple
fades only. Animations never block content (no layout shift, content readable without JS animation).

### 2.6 Your images: what I cut and where each one goes

I cropped **19 product-only photos** from your 6 screenshots. I left out any crop with a person's
face, a baby, or another shop's watermark or text, and painted out one shop logo on an apron.
They are in `design/demo-images/`; see `design/demo-image-contact-sheet.png`.

| # | File | Planned place on the site |
|---|---|---|
| 01 | `sunflower-pot` | Hero collage (tall centre tile) · product "Forever Sunflower Pot" |
| 02 | `name-sweaters` | Hero collage · product "Embroidered Name Sweater" (customisable) |
| 03 | `lilac-bow-frock` | Hero collage · product "Lilac Bow Frock" |
| 04 | `flower-bouquet` | Hero collage · Valentine's/Anniversary in Gift Finder · product "Forever Crochet Bouquet" |
| 05 | `name-garland` | **Personalised gifts** section · product "Custom Name Garland" (customisable) |
| 06 | `amigurumi-bears` | Category tile "Amigurumi & Toys" |
| 07 | `sunflower-yellow-frock` | Category tile "Baby Wear" · product "Sunflower Frock" |
| 08 | `landscape-wall-art` | Category tile "Wall Art" · "Why Handmade" block |
| 09 | `freeform-mandala-process` | Brand story / About "Creative process" (yarn, hook, scissors) |
| 10 | `sunflower-lovey-set` | Newborn gift set in Gifts section · product |
| 11 | `fox-pixel-blanket` | Product "Fox Pixel Baby Blanket" · Category "Home & Blankets" |
| 12 | `teal-granny-dress` | Product "Granny-Square Dress" |
| 13 | `floral-skirt-frock` | Product "Floral Skirt Frock" |
| 14 | `blue-scallop-frock` | Product "Blue Scallop Frock" · Customisation Studio intro |
| 15 | `trio-cats` | Product "Kitty Trio" · Birthday in Gift Finder |
| 16 | `orange-cat-book` | Product "Lazy Cat Amigurumi" |
| 17 | `cat-blobs` | Empty-state illustration (empty bag / wishlist) |
| 18 | `wire-name-script` | Product "Wire Name Sign" (customisable) · Customise call-to-action |
| 19 | `name-keychains` | Product "Name Keychain" (customisable) · Gift Finder |

**Two problems you should know about:**

1. **Resolution.** Each crop is only about **220 px wide** because the source is a Pinterest
   screenshot. A full-screen Nike-style hero photo would look blurry. So the hero will be a
   **collage of 4–5 tiles** with the big headline, which keeps every image near its real size. The Hero
   component will also have a `fullbleed` mode for when you have a large photo.
2. **Ownership.** These photos belong to other makers (Etsy shops, Instagram accounts, art sites).
   They are fine as **development placeholders, marked as samples**. A real shop should not show
   another maker's product photos as its own products. Before launch, replace them with photos of
   your own work (a phone photo on a plain background in daylight is enough). The admin panel will
   make swapping them easy.

---

## 3. System architecture

```
                         ┌──────────────────────────────┐
   Customer / Admin ───▶ │  React SPA (Vite build)      │  hosted on Vercel
   (browser, mobile)     │  pages → components          │  vercel.json: SPA rewrites
                         │  hooks → services → utils    │
                         └───────┬───────────┬──────────┘
                                 │ Firebase JS SDK (modular)
            ┌────────────────────┼───────────┼─────────────────────┐
            ▼                    ▼           ▼                     ▼
   Firebase Auth         Cloud Firestore   Firebase Storage    wa.me links
   email/password        (rules enforce    product images,     (opens WhatsApp
   + custom claim        who can do what)  customer reference  with prefilled
   admin:true                              images              message)
            ▲
            │ one-time, run locally by the owner
   scripts/set-admin.mjs  (firebase-admin + service-account key, never committed)
```

### 3.1 Layers (business logic separate from UI)

| Layer | Folder | Responsibility | Example |
|---|---|---|---|
| Pages | `src/pages/*` | Route screens, compose components, no Firebase calls | `ShopPage.jsx` |
| Components | `src/components/*` | Presentational and reusable | `ProductCard`, `StatusTimeline` |
| Hooks | `src/hooks/*` | Data + state for components | `useProducts(filters)`, `useMyOrders()` |
| Services | `src/services/*` | All Firestore and Storage calls | `orderService.createOrder()` |
| Utils | `src/utils/*` | Pure functions, unit-tested | `estimatePrice()`, `nextStatuses()` |
| Context | `src/context/*` | App-wide state | Auth, Bag, Wishlist, Settings |

### 3.2 State & data loading

* **AuthContext**: Firebase user, profile doc, `isAdmin` (from `getIdTokenResult().claims.admin`).
* **SettingsContext**: `settings/store` and `settings/pricing`, loaded once and cached.
* **BagContext**: ready-made bag items in `localStorage`.
* **WishlistContext**: Firestore `wishlists/{uid}` when logged in, `localStorage` for guests,
  merged on login.
* **Catalogue**: active products are loaded once per session (boutique size, under ~500 items) and
  search, filter and sort run in the browser. This is instant and needs no extra search service.
  If the catalogue grows past ~1,000 items we add Algolia or Typesense later.
* **Orders**: `onSnapshot` real-time listeners, so a status change by the admin shows in
  the customer's timeline **without refreshing**.
* **Performance**: admin, dashboards, Recharts and GSAP are lazy-loaded route chunks. Uploaded
  images are compressed in the browser to WebP (max 1600 px) before upload.

---

## 4. Page structure & routes

### 4.1 Public

| Route | Page | Sections / features |
|---|---|---|
| `/` | Home | Utility bar · Nav · **Hero** (headline "Handmade With Love, Designed By You.", Shop Now / Customise Yours, image collage) · Marquee · Featured carousel · Popular categories tiles · How It Works (pinned 4 steps: Choose → Customise → We Craft → Delivered) · Personalised gifts · Why Handmade · Reviews carousel · Brand story · Newsletter · Footer |
| `/shop` | Shop | Search box · category chips · price range · availability · sort (newest, price ↑↓, popularity) · grid · empty state · filters kept in URL query (`?category=baby-wear&sort=price-asc`) so links can be shared |
| `/product/:slug` | Product details | Gallery (thumbs, swipe on mobile, zoom) · title, price, rating · colours · sizes · materials · estimated delivery · **Customise this** · Add to bag (ready-made) · Wishlist · Handmade Story · Care Card · Reviews · Related products · records "recently viewed" |
| `/customize` and `/customize/:slug` | **Customisation Studio** | See §6 |
| `/gifts` and `/gifts/:occasion` | Gift Finder | Occasion cards (Birthday, Anniversary, Wedding, Valentine's, Mother's Day, Graduation, Eid, Newborn, Other) · budget filter · curated note per occasion · matching products · "Can't find it? Design it" link to Studio |
| `/about` | About | Story · craftsmanship · creative process (photo steps) · values · quality promise · contact strip |
| `/contact` | Contact | Validated form (saved to `messages`) · WhatsApp button · email · socials · business info · hours |
| `/bag` | Bag | Items, quantity, coupon, totals, Checkout |
| `/checkout` | Checkout | Login required · delivery details (pre-filled from profile) · payment: COD / WhatsApp confirm · place order |
| `/order/success/:orderId` | Confirmation | Order code, summary, **Confirm on WhatsApp** button, link to tracking |
| `/login` `/register` `/forgot-password` | Auth | Validated forms, password reset email |
| `*` | 404 | Friendly page with a link to the shop |

### 4.2 Customer dashboard (login required)

| Route | Features |
|---|---|
| `/account` | Greeting, active orders with mini timelines, quick links |
| `/account/orders` | Tabs: Current / Previous |
| `/account/orders/:id` | **Visual status timeline** with dates, items, customisation, reference image, estimated vs final price, cancel button (only while "Order Received"), WhatsApp help, Care Card, Write a review (only when Delivered) |
| `/account/wishlist` | Saved products, move to bag |
| `/account/profile` | Name, phone, address, change password |

### 4.3 Admin dashboard (custom claim `admin` required)

| Route | Features |
|---|---|
| `/admin` | KPI cards (total, pending, completed orders, total sales) · recent orders · popular products · **low-stock alerts** · unread messages |
| `/admin/orders` | Table with status filters and search by code, name or phone |
| `/admin/orders/:id` | Full details · reference image viewer · **Accept** (set final price) / **Reject** (reason) · status stepper · **Notify on WhatsApp** · price-check warning (see §7.4) · payment marked paid |
| `/admin/products` | Table with search and filters · Sample badge · "Remove all demo products" |
| `/admin/products/new` and `/:id` | Form: details, images (drag-drop upload, reorder, delete), colours (+ photo per colour), sizes (+ price multiplier), materials, complexity, availability and stock, occasions, story, care card, featured |
| `/admin/categories` | Add, edit, reorder, hide |
| `/admin/customers` and `/:uid` | Registered customers, order history per customer |
| `/admin/reviews` | Approve / hide reviews |
| `/admin/coupons` | Create and disable codes |
| `/admin/analytics` | Monthly sales (bar), revenue trend (line), status breakdown (donut), top products |
| `/admin/settings` | Store info (WhatsApp, email, socials, shipping fee), **pricing rules**, occasions list |

---

## 5. User workflows

### 5.1 Buy a ready-made item
```
Home/Shop → Product → choose colour/size → Add to bag → Bag (coupon) → Checkout
   → (login/register if needed; bag kept) → delivery details → COD or WhatsApp
   → Place order → orders/{id} created with status "received"
   → Success page → [Confirm on WhatsApp] → Account › Orders shows live timeline
```

### 5.2 Design a custom piece (main feature)
```
"Customise Yours" → Studio step 1–5 (price updates live) → Review → Submit
   → login if needed (draft kept in localStorage) → reference image uploads to Storage
   → orders/{id} type "custom", status "received", estimatedTotal saved
   → Owner reviews → sets final price → "Confirmed" → customer sees final price
```

### 5.3 Track & review
```
Account › Orders › order → timeline updates in real time as admin changes status
   → when "Delivered": Care Card + "Write a review" → review saved (pending)
   → admin approves → appears on product page, product rating updated
```

### 5.4 Admin processes an order
```
Admin › Orders (filter "Received") → open order → check details/reference image
   → Accept: enter final price (+ note) → status "Confirmed" → stock decremented,
     product popularity +1, coupon usage +1 (one batch write)
   → [Notify on WhatsApp] → later steps: Designing → Making → Quality Check
   → Dispatched (optional courier tracking no.) → Delivered → mark paid (COD)
   or Reject: reason → status "Rejected" → customer sees the reason
```

### 5.5 Admin adds a product
```
Admin › Products › New → fill form (validated) → upload images (compressed → Storage)
   → save → products/{id} → appears in shop instantly (status "active") or keep as "draft"
```

---

## 6. Customisation Studio (detail)

**Layout**: steps on the left; a sticky **preview + price panel** on the right (desktop). On mobile
the panel becomes a bottom sheet showing "Estimated Rs 4,250 ▲" that expands.

| Step | Inputs | Validation |
|---|---|---|
| 1. Product | Pick from customisable products (grid with category chips) | required |
| 2. Colours & size | Colour swatches (up to the product's `maxColors`), size cards with labels such as "0–3 months" | ≥ 1 colour, size required |
| 3. Quantity & occasion | Stepper (1 to product max), occasion chips | qty 1–50 |
| 4. Personalise | Text (counter, max chars from product), reference image (JPG/PNG/WebP ≤ 5 MB, preview, remove), special instructions (≤ 500 chars) | lengths, type, size |
| 5. Review | Full summary, price breakdown, delivery estimate, notice: *"This is an estimate. Final price is confirmed by Rang-o-Dastakari on WhatsApp before we start."* · Submit | terms checkbox |

* Preview: shows the product photo mapped to the chosen colour (`colors[].imageIndex`) when it exists. Otherwise base photo + swatch strip + honest note.
* Draft auto-saved to `localStorage` (except the image file, which is re-picked if lost; we warn).
* Back/Next buttons, a clickable step indicator, and keyboard accessible.

---

## 7. Smart Price Estimator

### 7.1 Formula (one pure function, `src/utils/pricing.js`)

```
unit        = product.basePrice
            × size.multiplier                      (per product, e.g. S 0.85 · M 1 · L 1.25)
            × rules.complexity[product.complexity] (simple 1 · standard 1.15 · intricate 1.35)
            + rules.materialSurcharge[material]    (e.g. milk cotton 0 · velvet +400)
            + max(0, colours − product.includedColors) × rules.extraColorFee

personal    = text ? rules.personalization.flat
                     + max(0, text.length − rules.personalization.freeChars) × rules.personalization.perChar
                   : 0                             (per unit)

subtotal    = (unit + personal) × qty
qtyDiscount = subtotal × tierPercent(qty)          (e.g. 5+ → 5%, 10+ → 10%)
estimate    = roundTo(subtotal − qtyDiscount, rules.roundTo)    (e.g. nearest Rs 10)
```
Coupons and the shipping fee are applied at checkout, after this estimate.

**Delivery estimate** = `product.makingDays` + (customised ? `rules.customExtraDays` : 0) +
`ceil((qty − 1) / rules.unitsPerExtraDay)` + `rules.shippingDays` → shown as a date range
("Arrives 14–18 Dec").

### 7.2 Worked example

Name Garland, base Rs 2,000 · size L ×1.25 · complexity standard ×1.15 · milk cotton +0 ·
3 colours (2 included, +Rs 150) · text "AYESHA" (6 chars, flat Rs 300, 5 free, Rs 40/char) · qty 2
```
unit     = 2000 × 1.25 × 1.15 + 0 + 1×150 = 3025
personal = 300 + (6−5)×40 = 340
subtotal = (3025 + 340) × 2 = 6730 → no tier → estimate Rs 6,730
```

### 7.3 Configurable by admin

Everything in `rules` lives in `settings/pricing` and is edited in **Admin › Settings › Pricing**.
Per-product values (base price, size multipliers, included colours, complexity, making days) are
edited on each product. A live "test calculator" next to the rules form shows the effect before saving.

### 7.4 Integrity

The estimate is computed in the browser, so a tampered browser could save a wrong number. That is
acceptable because the price is non-binding and the owner confirms it. To make tampering obvious,
the admin order page **recomputes the estimate with the same function** from the stored selections
and shows a warning if the numbers differ.

---

## 8. Order lifecycle

```
received ──▶ confirmed ──▶ designing ──▶ making ──▶ quality_check ──▶ dispatched ──▶ delivered
   │  ▲            │
   │  └ customer may cancel only here (→ cancelled)
   └──▶ rejected (admin, with reason)         confirmed+ ──▶ cancelled (admin only)
```

* Admin moves forward one step at a time (a "skip" option exists for ready-made items that skip Designing).
* Every change is appended to `statusHistory[]` (`status`, `at`, `note`, `by`) and drives the timeline UI.
* **Final price** must be entered to move from `received` to `confirmed`.
* Ready-made stock is decremented at confirmation, not at order time, because customers cannot
  write to products. It is restored automatically if the order is rejected or cancelled after confirmation.
* Allowed transitions live in one pure function `nextStatuses(status, role)` that is unit-tested
  and mirrored in the security rules.

---

## 9. Database design (Cloud Firestore)

### 9.1 Collections

**`users/{uid}`**: customer profile (document ID = Auth UID)
```js
{ name, email, phone, address: { line1, city, province, postalCode },
  createdAt, updatedAt }          // NO role field: admin comes from custom claims only
```

**`products/{productId}`**
```js
{ name, slug, description, story: { note, hoursToMake, yarn },
  care: { wash, dry, store, notes },              // Digital Care Card
  categoryId, categoryName,                        // denormalised for listing
  occasions: ["birthday","newborn"], tags: [],
  images: [{ url, path, alt }],                    // path = Storage path ('' for demo assets)
  basePrice, compareAtPrice,
  colors: [{ name, hex, imageIndex }], includedColors, maxColors,
  sizes: [{ id: "M", label: "3–6 months", multiplier: 1 }],
  materials: ["Milk cotton"], complexity: "standard",
  availability: "in_stock" | "made_to_order" | "out_of_stock",
  stock, lowStockThreshold,
  makingDays: { min, max },
  customizable, personalization: { enabled, maxChars }, maxQty,
  featured, popularity, ratingAvg, ratingCount,
  status: "active" | "draft", isDemo,
  createdAt, updatedAt }
```

**`categories/{categoryId}`**: `{ name, slug, image, order, active, createdAt }`

**`orders/{orderId}`**
```js
{ orderCode: "RD-261205-4821", userId,
  customer: { name, email, phone },
  type: "ready" | "custom",
  productIds: [],                 // flat list, used by review rules and admin queries
  items: [{ productId, name, image, size, colors: [], qty, unitPrice, lineTotal,
            customization: { occasion, text, instructions,
                             referenceImage: { url, path } } }],
  pricing: { subtotal, discount, couponCode, shippingFee, estimatedTotal,
             finalPrice: null, priceNote, currency: "PKR", priceConfirmedAt },
  delivery: { name, phone, address, city, province, estimatedFrom, estimatedTo, trackingNo },
  payment: { method: "cod" | "whatsapp", status: "unpaid" | "paid" },
  status: "received", statusHistory: [{ status, at, note, by }],
  rejectionReason, adminNote,
  createdAt, updatedAt }
```

**`reviews/{orderId_productId}`** (ID format blocks duplicate reviews)
`{ productId, orderId, userId, userName, rating 1–5, title, text, approved: false, createdAt }`

**`wishlists/{uid}`**: `{ productIds: [], updatedAt }`

**`coupons/{CODE}`** (ID = upper-case code)
`{ type: "percent" | "fixed", value, minOrder, active, expiresAt, usageLimit, usedCount }`

**`settings/store`**: `{ name, whatsapp, email, phone, address, socials: {}, hours, shippingFee, freeShippingOver, announcement: [] }`
**`settings/pricing`**: `{ complexity: {}, materialSurcharge: {}, extraColorFee, personalization: { flat, freeChars, perChar }, qtyTiers: [{ minQty, percent }], roundTo, customExtraDays, unitsPerExtraDay, shippingDays: { min, max } }`
**`settings/catalog`**: `{ occasions: [{ id, label, blurb, image }] }`

**`newsletter/{autoId}`**: `{ email, createdAt }` (create-only)
**`messages/{autoId}`**: `{ name, email, phone, subject, message, status: "new", createdAt }` (create-only)

### 9.2 Relationships

```
users 1 ── * orders ── * items ──▶ products * ── 1 categories
users 1 ── 1 wishlists ──▶ products
orders 1 ── * reviews ──▶ products
coupons ◀── orders.pricing.couponCode
```
Order items keep a **snapshot** (name, image, price) so old orders still read correctly after a product changes.

### 9.3 Indexes (composite)

None are needed in the final build. Queries use only equality filters (for example
`orders where userId == uid`) or a sort on one field, which Firestore's automatic single-field
indexes cover. Any other sorting happens on the client, which suits a small studio's data volume, so
`firestore.indexes.json` is empty. If order volume grows into the thousands, add
`orders: userId ASC, createdAt DESC` and `orders: status ASC, createdAt DESC`, and move sorting
into the queries.

### 9.4 Storage layout

| Path | Who can write | Who can read | Limits |
|---|---|---|---|
| `products/{productId}/{file}` | admin | everyone | image/*, ≤ 5 MB |
| `categories/{file}` | admin | everyone | image/*, ≤ 5 MB |
| `references/{uid}/{uploadId}/{file}` | that user | that user + admin | image/*, ≤ 5 MB |

Demo images ship in `public/demo/` and are served by Vercel, so they use no Storage quota.

---

## 10. Security design

### 10.1 Admin role

1. The owner registers normally on the site.
2. The owner runs once, locally: `node scripts/set-admin.mjs owner@email.com`
   (uses the Firebase Admin SDK with a service-account key file that is **git-ignored**).
3. This sets the custom claim `{ admin: true }`. Rules check `request.auth.token.admin == true`.
4. Profile documents have no role field, and the rules reject any attempt to add one. **A customer cannot make themselves admin.**

> **Update after the build:** so the owner can finish setup without a terminal, owner access can
> also come from a document `admins/{uid}`, created in the Firebase console. The rules deny every
> write to `admins/` from the website (the owner may only read their own entry), and `isAdmin()` in
> both rule sets accepts the claim or that document. Tested in `tests/rules/`.

### 10.2 Firestore rules (design; written and tested in Phase 8, drafted in Phase 5)

| Collection | Read | Create | Update / Delete |
|---|---|---|---|
| `users/{uid}` | owner, admin | owner (allowed fields only) | owner (allowed fields only); admin |
| `products`, `categories` | everyone if `status == active`; admin all | admin | admin |
| `orders` | owner, admin | owner, only with `status == received`, `finalPrice == null`, own `userId`, valid shape | owner: **cancel only** while `received`; admin: everything |
| `reviews` | everyone if approved; author; admin | author, only if their order is `delivered` and its `productIds` contains the product | admin (approve/hide) |
| `wishlists/{uid}` | owner | owner | owner |
| `coupons/{code}` | single `get` by anyone signed in (no listing) | admin | admin |
| `settings/*` | everyone | admin | admin |
| `newsletter`, `messages` | admin | anyone, validated fields and sizes | admin |

Rules will be tested with the Firebase Emulator and `@firebase/rules-unit-testing`: one test per row above, including "customer tries to set admin", "customer edits someone else's order", and "customer sets their own final price".

### 10.3 Other measures

* Every form is validated client-side, and the rules re-validate types and lengths.
* Firebase App Check (reCAPTCHA) is recommended for public create-only collections (Phase 8).
* Firebase web config is public by design; secrets (the service-account key) never go into the repo or Vercel.

---

## 11. Folder structure

```
rang-o-dastakari/
├── docs/                         PHASE-1-ARCHITECTURE.md, later phase notes
├── design/                       demo-images/, contact sheet (source assets)
├── public/
│   ├── demo/                     19 demo product images (copied from design/)
│   └── favicon.svg
├── scripts/
│   ├── set-admin.mjs             assigns admin custom claim (local only)
│   └── seed-demo.mjs             seeds categories + demo products (isDemo: true) + settings
├── firestore.rules · storage.rules · firestore.indexes.json · firebase.json
├── vercel.json                   SPA rewrites + caching headers
├── .env.example                  VITE_FIREBASE_* keys
├── index.html · vite.config.js · package.json
└── src/
    ├── assets/                   logo.svg, yarn icons, patterns
    ├── components/
    │   ├── common/               Button, Input, Select, Textarea, Badge, Modal, Drawer, Spinner,
    │   │                         Skeleton, EmptyState, ErrorState, Toast, Price, Rating, Tabs,
    │   │                         ImageUploader, QuantityStepper, SectionHeading, Marquee
    │   ├── layout/               UtilityBar, Navbar, MobileMenu, Footer, PageTransition,
    │   │                         Preloader, AccountLayout, AdminLayout
    │   ├── products/             ProductCard, ProductGrid, ProductCarousel, ProductGallery,
    │   │                         FilterBar, CategoryTile, ReviewList, CareCard, StoryBlock
    │   ├── customization/        StudioStepper, ProductPicker, ColorSwatches, SizeSelector,
    │   │                         OccasionPicker, PersonalizationForm, PricePanel, StudioSummary
    │   └── orders/               StatusTimeline, StatusBadge, OrderCard, OrderItems,
    │                             PriceBreakdown, WhatsAppButton
    ├── pages/
    │   ├── Home/ Shop/ ProductDetails/ Customize/ GiftFinder/ About/ Contact/
    │   ├── Bag/ Checkout/ OrderSuccess/ NotFound/
    │   ├── Auth/                 Login, Register, ForgotPassword
    │   ├── CustomerDashboard/    Overview, Orders, OrderDetail, Wishlist, Profile
    │   └── AdminDashboard/       Overview, Orders, OrderDetail, Products, ProductForm,
    │                             Categories, Customers, CustomerDetail, Reviews, Coupons,
    │                             Analytics, Settings
    ├── context/                  AuthContext, BagContext, WishlistContext, SettingsContext
    ├── hooks/                    useProducts, useProduct, useMyOrders, useOrder, useAdminOrders,
    │                             useRecentlyViewed, useReducedMotion, useGsapReveal, useLenis
    ├── services/                 authService, productService, categoryService, orderService,
    │                             reviewService, wishlistService, couponService, settingsService,
    │                             storageService, messageService
    ├── firebase/                 config.js (initialises app, auth, db, storage)
    ├── utils/                    pricing.js, orderStatus.js, validation.js, format.js (Rs, dates),
    │                             whatsapp.js (wa.me links), slug.js, imageCompress.js, constants.js
    ├── routes/                   AppRoutes.jsx, ProtectedRoute.jsx, AdminRoute.jsx
    ├── styles/                   index.css (Tailwind v4 @theme tokens, fonts, base styles)
    ├── App.jsx
    └── main.jsx
```

---

## 12. Development plan

| Phase | Deliverable | Done when… |
|---|---|---|
| **1** ✅ | Architecture (this document), demo image set | You approve |
| **2** | Vite + Tailwind project, design tokens, fonts, logo, **all reusable components**, layout (Nav, Footer, Preloader, transitions), a `/styleguide` page showing every component | All components render on mobile, tablet and desktop, with no console errors |
| **3** | Public pages: Home (all sections + animations), Shop, Product details, Gift Finder, About, Contact, Bag. Data comes from a local demo-data adapter with the same shape as Firestore | Search, filters, sort and bag work; Lighthouse accessibility ≥ 95 |
| **4** | Customisation Studio + `pricing.js` with unit tests | Every step validates; tests for the formula pass; draft survives a reload |
| **5** | Firebase project connection, Auth (register/login/reset), Firestore services, seed script, draft rules; the demo adapter is swapped for Firestore | Products load from Firestore; login works; the demo adapter is removed |
| **6** | Orders: checkout, custom-order submission with reference upload, status engine, real-time timeline, WhatsApp links, coupons | An order placed as a customer appears for the admin; a status change appears live for the customer |
| **7** | Customer dashboard + Admin dashboard (products CRUD with uploads, orders, customers, reviews, coupons, settings, analytics) | Every admin action works end-to-end against Firestore |
| **8** | Final security rules + emulator tests, App Check, Playwright smoke tests, performance pass, Vercel deploy, owner handbook | Rules tests pass, site live on Vercel, handbook explains daily use |

At the end of each phase I will report what was completed, the files created or changed, how to run
and test, and the remaining issues, then wait for your approval.

### What I'll need from you (and when)

| When | Item |
|---|---|
| Before Phase 2 | **A GitHub repository** to push to (see "Important" below) |
| Phase 3 | Business details: WhatsApp number, email, Instagram/Facebook/TikTok links, city, the brand story in your words |
| Phase 5 | A Firebase project (I'll give click-by-click steps) and its web config. **Firebase Storage now requires the pay-as-you-go "Blaze" plan.** It has a free monthly allowance, so a small shop will most likely pay nothing, but it needs a card on file; we set a budget alert at $1 |
| Phase 5 | Run `set-admin.mjs` once on your computer (I'll give exact steps) |
| Phase 8 | A Vercel account linked to the GitHub repo |
| Before launch | Your own product photos to replace the demo set |

---

## 13. Decisions to confirm

I will go with the **recommended** option for each unless you say otherwise.

| # | Question | Recommended |
|---|---|---|
| 1 | Market & currency | Pakistan, **PKR**, COD (changeable in Settings) |
| 2 | Add a Bag (cart) for ready-made items? | **Yes** |
| 3 | Login required to place orders? | **Yes** (browsing open to all) |
| 4 | Image storage | **Firebase Storage on Blaze** with a budget alert. Alternative: Cloudinary free tier, which needs no card |
| 5 | Animation libraries (not in your original list) | **GSAP + Lenis** |
| 6 | Site language | **English UI with Urdu brand touches** (logo, marquee). A full Urdu version can come later |
| 7 | Review moderation | **Admin approves reviews** before they show |
| 8 | Hero style until real photos exist | **Image collage** (sharp), switch to full-bleed later |

## 14. Important: saving the work

This session runs in a temporary cloud container that is deleted after a period of inactivity.
**Nothing is saved permanently until it is pushed to GitHub.** Before Phase 2, please create an
empty GitHub repository (for example `rang-o-dastakari`) and tell me its name, so I can push
after each phase.

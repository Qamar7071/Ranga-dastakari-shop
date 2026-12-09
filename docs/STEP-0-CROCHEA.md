# CROCHÉA 2.1: Step 0 plan

*Imagine it. Draw it. Customize it. Crochet it.*

This is the plan before any code: architecture, folders, design tokens, data model, user flows and the hard features. It builds on the existing Rang-o-Dastakari code base (same repository, same Firebase project) and replaces the whole visual layer.

---

## 1. What carries over, what changes

| Keep (already works) | Change |
|---|---|
| Firebase config, Auth, the owner/admin check (custom claim or console-only `admins/{uid}`) | Brand: Rang-o-Dastakari → **CROCHÉA** |
| Storage upload + image compression | Every page, layout and component: rebuilt on the new design system |
| Order chat (becomes buyer ↔ seller messages) | Single shop → **marketplace** with buyers, sellers (artists) and admins |
| Pricing maths (becomes the cost calculator's base) | GSAP + Lenis → **Framer Motion** (restrained) |
| Validation, formatting, the seed script, emulator one-command run, rules tests | Order statuses → the 9 statuses in the brief |
| Cash on delivery (no fake online payment) | Gift Finder and coupons leave the UI (not in the brief) |

The pink-mauve redesign started on 7 Dec was never pushed and is replaced by this system.

---

## 2. Architecture

React + Vite (JavaScript), Tailwind v4, React Router 7, Framer Motion, Lucide icons.
Studio: **react-konva**. PDF: **jsPDF**. Optional 3D later: React Three Fiber.
Backend: Firebase Auth, Firestore, Storage, Security Rules. Hosting: Vercel.

Rule of thumb: **pages never call Firebase directly**. Pages use hooks, hooks use `services/`, and only services import Firebase.

```
src/
  app/            App.jsx, routes (public, buyer, seller, admin guards), providers
  components/
    ui/           Button, IconButton, Input, Select, Textarea, Checkbox, Radio, Chip, Badge,
                  RatingStars, Modal, Drawer, Tabs, Toast, Skeleton, EmptyState, ErrorState,
                  Pagination, Breadcrumbs, StatCard, DataTable
    layout/       SiteHeader, CategoryNav, SiteFooter, DashboardLayout, StudioLayout
  features/
    auth/         login, register (buyer or seller), role guards
    marketplace/  ProductCard, Shelf, Filters, search, product details, wishlist
    artists/      ArtistCard, artist profile, matching
    studio/       canvas, tools, layers, sketch cleanup, export
    patterns/     grid generator, instructions, PDF
    builder/      product builder, live preview, cost calculator
    orders/       design-to-order flow, quotes, tracking, chat
    community/    remix, challenges
    yarn/         yarn exchange
    learn/        playground, lessons, quizzes, crochet history timeline
    dashboards/   buyer, seller, admin
  services/       one file per collection (all Firebase calls)
  hooks/  context/  utils/  firebase/
```

---

## 3. Design system (from the brief)

| Token | Value | Use |
|---|---|---|
| `ivory` | #FBF7F0 | page background |
| `cream` | #F3EBDD | sections, cards on ivory |
| `chocolate` | #3B2A20 | text, primary buttons |
| `terracotta` / `-dark` | #C2674A / #A8523A | main accent, links, key CTAs / hover |
| `sage` | #8FA68A | secondary accent, success, eco badges |
| `line` | #E6DCCB | borders |
| `muted` | #7A6A5E | secondary text |
| status | soft amber, red, green, blue | order status chips only |

- **Type:** Fraunces (headings) + Inter (body/UI). Scale 56/48 display, 40 H1, 30 H2, 22 H3, 16 body, 14 small.
- **Shape:** cards 16–20px radius, pill primary buttons, 12px inputs, soft shadow `0 4px 20px rgba(59,42,32,.06)`, 8px grid, 80–120px section padding.
- **Contrast check (WCAG AA, measured):**
  - terracotta #C2674A on ivory is 3.7:1, and white text on it is 3.9:1. Both are below 4.5:1, so #C2674A is used for icons, large headings, tints and borders, not for small text.
  - Small links and terracotta CTA buttons use **terracotta-dark #A8523A**: 5.0:1 on ivory, and white text on it is 5.3:1. The hover is #8F4430.
  - muted #7A6A5E passes on ivory and white (4.9:1) but fails on cream (4.4:1), so the token is darkened slightly to **#716156** (5.5:1 on ivory, 5.0:1 on cream).
  - sage #8FA68A is 2.5:1 on ivory, so it is a fill only, with chocolate text on it (5.2:1).
- **Motion:** fade/slide-up on enter, hover lift, drawer/modal transitions. Off with `prefers-reduced-motion`.

---

## 4. Firestore schema

Every document has `createdAt`, `updatedAt`, and `ownerId` / `status` where relevant.

| Collection | Key fields |
|---|---|
| `users/{uid}` | name, email, role `buyer`·`seller` (set once at sign-up, never editable), phone, address |
| `admins/{uid}` | console-only, no client writes (existing) |
| `artistProfiles/{uid}` | displayName, slug, bio, story, avatar, banner, city, specializations[], categories[], priceMin/Max, deliveryDays, availability, rates {yarnPerGram, hourly}, ratingAvg/Count, completedOrders, status `pending`·`approved`·`suspended` |
| `categories/{id}` | name, slug, image, order |
| `products/{id}` | ownerId, sellerName, title, slug, description, images[], categoryId, price, options {colors, sizes, components, accessories, personalization}, materials, deliveryDays, customizable, stock, status `draft`·`active`·`archived`, ratingAvg/Count |
| `designs/{id}` | ownerId, title, scene (shape JSON), thumbnail, visibility `private`·`public`, remixOf {designId, ownerId, ownerName}, likeCount, version |
| `designs/{id}/versions/{v}` | saved snapshots |
| `patterns/{id}` | ownerId, designId, cols, rows, palette[], cells (run-length string), notes |
| `orders/{id}` | buyerId, sellerId, type `product`·`custom`·`design`, items / designId, options, estimate, quote {price, deliveryDays}, status, timeline[], attachments[], shipping, payment `cod` |
| `orders/{id}/messages/{m}` | existing chat, now buyer ↔ seller |
| `reviews/{id}` | productId, sellerId, buyerId, orderId, rating, text, status |
| `wishlists/{uid}` | productIds[] |
| `remixes/{id}` | originalId, remixId, originalOwnerId, remixOwnerId |
| `challenges/{id}` | title, theme, rules, startsAt, endsAt, status, winners[] |
| `challengeSubmissions/{id}` + `/votes/{uid}` | challengeId, designId, ownerId, voteCount (one vote per user: doc id = uid) |
| `yarnListings/{id}` | ownerId, images, colour, fibre, weight, quantity, condition, city, mode `sell`·`exchange`·`donate`, price, status |
| `learningLessons/{id}`, `learningProgress/{uid}` | lessons, quiz answers, completed ids, badges |
| `reports/{id}` | reporterId, targetType, targetId, reason, status |

**Rules in one line each:** a user can never write `role` after creation or touch `admins/`; only approved sellers create products, and only their own; a seller sees and updates only orders where `sellerId == uid`, and only along allowed status steps; buyers see only their own orders and designs; one vote per user per submission; field types and required fields are validated.

**Order statuses:** Pending → Accepted → Materials Selected → In Progress → Quality Checking → Ready for Delivery → Delivered → Completed, plus Cancelled.

---

## 5. User flows

- **Buyer:** browse → product → customise (builder, live estimate) → order (cash on delivery) → track → review.
- **Design to order:** Studio → save design → (optional) pattern → match an artist → send → artist quotes price and days → buyer confirms → artist updates progress → buyer tracks.
- **Seller:** sign up as seller → profile is *pending* → admin approves → add products, set rates → handle orders and quotes.
- **Admin:** approve sellers, categories, users, reports and moderation, challenges, learning content.

---

## 6. Hard features: realistic approach

| Feature | Approach | Honest limit |
|---|---|---|
| **Canvas editor** | react-konva; the design is a JSON list of shapes (type, props, layer, locked, hidden); undo/redo = capped snapshot history; zoom/pan on the stage; keyboard shortcuts | — |
| **Export** | PNG from the stage at 2×; SVG written by our own serializer from the shape JSON (Konva has no SVG export) | brush strokes export as paths |
| **Sketch cleanup** | Ramer–Douglas–Peucker to simplify, Chaikin to smooth; recognise circle, ellipse, rectangle, triangle, star and heart with the **$1 Unistroke Recognizer** (template matching, rule-based) plus geometric checks; the user accepts or undoes each conversion | only simple closed shapes are recognised |
| **Pattern generator** | draw the design off-screen at grid size (20–80 cells), map each cell to the nearest yarn colour in a small palette (CIELAB distance), run-length each row → “Row 4: 6 terracotta, 3 ivory…”, stitch counts, printable PDF with jsPDF | flat 2D colourwork only; no 3D or advanced stitches |
| **Live preview (M4)** | layered 2D preview: product illustration with recolourable SVG layers | real 3D only in Phase 7, if time allows, and only if it is real |
| **Cost calculator** | yarn grams × rate + hours × hourly rate + accessories + delivery; sellers set their own rates | always labelled *estimate* |
| **Artist matching** | weighted score: category, specialization, budget, delivery days, rating, availability; each result lists *why* it matched | rule-based, no AI |
| **Images** | free-licence photos (Unsplash/Pexels) saved in `public/`, or yarn-texture placeholders; never hotlinked | the existing photos in `public/demo` stay only if they are yours to use |

---

## 7. Phase 1 scope (next)

Design tokens + fonts, the `components/ui` library, new SiteHeader (search with category dropdown) + CategoryNav + SiteFooter, new Home page, register as buyer or seller, roles in Firestore rules (with tests), protected routes, empty-shell Buyer / Seller / Admin dashboards. Existing shop pages keep working underneath, on the new tokens, until each is rebuilt in its own phase.

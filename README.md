# Rang-o-Dastakari

**One owner's handmade crochet shop.**
*"Handmade with love, designed by you."*

Only the shop owner sells. Customers shop handmade crochet or customize a piece and see an
estimated price before they order. Orders follow a step-by-step workflow that the owner runs from
an admin dashboard. Built with React, Vite, Tailwind CSS and
Firebase (Auth, Firestore, Storage), and deployable to Vercel.

The site is being rebuilt in phases (see `docs/STEP-0-CROCHEA.md`; the plan was first written for
a multi-seller marketplace under the working name CROCHÉA, and is now a single shop).
- **Phase 1 (done):** the new design system, home page, header and footer, customer sign-up, and
  the customer and owner dashboards.
- **Phase 2 (done):** the shop with filters, product pages, live product changes and the wishlist.

Some screenshots below still show the earlier design.

![Home page](docs/screenshots/01-home.jpg)

| | |
|---|---|
| ![Customisation Studio](docs/screenshots/04-studio.jpg) | ![Admin analytics](docs/screenshots/08-admin-analytics.jpg) |
| ![Admin order accept](docs/screenshots/09-admin-order-accept.jpg) | ![Customer order timeline](docs/screenshots/11-customer-order-timeline.jpg) |

More screenshots, including mobile, are in [`docs/screenshots/`](docs/screenshots). The full design
and architecture write-up is in [`docs/PHASE-1-ARCHITECTURE.md`](docs/PHASE-1-ARCHITECTURE.md).

> **Roman Urdu guide:** step-by-step setup in VS Code, owner login, phone use and going live:
> [`docs/GUIDE-ROMAN-URDU.md`](docs/GUIDE-ROMAN-URDU.md).

---

## Contents

1. [Features](#features)
2. [Tech stack](#tech-stack)
3. [Run it locally (no Firebase account needed)](#run-it-locally-no-firebase-account-needed)
4. [Use it from your phone](#use-it-from-your-phone)
5. [Tests](#tests)
6. [Go live: your own Firebase project](#go-live-your-own-firebase-project)
7. [Deploy to Vercel](#deploy-to-vercel)
8. [Owner handbook](#owner-handbook)
9. [Changing colours](#changing-colours)
10. [Security model](#security-model)
11. [What this project does not do](#what-this-project-does-not-do)
12. [Project structure](#project-structure)

---

## Features

### For customers
- **Home**: hero, collections, trending and customizable shelves, "How it works", new pieces,
  approved reviews and a custom-order section. Gentle reveal animations switch off when the
  device asks for reduced motion.
- **Shop** (`/shop`):
  - Filters: category, price range, dispatch time, rating and "customizable only". On phones
    they open in a drawer.
  - Sorting, a result count, removable filter chips and "Show more" (24 at a time).
  - Filters are kept in the URL, so results can be shared.
  - Cards show the rating, a "Ready to ship" or "Made in 3–6 days" badge, and low-stock and
    sold-out badges.
  - Everything is live: when the owner changes a price, photo, description or availability, or
    hides a product, open pages update without a reload.
- **Product page**:
  - Gallery with thumbnails and colour swatches that switch photos, and a size picker.
  - Live price, quantity, and an estimated arrival date.
  - Approved reviews.
  - Related pieces from the same category and "Recently viewed".
- **Customisation Studio** (the main feature), a five-step designer:
  1. Product
  2. Colours, size and material
  3. Quantity and occasion
  4. Personalise: name or text, a reference photo, and instructions
  5. Review
  
  A running estimate with a full breakdown and the expected delivery dates sits beside the steps.
  The draft survives a reload. The preview is the product photo, switched to the matching colour
  photo where one exists. Otherwise it says plainly "Photo shows the original colours", so it is
  **never** presented as a live 3D render.
- **Gift Finder**: pick an occasion and a budget, and get matching pieces.
- **Bag and checkout**: coupons, a delivery fee with a free-delivery threshold, address
  prefilled from the profile, and a choice of **part advance (Easypaisa or bank transfer), rest on
  delivery** or **cash on delivery**, as the owner sets it. No money moves through the website (see
  [What this project does not do](#what-this-project-does-not-do)).
- **Reference photo**: in the Studio a customer can attach a photo of how they want the piece.
  Every sample product can be customised. If Firebase Storage is not set up yet, a small copy of the
  photo is kept inside the order instead, so the order still goes through.
- **Customer dashboard**:
  - Orders with a live status timeline.
  - **Messages** with the studio on each order (colours, size, delivery), with a "New reply"
    badge when the studio answers.
  - The final price, once the studio confirms it.
  - **Payment** box: once the price is confirmed it shows the exact advance, the shop's Easypaisa
    number or bank account (with Copy buttons) and a field for the **transaction ID**. The status
    then reads "Advance sent, being checked" until the owner marks it received.
  - Cancel while the order is still "Received".
  - Reviews of delivered items.
  - Wishlist (prices and availability are live; pieces the owner has hidden are counted, with a
    button to remove them) and profile.
- **About** and **Contact** (the message goes to the admin inbox), plus a newsletter signup.

### For the studio owner (admin)
- **Owner login** at `/admin/login` (also linked as "Owner login" in the footer). Works on any
  phone, tablet or computer, and the dashboard can be added to the home screen like an app.
  Customer accounts are turned away: access comes only from the owner list (see
  [Security model](#security-model)).
- **Works on a phone**: a slide-out menu, and orders and products shown as cards on small screens.
- **Messages**: a live chat with the customer on every order. New messages show as a badge on
  the Orders menu, a count in the browser tab, a banner on the Overview and an "Unread messages"
  filter.
- **Overview**: order counts (orders waiting to be accepted are highlighted), total sales,
  recent orders, popular products and low-stock alerts, all updating live.
- **Orders**: filter by status, accept with a final price or reject with a reason, then move the
  order through the seven steps:
  1. Order received
  2. Confirmed
  3. Designing
  4. Making
  5. Quality check
  6. Dispatched
  7. Delivered
  
  Cancelled is the alternative ending. Accepting reserves stock and counts coupon use in one
  transaction; cancelling puts the stock back. One click opens WhatsApp with a ready message for
  the customer.
- **Products**: create, edit and delete; photo upload and reordering; colours linked to photos;
  sizes with price multipliers; stock; featured; and customisable or not. Changes show in the
  shop straight away.
- **Categories**, **Customers** (with order history and CSV export), **Reviews** (approve or
  hide), **Coupons** (percent or fixed, minimum order, usage limit, expiry), and **Inbox**
  (contact messages plus a newsletter list with CSV export).
- **Analytics**: monthly revenue and order charts, average order value, order status breakdown,
  and popular products, over 6 or 12 months. Every chart has a table view.
- **Settings**:
  - Store details (WhatsApp, email, phone, address, socials, delivery fee and free-delivery
    threshold, announcement bar).
  - The **pricing rules** behind every estimate, with a test calculator.
  - Gift occasions.

| | |
|---|---|
| ![Owner login](docs/screenshots/18-owner-login.jpg) | ![Order messages, owner side](docs/screenshots/19-admin-order-chat.jpg) |
| ![Order messages, customer side](docs/screenshots/20-customer-order-chat.jpg) | |

---

## Tech stack

| Area | Choice |
|---|---|
| Frontend | React 19, Vite 8, React Router 7, Tailwind CSS v4 |
| Backend | Firebase Authentication (email + password), Cloud Firestore, Firebase Storage. No custom server. |
| Animation | GSAP (ScrollTrigger, SplitText) and Lenis |
| Charts and icons | Recharts (admin only, loaded on demand), Lucide React |
| Tests | Vitest (pricing and order logic), Firebase Emulator Suite with `@firebase/rules-unit-testing` (security rules) |
| Hosting | Vercel for the site; Firebase for data, logins and files |

Requirements:
- **Node.js 20.19+ or 22.12+**.
- **Java 21+**, needed only for the Firebase emulators.

---

## Run it locally (no Firebase account needed)

The Firebase Emulator Suite runs Auth, Firestore and Storage on your computer, with sample data and
two test accounts. Nothing touches a real Firebase project.

**You need:**
- **Node.js 20 or newer** (the LTS version from https://nodejs.org).
- **Java 21 or newer** for the emulators ("Temurin 21 (LTS)" from https://adoptium.net).
- **VS Code** (optional, recommended).

### One command

```bash
npm install
```
```bash
npm run local
```

This starts the emulators, loads the sample data on the first run, and starts the site. When it
is ready it prints:

```
  Website        http://localhost:5173
  Owner login    http://localhost:5173/admin/login
```

Press **Ctrl+C** to stop. Everything you add (products, orders, messages, settings) is saved in
`emulator-data/` and loaded again next time. Delete that folder to start fresh with the sample data.

In VS Code you can also use **Terminal → Run Task… → Start website (this computer)**.

| Test account | Email | Password |
|---|---|---|
| Owner (admin) | `admin@rangodastakari.test` | `Admin#12345` |
| Customer | `customer@rangodastakari.test` | `Customer#12345` |

These accounts exist only in the local emulator, never in your real Firebase project.

Sample coupon: **WELCOME10** (10% off orders over Rs 2,000). The emulator dashboard (to look at
the raw data) is at http://localhost:4000.

### Step by step (the same thing, by hand)

```bash
npm install
```

In terminal 1, start the emulators and keep them running:

```bash
npm run emulators
```

In terminal 2, load the sample catalogue, test users, sample orders and a coupon:

```bash
npm run seed:emulator
```

Then start the site against the emulators:

```bash
npm run dev:emulator
```

Open http://localhost:5173. Started this way, the emulators keep data only while they run. After a
restart, run `npm run seed:emulator` again. Use `npm run seed:emulator -- --force` to overwrite the
sample data while they are running.

---

## Use it from your phone

**While testing (same Wi-Fi):**

```bash
npm run local:phone
```

It also prints an address such as `http://192.168.1.5:5173`. Open that on a phone or tablet that is
on the **same Wi-Fi** as the computer, and use `/admin/login` on it for the owner dashboard. If
Windows asks whether to allow Node.js or Java on the network, choose **Private networks** and
**Allow**. The computer must stay on with the command running.

**Once the site is live** (see [Go live](#go-live-your-own-firebase-project) and
[Deploy to Vercel](#deploy-to-vercel)), it works from any device, anywhere:

1. On your phone, open `https://YOUR-SITE.vercel.app/admin/login` and log in with your owner
   account.
2. In the browser menu choose **Add to Home screen** (Android: Chrome menu; iPhone: Safari's Share
   button). It opens straight to the dashboard, named "R-o-D Studio".
3. Accept orders, reply to customers, change prices and add products from there. Changes appear
   for customers immediately.

<p>
  <img src="docs/screenshots/21-mobile-admin-orders.jpg" width="260" alt="Owner orders list on a phone">
  <img src="docs/screenshots/22-mobile-admin-chat.jpg" width="260" alt="Order messages on a phone">
</p>

---

## Tests

```bash
npm test
```

This runs 55 unit tests: the price estimator (including the worked example that comes to Rs
6,730), coupons, delivery fees, WhatsApp links, the order status rules, analytics, the shop filters,
the payment plans, and the new-order email function (`tests/api`).

```bash
npm run test:rules
```

This runs 42 Firestore and Storage security-rule tests. It starts its own emulators, so **stop
`npm run emulators` first**. The tests clear the emulator database, so never point them at the
emulators that hold your dev data.

```bash
npm run build
```

This builds the production bundle into `dist/`.

---

## Go live: your own Firebase project

You need to do this once, on your own computer.

### 1. Create the project
1. Go to https://console.firebase.google.com and click **Add project**.
2. Open **Build → Authentication → Get started** and enable **Email/Password**.
3. Open **Build → Firestore Database → Create database**, choose a region near your customers
   (for Pakistan, `asia-south1` Mumbai is closest), and start in **production mode**.
4. Open **Build → Storage → Get started**. Storage needs the pay-as-you-go **Blaze** plan. It has
   a free monthly allowance, so a small shop usually pays nothing, but a card must be on file. Set
   a **budget alert** (for example $1) in Google Cloud Billing. You can skip this step at first: the
   site runs on the free plan with the sample photos, and customers' reference photos are then
   kept as a small copy inside the order. Uploading your own product photos needs Storage.
5. Open **Project settings → General → Your apps**, add a **Web app**, and copy its config.

### 2. Connect the site
```bash
cp .env.example .env.local
```
Paste the web-app config into `.env.local`. These values identify your project and are public by
design; they are not secrets. Keep `VITE_USE_EMULATORS=false`.

### 3. Publish the security rules

**In the browser (no terminal needed):**
1. Open `firestore.rules` from this project (on GitHub: open the file, then **Copy raw file**).
2. In Firebase, open **Firestore Database → Rules**, select everything in the editor, paste, and
   click **Publish**.
3. Later, once Storage is turned on, do the same with `storage.rules` in **Storage → Rules**. If
   Firebase asks to give Storage permission to read Firestore, allow it (the Storage rules check the
   same owner list).

**Or from your computer:**
```bash
npx firebase login
```
```bash
npm run deploy:rules -- --project YOUR-PROJECT-ID
```

Not on the Blaze plan yet, so Storage is not set up? Publish only the database rules for now, and
run the command above later, once Storage is turned on:

```bash
npm run deploy:firestore -- --project YOUR-PROJECT-ID
```

### 4. Load the starter catalogue (optional)
You can skip this: the site works with no products yet, and you add your own categories and
products in the dashboard.

The easiest way to show how the shop looks: sign in as the owner and press **Admin → Products →
Add sample products**. It adds the six categories and the 19 **sample** products (each with 5
colours) in one click, from the browser. They carry a "Sample" badge, and **Remove demo data**
takes them away again.

On 13 of the sample products, picking a colour switches the photo. The first photo is the real one.
The others are the same photo recoloured on a computer (`public/demo/<name>-<colour>.webp`). They are
marked `preview: true`, and the site labels them **"Colour preview · digitally recoloured"**. The
other 6 products have one photo, with the note "The photos show the original colours". If you added
the sample products before this change, press **Remove demo data** and then **Add sample products**
again to get the new photos. For your own products, link a colour to a real photo in the product
editor ("Shown in photo …").

Or, from your computer:
1. In **Project settings → Service accounts**, click **Generate new private key** and save the file
   in the project folder as `service-account.json`.
2. Run:
   ```bash
   npm run seed -- --key ./service-account.json
   ```

This adds the six categories, the 19 **sample** products and the default settings. On a real
project the script **never** creates test users, fake orders or fake reviews. Sample products
carry a "Sample" badge so they are never mistaken for real stock.

> **Never commit `service-account.json` or share it.** It gives full control of your Firebase
> project. `.gitignore` already excludes it. Delete it from your computer when you are done, or
> keep it somewhere safe.

### 5. Make yourself the admin
First create your own account on the live site at `/register` (or `npm run dev` and
http://localhost:5173/register). Then choose one way:

**In the browser (no terminal needed):**
1. Firebase → **Authentication → Users**: copy your account's **User UID**.
2. Firebase → **Firestore Database → Data → + Start collection**. Collection ID: `admins`.
3. Document ID: paste your User UID. Add one field: `role` (string) = `owner`. Click **Save**.
4. Open `/admin/login` and log in (or press **Refresh access** on `/admin`).

To remove someone's owner access, delete their document in `admins`.

**Or from your computer:**
```bash
npm run set-admin -- you@example.com --key ./service-account.json
```
Then sign out and back in at `/admin/login`. To remove access, run the same command with
`--revoke`.

Either way, an **Admin** link appears in the bar at the top of the site, and the account icon opens
the dashboard.

---

## Deploy to Vercel

1. Push this project to your GitHub repository.
2. On https://vercel.com, click **Add New → Project** and import the repository. Vercel detects
   Vite, so there is nothing to change.
3. Under **Environment Variables**, add the six `VITE_FIREBASE_*` values from `.env.local`, and
   `VITE_USE_EMULATORS=false`.
4. Click **Deploy**. Already deployed before adding the variables (the site shows "Connect Firebase
   to continue")? Open **Deployments**, click **⋯** on the latest one and choose **Redeploy**. The
   values are built into the site, so a change needs a new deployment.
5. In Firebase, open **Authentication → Settings → Authorised domains** and add your Vercel domain
   (for example `rang-o-dastakari.vercel.app`) and any custom domain. Password-reset emails and
   logins need this.

`vercel.json` already sends every route except `/api/…` to the app (so links like `/shop` work on
refresh) and caches built files for a long time.

### Order email alerts (optional)

The owner can get an email the moment an order is placed, with the customer, items, estimated total
and a link to the order. Turn on notifications for the email app (for example Gmail) on your phone
and it works as a phone alert.

1. Create a free account at https://resend.com **with the email address that should get the alerts**.
   Until you verify your own domain in Resend, it only delivers to that address, which is all this
   needs.
2. In Resend, open **API Keys → Create API key** and copy it.
3. In Vercel, open **Settings → Environment Variables** and add:
   - `RESEND_API_KEY`: the key (mark it **Sensitive**; never name it `VITE_…`, which would put it in
     the website code)
   - `ORDER_ALERT_EMAIL`: the same email address (several can be separated by commas once your
     domain is verified)
   - optional `ORDER_ALERT_FROM`, after verifying a domain, for example `Shop <orders@yourdomain.com>`
4. **Redeploy**, then open **Admin → Settings → Order alerts → Send a test email**.

How it is protected: after an order is placed, the browser calls the Vercel function
`api/order-alert.js` with the customer's own Firebase sign-in token. The function reads the order
from Firestore **with that token**, so the security rules decide: only the customer who placed it
can read it, a fake token is refused, and only an order placed in the last 15 minutes and still
"Order Received" is announced. The test email works only for the owner account. Code and tests:
`api/_lib/orderAlert.js`, `tests/api/orderAlert.test.js`.

---

## Owner handbook

### Before launch
1. **Settings → Store**: fill in your **WhatsApp number** (every WhatsApp button uses it), email,
   phone, address, city, Instagram, Facebook and TikTok links, the delivery fee, the free-delivery
   threshold and the announcement bar text.
2. **Settings → Pricing rules**: check the complexity multipliers, material surcharges, the
   extra-colour fee, name and text charges, quantity discounts, rounding and lead times. Try a few
   designs in the test calculator on the right before saving. Each product's base price and size
   multipliers are set on the product itself.
3. **Products**: add your own pieces with your own photos. Square photos, at least 1200 px wide,
   look best.
4. **Products → Remove demo data**: deletes every sample product, sample review and sample
   coupon in one go, and takes the sample photos off the sample categories. Your own products,
   categories and orders are not touched. The sample photos in `public/demo/` are small placeholders
   cut from inspiration screenshots. No page uses them on its own: the About page, the sign-in
   pages, the collection tiles and the custom-order band all take their photos from your products,
   so once the demo data is gone the site shows only your own pictures.
5. **Settings → Payments**: the advance share (50% by default; 0 means no advance), whether full
   cash on delivery is also allowed, and your **Easypaisa** number and/or **bank account** (bank,
   title, account number or IBAN). The advance option appears at checkout only once at least one
   account is filled in; until then customers see cash on delivery only. These details are shown
   to customers on their order page, so use the account you want paid into.
6. **Coupons**: create a welcome code if you want one.

### Daily work
1. A new order arrives as **Received**; the Orders menu shows a count. Open it, look at the design,
   colours, size and any reference photo. If anything is unclear, ask in **Messages** on the order
   page (the customer sees it on their order page and can reply), or use the WhatsApp button.
2. **Accept** it with the **final price** (the customer saw only an estimate), or **Reject** it with
   a short reason.
3. Move it forward as you work: Designing → Making → Quality check → Dispatched → Delivered, with
   the "Move to …" button in **Update status** on the order page. The customer sees every change
   live on their order page.
4. **Payment** box on the order page. With the advance plan, the customer sees how much to send
   once you accept the price, sends it from their own app and types the transaction ID. Orders
   waiting for you show under the **Payments to check** filter. Find that transaction ID in your
   Easypaisa or banking app, then press **Advance received**. After delivery, press **Mark fully
   paid**. For cash on delivery there is just **Mark fully paid**. **Undo** steps back if you
   pressed the wrong one.
5. After delivery, the customer can leave a review. Approve it in **Reviews** to show it on the
   product page.

### Add or edit a product
1. Open **Admin → Products**. Click **+ New product** to add one, or the pencil icon to edit one.
2. Fill in the sections:
   - **Basics**: name (the URL slug fills itself in), category, description, and status. Choose
     **Active** to show it in the shop or **Draft** to keep it hidden.
   - **Photos**: the first photo is the main one. Use the arrows to reorder.
   - **Colours**: link a colour to a photo so the gallery switches to it.
   - **Sizes**: each size has a price multiplier: 1 = base price, 1.25 = 25% more, 0.85 = 15% less.
   - **Pricing**: the base price, an optional compare-at price (shown crossed out, for sales),
     complexity and materials.
   - **Availability**: in stock (with a stock count), made to order, or out of stock.
   - **Handmade story & care card**, **Customisation** and **Occasions & tags**.
3. The line under the title, "Shown price on the site", updates as you type. Click **Save
   product**. The shop, product page, Studio and bag use the new price straight away.

To change prices for every product at once (material surcharges, extra-colour fee, name charges,
quantity discounts), use **Settings → Pricing rules**. New categories are added in **Categories**.

| | |
|---|---|
| ![Products list](docs/screenshots/15-admin-products.jpg) | ![Product pricing](docs/screenshots/17-admin-product-pricing.jpg) |

### Estimates vs final price
The estimator follows the rules in **Settings → Pricing rules**. Customers always see an
**estimate**, and the checkout says so. You confirm the real price when you accept the order, and
that is the price the customer pays.

---

## Changing colours

Every colour, font size, corner radius and shadow comes from **one file: `src/styles/index.css`**,
in the `@theme` block at the top. Change a value there and the whole site follows.

```css
@theme {
  --color-ivory: #FBF7F0;           /* page background */
  --color-cream: #F3EBDD;           /* panels, image beds, footer */
  --color-chocolate: #3B2A20;       /* MAIN colour: text, headings, dark buttons */
  --color-terracotta: #C2674A;      /* accent for icons, large text and tints only */
  --color-terracotta-dark: #A8523A; /* accent buttons and small links (readable on ivory) */
  --color-terracotta-deep: #8F4430; /* accent hover */
  --color-sage: #8FA68A;            /* calm fills, always with chocolate text */
  --color-line: #E6DCCB;            /* borders and dividers */
  --color-muted: #716156;           /* secondary text */
}
```

Fonts: **Fraunces** for headings and **Inter** for text, loaded from `@fontsource-variable` in
`src/main.jsx` (no Google Fonts request).

### Steps in VS Code
1. Press **Ctrl+P** (Cmd+P on Mac), type `index.css`, and open `src/styles/index.css`.
2. Change a hex value. VS Code shows a small colour square next to each value; click it for a
   colour picker.
3. Save (**Ctrl+S**). If the site is running, the browser updates straight away.

### Keep text readable
Check a new colour at https://webaim.org/resources/contrastchecker/ against `#FBF7F0` (ivory):
aim for **4.5 or more** for normal text. That is why small links and accent buttons use
`--color-terracotta-dark`: plain terracotta is only 3.7 on ivory, so it is kept for icons, large
headings and tinted fills.

### Files that are not automatic
- `public/favicon.svg` (the browser-tab icon) has its colours written inside it. The home-screen
  icons in `public/icons/` are PNG pictures; recreate them if you change the main colours.
- `index.html` has `<meta name="theme-color" content="#FBF7F0">`, the colour of the phone's
  browser bar, and `public/*.webmanifest` repeat it.

---

## Security model

- **Owner (admin) access** comes from either a Firebase custom claim (`admin: true`, set by
  `scripts/set-admin.mjs`) or a document `admins/{uid}` created in the Firebase console. The rules
  refuse every write to `admins/` from the website, so no customer can add themselves.
- The custom claim is set only by `scripts/set-admin.mjs` on a
  trusted computer with the Admin SDK. It is **not** a field in the user's profile, so no one can
  make themselves admin from the website.
- **One seller: the owner.** Every account made on the website is a customer account. A profile
  holds only name, email, phone and address, and the rules refuse any other field (such as a
  `role`), so nobody can give themselves seller or admin rights by editing their profile.
- **Products** can be added, edited and removed only by the owner. The public can read live
  products only; drafts are visible to the owner.
- **Firestore rules** (`firestore.rules`) let:
  - customers create orders only in the "Received" state, with no final price and unpaid;
  - customers cancel only their own orders, and only while the order is still "Received";
  - customers edit only their own name, phone and address;
  - customers review only products from their own delivered orders, with every review starting
    hidden;
  - order messages be read only by that order's customer and the admin; a customer can write
    only as "customer" on their own orders, only the admin can write as the studio, and nobody
    can edit a sent message;
  - only admins change order prices and status, coupons and settings, and any product.

  Everything else is denied.
- **The owner login page** (`/admin/login`) checks owner access after signing in and signs a
  customer account straight back out. The dashboard routes check it again, and the rules check it
  on every read and write, so hiding or changing the page cannot unlock anything.
- **Storage rules** (`storage.rules`) limit uploads to images under 5 MB. Product photos are
  admin-only. Customer
  reference photos can be read only by that customer and the admin.
- Both rule sets are covered by `npm run test:rules`.

---

## What this project does not do

- **No payment gateway.** The website never takes money. For the advance, the customer pays from
  their own Easypaisa or banking app and types the transaction ID; the website does **not** check
  it with Easypaisa or the bank. The owner checks it in their own app and marks it received by
  hand. The security rules let a customer only *report* a transaction ID (after the price is
  confirmed), never mark anything as paid, and the advance share must match the owner's setting.
  Automatic checking or card payments need a merchant account with a real gateway (for example
  Easypaisa merchant, JazzCash, Safepay or PayFast) plus a server to verify payments; none of that
  is simulated.
- **WhatsApp is click-to-chat** (`wa.me` links with a prefilled message). A person presses Send;
  nothing is automated.
- **No live 3D preview.** The Studio shows the product photo with the chosen options listed beside
  it.
- **Customers get no emails** about order updates; they see them live on their order page. The
  owner does get an email for each new order once **Order email alerts** are set up.
- **No push notifications from the site itself.** New orders and messages show in the dashboard
  (menu badge, tab count, Overview banner) while it is open; for a phone alert when it is closed,
  use the new-order email with your email app's notifications. New chat messages are not emailed.
- **Order messages are text only.** No photo attachments in the chat; customers attach a
  reference photo when they design the order, and anything else can go on WhatsApp.
- **Firebase App Check** is not configured. It is recommended once the site is live (Firebase
  console → App Check → reCAPTCHA Enterprise), to stop other sites from using your Firebase
  project.

---

## Project structure

```
├── .vscode/                 "Run Task" entries and the recommended Tailwind extension
├── docs/                    architecture write-up, Roman Urdu guide and screenshots
├── public/demo/             sample product photos (placeholders, replace before launch)
├── public/icons/            home-screen icons; *.webmanifest for the shop and the owner app
├── scripts/
│   ├── local.mjs            npm run local: emulators + sample data + site in one command
│   ├── demo-data.mjs        sample categories, products and reviews
│   ├── seed.mjs             loads the catalogue (emulator or real project)
│   └── set-admin.mjs        grants or revokes the admin claim
├── src/
│   ├── components/          admin, common, customization, layout, orders, products
│   ├── context/             auth, bag, catalogue, settings, toast, wishlist
│   ├── firebase/config.js   Firebase app, Auth and Firestore (Storage loads on demand)
│   ├── hooks/               motion, forms, async loading, orders, recently viewed
│   ├── pages/               one folder per page, public, customer and admin
│   ├── routes/              routes and login and admin guards
│   ├── services/            all Firestore and Storage reads and writes
│   └── utils/               pricing engine, order statuses, formatting, WhatsApp links
├── tests/rules/             security-rule tests
├── firestore.rules          database security rules
├── storage.rules            file upload rules
└── firebase.json            emulator and deploy configuration
```

---

Inspiration: the layout rhythm of nike.com and premium motion sites on Awwwards. Only the
structure is borrowed. All branding, text and code are original to Rang-o-Dastakari.

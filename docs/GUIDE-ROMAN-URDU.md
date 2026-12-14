# Rang-o-Dastakari: mukammal guide (Roman Urdu)

Is guide mein sab kuch qadam ba qadam hai:

1. Computer par zaroori programs install karna
2. Project VS Code mein kholna aur chalana
3. Ek taraf website, doosri taraf owner (admin) dashboard
4. Phone se chalana
5. Owner ka rozana kaam: order accept karna, customer se baat, price aur products badalna
6. Website live karna, taake har device se, har jagah se chale
7. Masle aur un ka hal

Mukammal technical details English mein [`README.md`](../README.md) mein hain.

---

## 1. Pehle ye install karein (sirf ek dafa)

| Program | Kahan se | Note |
|---|---|---|
| **Node.js** (LTS) | https://nodejs.org → bara "LTS" button | Install mein sab "Next" theek hai |
| **Java 21** | https://adoptium.net → "Temurin 21 (LTS)" → Windows `.msi` | Install ke dauran **"Add to PATH"** aur **"Set JAVA_HOME"** on rakhein |
| **VS Code** | https://code.visualstudio.com | |

Java is liye chahiye ke local Firebase (database aur login) aap ke computer par chalta hai.

**Check karein:** VS Code kholein → upar menu **Terminal → New Terminal**, phir ye likhein:

```bash
node -v
```
```bash
java -version
```

Node `v20` ya us se upar, aur Java `21` ya us se upar hona chahiye. Agar "not recognized" aaye to
VS Code band kar ke dobara kholein (install ke baad zaroori hai).

---

## 2. Project VS Code mein kholna aur chalana

1. Zip file par right-click → **Extract All** (misal: `Documents\rang-o-dastakari`).
2. VS Code → **File → Open Folder** → wohi folder chunein.
3. "Do you trust the authors?" aaye to **Yes, I trust**.
4. Neeche kone mein Tailwind extension ka mashwara aaye to **Install** kar lein (zaroori nahi, magar
   rang aur classes likhne mein madad karta hai).
5. **Terminal → New Terminal** kholein aur pehli dafa ye chalayein (1 se 3 minute lagte hain):

```bash
npm install
```

6. Ab website chalayein:

```bash
npm run local
```

Taqreeban 20 se 30 second baad terminal mein ye likha aayega:

```
  Rang-o-Dastakari is running

  Website        http://localhost:5173
  Owner login    http://localhost:5173/admin/login
```

Link par **Ctrl + click** karein, website khul jaayegi.

> Doosra tareeqa: **Terminal → Run Task… → "Start website (this computer)"**.

**Test accounts** (sirf local ke liye):

| Kaun | Email | Password |
|---|---|---|
| Owner (admin) | `admin@rangodastakari.test` | `Admin#12345` |
| Customer | `customer@rangodastakari.test` | `Customer#12345` |

Sample coupon: **WELCOME10** (Rs 2,000 se upar ke order par 10% off).

**Band karna:** terminal mein **Ctrl + C** dabayein aur "Saved. Bye!" ka intezar karein. Aap ne jo
products, orders, messages ya settings banayi thin, woh `emulator-data` folder mein save ho jaati hain
aur agli dafa `npm run local` par wapas aa jaati hain.

**Bilkul naye sire se shuru karna ho:** band karein, `emulator-data` folder delete karein, phir
`npm run local` chalayein. Sample data dobara aa jaayega.

---

## 3. Ek taraf website, doosri taraf owner dashboard

Ek browser mein ek waqt mein ek hi account login rehta hai. Is liye:

1. Chrome ki normal window mein **http://localhost:5173** kholein. Yeh customer wali side hai:
   shopping, order dena, "My orders" mein messages.
2. Chrome ki **Incognito window** (**Ctrl + Shift + N**) mein
   **http://localhost:5173/admin/login** kholein aur owner account se login karein. Yeh dashboard
   wali side hai.
3. Ek window par click kar ke **Windows key + ←** dabayein, doosri par **Windows key + →**. Dono
   aadhi aadhi screen par aa jaayengi.

Ab customer side se order dein ya message bhejein; owner side par woh foran nazar aayega (Orders
menu par number, tab mein "(1)"). Owner jawab de to customer ke order page par foran aa jaata hai.

Website ke footer mein bhi neeche **"Owner login"** ka link hai.

![Owner login](screenshots/18-owner-login.jpg)

---

## 4. Phone se chalana

### A. Testing ke liye (phone aur computer ek hi Wi-Fi par)

`npm run local` chal raha ho to pehle **Ctrl + C** se band karein, phir:

```bash
npm run local:phone
```

Terminal mein ek aur address aayega, misal:

```
  On your phone (same Wi-Fi)
  Website        http://192.168.1.5:5173
  Owner login    http://192.168.1.5:5173/admin/login
```

1. Phone **usi Wi-Fi** par ho jis par computer hai.
2. Phone ke Chrome/Safari mein woh address likhein (apna wala, upar sirf misal hai).
3. Windows **"Allow access"** poochhe (Node.js aur Java dono ke liye) to **Private networks** tick kar
   ke **Allow** karein.

Yaad rakhein: is tareeqe mein computer on rehna aur command chalti rehni chahiye. Yeh sirf testing ke
liye hai. Har jagah se chalane ke liye section 6 dekhein.

### B. Phone par app ki tarah (Add to Home screen)

Owner login karne ke baad:

- **Android (Chrome):** upar ⋮ menu → **Add to Home screen** (ya **Install app**).
- **iPhone (Safari):** neeche **Share** button → **Add to Home Screen**.

Home screen par **"R-o-D Studio"** naam ka icon ban jaayega jo seedha dashboard kholta hai. Yeh sab
se behtar live website (https) par chalta hai.

<p>
  <img src="screenshots/21-mobile-admin-orders.jpg" width="240" alt="Phone par orders">
  <img src="screenshots/22-mobile-admin-chat.jpg" width="240" alt="Phone par messages">
</p>

---

## 5. Owner ka rozana kaam

### Naya order accept karna
1. **/admin/login** par login karein.
2. Menu mein **Orders** par number dikhega. Orders mein naye order par **"Order received"** likha hoga.
3. Order kholein. Design, rang, size, quantity aur customer ki reference photo dekhein.
4. **Review this order** box mein:
   - **Final price (Rs)** likhein (customer ne sirf andaza dekha tha), zaroorat ho to
     **Note to customer**, phir **Accept & confirm price**.
   - Ya order na lena ho to **Reject order**, wajah ke saath (customer ko nazar aati hai).
5. Kaam ke saath status aage barhayein: **Update status** box mein "Move to …" button:
   Designing → Making → Quality check → Dispatched → Delivered.
   Customer ko har tabdeeli apne order page par foran nazar aati hai.
6. Paisay: order page par **Payment** ka box (neeche dekhein "Advance payment").

### Advance payment (Easypaisa / bank) aur baqi delivery par
Pehle ek dafa: **Admin → Settings → Payments** mein
- **Advance (%)**: kitna pehle lena hai (shuru mein 50%). 0 likhein to advance band.
- **Also allow full cash on delivery**: on rahe to customer poora cash on delivery bhi chun sakta hai.
- **Easypaisa** ka number aur account title, aur/ya **Bank** ka naam, account title, account
  number ya IBAN. Phir **Save payment settings**.
- Jab tak koi account nahi bharte, checkout par sirf cash on delivery dikhta hai.

Har order par:
1. Customer checkout par **"50% advance, rest on delivery"** chunta hai (Easypaisa ya bank).
2. Aap price confirm karte hain (**Accept & confirm price**). Tab customer ke order page par asli
   advance (maslan Rs 3,000), aap ka Easypaisa number ya bank account aur **Transaction ID** ka
   khana aa jata hai.
3. Customer apni Easypaisa ya bank app se paisay bhejta hai aur Transaction ID likh kar
   **I have sent the advance** dabata hai.
4. Aap ko Orders mein **Payments to check** filter mein order nazar aata hai. Apni Easypaisa ya bank
   app mein wohi Transaction ID dhoondein. Paisay aa gaye hon to **Advance received** dabayein.
5. Delivery ke baad baqi paisay mil jaayein to **Mark fully paid**. Ghalti ho jaaye to **Undo**.

Zaroori: website khud paisay nahi leti aur Transaction ID ko Easypaisa ya bank se check nahi karti.
Is liye **Advance received** sirf apni app mein paisay dekh kar dabayein. Customer khud kabhi
"paid" nahi kar sakta.

### Customer se baat karna (Messages)
- Har order page par **Messages** ka box hai. Likhein aur **Enter** dabayein (ya Send button).
  Nayi line ke liye **Shift + Enter**.
- Customer apne **My orders → order** page par aap ka message dekhta hai aur wahin jawab deta hai.
- Naya message aaye to: Orders menu par number, browser tab mein "(1)", Overview par banner, aur
  Orders mein **"Unread messages"** filter.
- WhatsApp ka button bhi order page par maujood hai.

| Owner ki taraf | Customer ki taraf |
|---|---|
| ![Owner ki taraf messages](screenshots/19-admin-order-chat.jpg) | ![Customer ki taraf messages](screenshots/20-customer-order-chat.jpg) |

> Note: naya order ya message dashboard khula ho tab nazar aata hai. Dashboard band ho to phone par
> notification (buzz) nahi aati. Us ke liye alag server (Firebase Cloud Messaging) chahiye.

### Price badalna ya naya product daalna
1. **Admin → Products**. Edit ke liye **pencil** ka nishan, naye ke liye **+ New product**.
2. **Pricing** section mein **Base price (Rs)** badlein. Upar "Shown price on the site" foran update
   hota hai.
3. Photos, rang, size, stock waghera bharein aur **Save product** dabayein. Shop par nayi price foran
   aa jaati hai.
4. Sab products ke liye ek saath qaide (material, extra rang, naam likhwane ki fees, quantity
   discount): **Settings → Pricing rules**.
5. **Sir ko dikhane ke liye** sample products: **Products → Add sample products**. Ek click mein
   6 categories aur 19 sample products aa jaate hain, har product mein 5 rang. Har ek par "Sample"
   likha hota hai.
   13 products par rang chunne se photo bhi badalti hai. Pehli photo asli hai. Baqi usi photo ko
   computer par recolour kiya gaya hai, aur un par saaf likha hota hai **"Colour preview · digitally
   recoloured"**. Agar sample products is update se pehle add kiye the, to pehle **Remove demo data**
   dabayein, phir dobara **Add sample products**, taake nayi photos aa jaayein.
   Apne asli products mein har rang ki asli photo laga kar product edit mein rang ke saamne
   "Shown in photo …" chunein.
6. Launch se pehle sample products hatane hon to: **Products → Remove demo data**. Aap ke apne
   products aur orders ko kuch nahi hota.

### Customer apni photo bheje (reference photo)
Har product par **Customize this piece** button hai (product edit mein "Customizable" on ho). Studio
ke **Personalise** step mein customer **Upload a reference photo** se apni photo laga sakta hai ke
cheez kaisi chahiye. Photo order ke saath aap ko order page par nazar aati hai. Storage abhi on na ho
to bhi order chala jata hai: photo ki chhoti copy order ke andar save ho jaati hai.

### Sirf owner bechta hai
Yeh ek hi owner ki dukaan hai. Website par jo bhi account banata hai woh customer hota hai. Products
sirf owner **Admin → Products** se daalta, badalta, chhupata (draft) ya delete karta hai, aur har
tabdeeli shop par **foran** nazar aati hai, page reload kiye baghair.

### Dukaan ki maloomat
**Settings → Store**: WhatsApp number (har WhatsApp button isi par jaata hai), email, phone, pata,
delivery fee, free delivery ki had, aur upar wali announcement line.

### Naye order par email alert (phone par notification)
Har naye order par owner ko email aati hai: customer ka naam, phone, cheezein, andaazan qeemat aur
order kholne ka link. Phone par Gmail app ki notifications ON hon to order aate hi phone bajta hai.
Yeh sirf **live website** (Vercel) par chalta hai, local copy par nahi.

1. **https://resend.com** par free account banayein, **usi email se jis par alert chahiye**
   (misal aap ka Gmail).
2. Resend mein **API Keys → Create API key** → key copy karein. Yeh key kisi ko na dein, chat mein
   bhi na bhejein.
3. **Vercel → aap ka project → Settings → Environment Variables** mein do nayi lines:
   - `RESEND_API_KEY` = woh key (**Sensitive** chunein)
   - `ORDER_ALERT_EMAIL` = wahi email jis se Resend account banaya
   **Save** karein.
4. **Deployments → sab se upar wale deploy par ⋯ → Redeploy**.
5. Website par **Admin → Settings → Order alerts → Send a test email** dabayein. Email pehli
   dafa spam mein ja sakti hai: wahan **"Not spam"** dabayein.
6. Phone par Gmail app mein notifications ON rakhein.

Mehfooz kaise hai: email sirf asli, abhi abhi diye gaye order par jaati hai. Website order ko
customer ke apne login se Firebase mein check karti hai, is liye koi bahar wala naqli order ka
alert nahi bhej sakta. Test email sirf owner account se jaati hai.

---

## 6. Website live karna (har device, har jagah se)

Abhi tak sab kuch aap ke computer par chal raha hai. Asli dukaan ke liye apna Firebase project aur
Vercel chahiye. Mukammal tafseel README ke **"Go live"** aur **"Deploy to Vercel"** hisson mein hai;
mukhtasar tareeqa yeh hai:

1. **Firebase project** banayein: https://console.firebase.google.com → **Add project**.
   - **Authentication** → Email/Password on karein.
   - **Firestore Database** → region `asia-south1` (Mumbai, Pakistan ke qareeb) → production mode.
   - **Storage** → is ke liye **Blaze** plan chahiye (chhoti dukaan ke liye aam taur par muft rehta
     hai, magar card lagana parta hai). Google Cloud Billing mein **$1 ka budget alert** laga dein.
     Shuru mein ye chhor bhi sakte hain: website free plan par sample photos ke saath chal jaati
     hai. Customer ki reference photo tab order ke andar chhoti copy ki shakal mein save hoti hai. Apne
     products ki nayi photos upload karne ke liye Storage chahiye.
   - **Project settings → Your apps → Web app** banayein aur config copy karein.
2. Project folder mein `.env.example` ki copy `.env.local` naam se banayein aur config us mein paste
   karein. `VITE_USE_EMULATORS=false` rakhein.
3. **Security rules (sirf browser se):**
   - GitHub par apni repo mein `firestore.rules` file kholein → **Copy raw file** button.
   - Firebase → **Firestore Database → Rules** → editor mein sab select kar ke paste → **Publish**.
   - Baad mein Storage on karein to yahi kaam `storage.rules` ke saath **Storage → Rules** mein.
     Firebase permission maange to Allow karein.

   Computer se karna ho to ye bhi chalta hai:
   ```bash
   npx firebase login
   ```
   ```bash
   npm run deploy:firestore -- --project AAP-KA-PROJECT-ID
   ```
4. **Sample products (ikhtiyari):** chhor sakte hain. Site khaali shuru hogi, aur aap dashboard se
   apni categories aur products daal dein. Sample chahiye hon to (computer par):
   **Project settings → Service accounts → Generate new private key**, file ko project folder mein
   `service-account.json` naam se rakhein, phir:
   ```bash
   npm run seed -- --key ./service-account.json
   ```
   > **`service-account.json` kabhi kisi ko na dein, GitHub par na daalein.** Is se aap ke poore
   > Firebase par qabza ho sakta hai. `.gitignore` isay pehle se rokta hai.
5. **Khud ko owner banayein (sirf browser se):**
   - Live website par `/register` (misal `https://ranga-dastakari-shop.vercel.app/register`) se
     **apna** account banayein.
   - Firebase → **Authentication → Users** → apne account ka **User UID** copy karein.
   - Firebase → **Firestore Database → Data → + Start collection** → Collection ID: `admins`.
   - Document ID mein apna **User UID** paste karein. Ek field: `role` (string) = `owner` → **Save**.
   - Website par `/admin/login` se login karein. Dashboard khul jaayega.

   Website se koi bhi khud ko owner nahi bana sakta: `admins` mein sirf Firebase console se likha ja
   sakta hai. Kisi ka owner access khatam karna ho to us ka document `admins` se delete kar dein.
   (Computer wala tareeqa `npm run set-admin` bhi chalta hai; README dekhein.)
6. **Vercel:** project GitHub par daalein → https://vercel.com → **Add New → Project** → repository
   import karein → **Environment Variables** mein `.env.local` ki chhe `VITE_FIREBASE_*` values aur
   `VITE_USE_EMULATORS=false` → **Deploy**.
   Agar values daalne se pehle deploy ho chuka tha (site par "Connect Firebase to continue" aata
   hai): **Deployments** → sab se upar wali deployment ke **⋯** → **Redeploy**. Values build ke
   waqt site mein judti hain, is liye har tabdeeli ke baad Redeploy zaroori hai.
7. Firebase → **Authentication → Settings → Authorised domains** mein apna Vercel domain (misal
   `rang-o-dastakari.vercel.app`) add karein.
8. Bas! Ab kisi bhi phone, tablet ya computer se, kahin se bhi:
   **`https://aap-ki-site.vercel.app/admin/login`**. Phone par "Add to Home screen" kar lein.

---

## 7. Masle aur hal

| Masla | Hal |
|---|---|
| `Java is not installed` | Section 1 se Java 21 install karein, VS Code band kar ke dobara kholein |
| `'npm' is not recognized` | Node.js install karein, phir VS Code dobara kholein |
| `running scripts is disabled on this system` | Terminal ke **+** ke saath wale **⌄** se **Command Prompt** chunein aur wahan command chalayein |
| `port is busy` / `Is port 5173 already in use` | Kahin aur website pehle se chal rahi hai. Us terminal mein Ctrl + C, ya VS Code band kar ke dobara kholein |
| Phone par site nahi khulti | Dono ek hi Wi-Fi par hon; `npm run local:phone` chalaya ho; Windows firewall mein Node.js aur Java ko **Private** allow kiya ho; Windows mein Wi-Fi network **Private** par set ho (Settings → Network & internet → Wi-Fi → network → Private) |
| Login par "This account does not have owner access" | Yeh customer account hai. Owner account se login karein (local: `admin@rangodastakari.test`) |
| Live site par "Connect Firebase to continue" | Vercel → Settings → Environment Variables mein chhe `VITE_FIREBASE_*` values aur `VITE_USE_EMULATORS=false` daalein, phir Deployments → ⋯ → **Redeploy** |
| Live site par "You do not have permission to do that" ya products nahi dikhte | Security rules publish nahi huye: section 6, qadam 3 |
| `/admin/login` par "This account does not have owner access" (live site) | `admins` mein aap ke **User UID** wala document nahi bana, ya UID galat copy hua: section 6, qadam 5 |
| Purana data hatana hai | Ctrl + C, `emulator-data` folder delete, phir `npm run local` |

---

## Rang (colours) badalna

Website ke saare rang ek hi file mein hain: **`src/styles/index.css`** (VS Code mein **Ctrl + P** →
`index.css`). Upar `@theme` mein:

| Naam | Abhi | Kahan lagta hai |
|---|---|---|
| `--color-cream` | `#F6F4EC` | Page ka background (ivory) |
| `--color-ink` | `#985079` | Asal rang (halka pink-mauve): headings, text, buttons, footer, admin menu |
| `--color-ink-dark` | `#7D4062` | Button par mouse le jaane ka rang (ink se thora gehra) |
| `--color-lilac` | `#DEB5CE` | Halka pink-lilac: home page ka ghoomta badge |
| `--color-lilac-light` | `#F7E9F1` | Pink-mauve hisson par bohat halka pink text |
| `--color-blush` | `#F0D6E4` | Halka pink box ("Join the yarn club") |

Value badlein aur **Ctrl + S**; website foran badal jaati hai. Halka rang (jaise lilac) text ke liye
nahi chalta, parhne mein mushkil hota hai, is liye text ke liye usi rang ka gehra shade rakhein.

---

## Zaroori baatein

- **Payment gateway nahi hai.** Advance customer apni Easypaisa ya bank app se bhejta hai aur
  Transaction ID likhta hai; owner apni app mein check kar ke "Advance received" karta hai. Website
  khud paisay nahi kaat'ti. Automatic check ya card payment ke liye merchant account aur asli payment
  gateway (maslan Easypaisa merchant, JazzCash, Safepay) chahiye.
- **3D preview nahi hai.** Studio product ki asli photo dikhata hai, saath chune hue options likhe hote
  hain.
- **Sample products** par "Sample" likha hota hai. Yeh asli stock nahi hai; launch se pehle
  "Remove demo data" se hata dein aur apni photos daalein. About, login aur Home ki photos bhi aap ke
  products se aati hain, is liye demo data hatne ke baad website par sirf aap ki apni photos hongi.
  Photos kam az kam 1200 px chaudi hon to tez (sharp) dikhti hain.
- **Apna kaam mehfooz rakhein:** project ko GitHub par rakhein ya zip ki copy sambhaal kar rakhein.

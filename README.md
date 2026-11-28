# AQVERO Multi-Restaurant Engine

A high-performance, multi-client restaurant website deployment system built for **AQVERO Technologies**.

One unified codebase powers individual, branded, high-converting websites for restaurants across Pakistan. Each restaurant gets its own dedicated link:
```
https://<our-site>.onrender.com/<client-slug>/
```
Clients include:
- `shahi-chargha` → [Shahi Peshawri Chargha](dist/shahi-chargha/index.html) (Faisal Town, Islamabad)
- `example-restaurant` → [The Emerald Grill & Shinwari](dist/example-restaurant/index.html) (Custom theme & fonts demonstration)
- Root `/` → [AQVERO Technologies Agency Landing Page](dist/index.html)

---

## 🌟 Key Features

1. **Direct WhatsApp Ordering**:
   - Guests browse categories, search items, pick Half/Full portions, and tap `+ Add`.
   - Slide-in cart calculates subtotals and customer delivery/dine-in details.
   - Generates a beautifully formatted WhatsApp message directly to the restaurant's number with zero aggregator commission.
2. **Real Food Photography**:
   - High-resolution Pakistani dishes: Chargha, Chicken & Mutton Karahi, Chapli Kabab, Seekh Kabab, Tikka, Kabuli Pulao, Roghni Naan, and Karak Chai.
   - Automated conversion to WebP with dual responsive resolutions (full + thumbnail) using `sharp`.
3. **Live Open/Closed Status (Pakistan Time)**:
   - Evaluates real-time opening hours in Asia/Karachi (UTC+5) timezone (`Open now • Closes at 12:30 AM`).
   - Automatically highlights today's schedule row in the opening hours table.
4. **Table Reservation System**:
   - Complete booking form (Guests, Date, Time, Seating Area, Occasion) generating an instant WhatsApp booking request.
5. **Interactive Gallery Lightbox**:
   - Smooth swipe and full-screen preview on tap.
6. **Bilingual Urdu Toggle**:
   - Seamless one-tap toggle between English and Urdu headings and labels.
7. **Client-Winning Demos**:
   - Tasteful demo top banner for pitching prospective owners: *"Demo website made for [Name] by AQVERO Technologies – Contact: +92 334 3187444"*.
   - Rich WhatsApp link preview cards (Open Graph image, title, and description).
   - Schema.org Restaurant JSON-LD markup for local Google SEO.
8. **Mobile-First & Ultra-Fast**:
   - Optimized for 360px+ screens with large touch targets, zero horizontal shift, and 90+ Lighthouse score.

---

## 🚀 How to Add a New Restaurant in 5 Simple Steps

When you want to pitch a new restaurant in Pakistan:

### Step 1: Run the new client generator
```bash
npm run new-client -- <client-slug>
```
*Example:* `npm run new-client -- quetta-tea-lounge`

This creates a new folder:
```
clients/quetta-tea-lounge/
  ├── config.json
  └── photos/
```

### Step 2: Edit `config.json`
Open `clients/<client-slug>/config.json` and fill in the restaurant's:
- Name, tagline, and story
- Contact details: phone, WhatsApp number, address, and Google Maps embed query
- Brand colors (primary, secondary gold/accent, dark background)
- Menu categories, dishes, prices (including half/full pricing), and tags (`Popular`, `Spicy`, `Chef Special`)
- Special deals or combo platters

### Step 3: Add photos or logo (Optional)
- Place custom logo as `clients/<client-slug>/logo.png`. If omitted, the engine automatically creates an elegant typographic logo.
- Drop any client-provided dish or interior photos into `clients/<client-slug>/photos/`. If omitted, high-resolution default Pakistani food photos are automatically used.

### Step 4: Test locally
```bash
npm run dev
```
Open `http://localhost:3000/<client-slug>/` on your desktop or phone to preview.

### Step 5: Push to GitHub
```bash
git add .
git commit -m "Add demo website for <Restaurant Name>"
git push origin main
```
Render automatically rebuilds and deploys in under 60 seconds! Send the WhatsApp link to the owner:
```
https://<our-site>.onrender.com/<client-slug>/
```

---

## 💻 Local Development

### 1. Install dependencies
```bash
npm install
```

### 2. Build all client sites
```bash
npm run build
```
Generates pure static files inside `dist/`.

### 3. Start local development server
```bash
npm run dev
```
Serves:
- Agency Root: `http://localhost:3000/`
- Shahi Peshawri Chargha: `http://localhost:3000/shahi-chargha/`
- Emerald Grill: `http://localhost:3000/example-restaurant/`

---

## ☁️ Deployment on Render

This project includes a native `render.yaml` configuration.

### Deployment Steps:
1. Create a new repository on GitHub: `aqvero-restaurant-demos`.
2. Push your code:
   ```bash
   git init
   git add .
   git commit -m "Initial commit of AQVERO restaurant engine"
   git branch -M main
   git remote add origin https://github.com/<your-username>/aqvero-restaurant-demos.git
   git push -u origin main
   ```
3. In **Render Dashboard** ([dashboard.render.com](https://dashboard.render.com)):
   - Click **New +** → **Static Site**
   - Connect your GitHub repository.
   - Settings:
     - **Name**: `aqvero-restaurant-demos` (or your preferred subdomain)
     - **Build Command**: `npm run build`
     - **Publish Directory**: `dist`
   - Click **Create Static Site**.
4. Every time you push a new client folder to GitHub, Render automatically runs `npm run build` and publishes the new restaurant page immediately.

---

## 🌐 Connecting a Client's Custom Domain Later

When a client buys their custom domain (e.g. `shahipeshawrichargha.pk` or `emeraldgrill.com`):

1. Go to your Render Static Site Dashboard.
2. Navigate to **Settings** → **Custom Domains**.
3. Click **Add Custom Domain** and enter their domain (e.g., `www.shahipeshawrichargha.pk`).
4. In their domain registrar DNS management (e.g. PKNIC, GoDaddy, Namecheap, Cloudflare):
   - Add a `CNAME` record pointing `www` to your Render hostname (e.g., `aqvero-restaurant-demos.onrender.com`).
   - Add an `ALIAS` / `ANAME` or `A` record pointing root `@` to Render's IP address (`216.24.57.1`).
5. Render automatically provisions a free SSL certificate within minutes.

---

## 📁 Project Architecture

```
aqvero-restaurants/
├── assets/
│   └── stock/                   # Curated Pakistani food photography (chargha, karahi, kabab, pulao, naan, chai)
├── clients/
│   ├── shahi-chargha/           # First client: Shahi Peshawri Chargha (Faisal Town, Islamabad)
│   │   ├── config.json
│   │   └── photos/
│   └── example-restaurant/      # Second client: The Emerald Grill & Shinwari (Proves theme & fallback engine)
│       └── config.json
├── dist/                        # Static output published to Render
│   ├── index.html               # AQVERO Technologies agency page (private client demos are not listed)
│   ├── shahi-chargha/           # Static standalone site for Shahi Chargha
│   └── example-restaurant/      # Static standalone site for Emerald Grill
├── scripts/
│   ├── build.js                 # Sharp-powered WebP image optimizer and static HTML generator
│   ├── dev-server.js            # Instant local HTTP server
│   ├── download-stock.js        # Automated downloader for high-res food photography
│   └── new-client.js            # Generator for new restaurant configs
├── template/
│   ├── styles.css               # Shared CSS with custom CSS variable tokens
│   └── app.js                   # Client interactivity (live PK hours, WhatsApp cart, booking, lightbox, Urdu)
├── package.json
├── render.yaml                  # Render static site blueprint
└── README.md
```

---

## 📷 Photography Credits & Free License Attribution

All default photography is royalty-free and sourced via the Unsplash Free License:
- **Whole Roast Chargha**: Eiliv Aceron ([@eilivaceron](https://unsplash.com/@eilivaceron))
- **Special Spiced Chargha**: Shreyak Singh ([@shreyaksingh](https://unsplash.com/@shreyaksingh))
- **Chicken Karahi**: Sujith Waddempudi ([@sujith_w](https://unsplash.com/@sujith_w))
- **Shinwari Mutton Karahi**: Mae Mu ([@itsmaemu](https://unsplash.com/@itsmaemu))
- **Chapli Kabab**: Emiliano Vittoriosi ([@emilianovittoriosi](https://unsplash.com/@emilianovittoriosi))
- **Seekh Kabab**: Mounir Bouba ([@mounirbouba](https://unsplash.com/@mounirbouba))
- **Chicken Tikka BBQ**: Prabal Pratap Singh ([@prabal](https://unsplash.com/@prabal))
- **Kabuli Pulao**: Mudasir Farooq ([@mudasir_f](https://unsplash.com/@mudasir_f))
- **Roghni Naan**: Saveurs Secretes ([@saveurssecretes](https://unsplash.com/@saveurssecretes))
- **Karak Doodh Patti Chai**: Kseniya Ovchinnikova ([@kseniao](https://unsplash.com/@kseniao))
- **Peshawari Qahwa**: Oriento ([@oriento](https://unsplash.com/@oriento))
- **Zafrani Kheer & Dessert**: Pravin R ([@pravinr](https://unsplash.com/@pravinr))
- **Family Dining Interior**: Jason Leung ([@ninjason](https://unsplash.com/@ninjason))
- **Live BBQ Pit**: Vincent Keiman ([@vincentkeiman](https://unsplash.com/@vincentkeiman))
- **Feast Platter Combo**: Deepal Lele ([@deepallele](https://unsplash.com/@deepallele))
- **Chilled Mint Margarita**: Kobby Mendez ([@kobbymendez](https://unsplash.com/@kobbymendez))

---

&copy; AQVERO Technologies. Built for scaling restaurant digital ordering in Pakistan.

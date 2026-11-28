const fs = require('fs');
const path = require('path');

const slug = process.argv[2];

if (!slug) {
  console.error('\nUsage: npm run new-client -- <client-slug>\nExample: npm run new-client -- lahore-karahi-house\n');
  process.exit(1);
}

const safeSlug = slug.toLowerCase().replace(/[^a-z0-9-_]/g, '-');
const clientDir = path.resolve(__dirname, '..', 'clients', safeSlug);

if (fs.existsSync(clientDir)) {
  console.error(`\nError: Client folder already exists at: clients/${safeSlug}\n`);
  process.exit(1);
}

// Create client folder and photos folder
fs.mkdirSync(path.join(clientDir, 'photos'), { recursive: true });

// Example starter config
const starterConfig = {
  "slug": safeSlug,
  "name": "New Restaurant Name",
  "tagline": "Authentic Cuisine & Sizzling Specialties",
  "shortAbout": "Welcome to New Restaurant Name, serving authentic flavors prepared with love and finest ingredients.",
  "about": "Welcome to New Restaurant Name. We pride ourselves on authentic heritage recipes, premium quality meats, and memorable dining experiences for you and your family.",
  "logo": null,
  "colors": {
    "primary": "#8A1C14",
    "primaryHover": "#A3241A",
    "secondary": "#D4AF37",
    "secondaryHover": "#E5BE48",
    "accent": "#1A1716",
    "bgDark": "#100E0E",
    "bgCard": "#1A1716",
    "bgCardHover": "#221E1D",
    "text": "#F5EFE6",
    "textMuted": "#B3A89B",
    "border": "#2E2724"
  },
  "fonts": {
    "display": "Playfair Display",
    "body": "Inter",
    "googleFontsUrl": "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@600;700;800&display=swap"
  },
  "contact": {
    "phone": "0300 0000000",
    "phoneRaw": "+923000000000",
    "whatsapp": "923000000000",
    "email": "info@restaurant.pk",
    "address": "Main Boulevard, Gulberg, Lahore",
    "googleMapsUrl": "https://maps.google.com/?q=Lahore",
    "googleMapsEmbedQuery": "Main Boulevard Gulberg Lahore"
  },
  "hours": {
    "note": "Open daily (12:00 PM – 12:00 AM)",
    "schedule": {
      "monday": { "open": "12:00", "close": "00:00", "formatted": "12:00 PM – 12:00 AM" },
      "tuesday": { "open": "12:00", "close": "00:00", "formatted": "12:00 PM – 12:00 AM" },
      "wednesday": { "open": "12:00", "close": "00:00", "formatted": "12:00 PM – 12:00 AM" },
      "thursday": { "open": "12:00", "close": "00:00", "formatted": "12:00 PM – 12:00 AM" },
      "friday": { "open": "12:00", "close": "00:00", "formatted": "12:00 PM – 12:00 AM" },
      "saturday": { "open": "12:00", "close": "00:00", "formatted": "12:00 PM – 12:00 AM" },
      "sunday": { "open": "12:00", "close": "00:00", "formatted": "12:00 PM – 12:00 AM" }
    }
  },
  "priceRange": "Rs 1,000–2,000 per person",
  "rating": {
    "score": 4.7,
    "reviewCount": 25,
    "source": "Google Reviews"
  },
  "services": [
    { "name": "Family Dining Hall", "desc": "Comfortable private seating" },
    { "name": "Live Charcoal BBQ", "desc": "Fresh skewers off the grill" },
    { "name": "Takeaway & Delivery", "desc": "Fast hot insulated packaging" }
  ],
  "socials": {
    "instagram": "",
    "facebook": "",
    "tiktok": ""
  },
  "badges": [
    "100% Halal Certified",
    "Fresh Desi Ghee",
    "Charcoal Grilled"
  ],
  "heroImage": "hero-chargha.jpg",
  "aboutImage": "family-dining.jpg",
  "signatureDishes": [
    {
      "id": "sig-1",
      "name": "Special Chicken Karahi",
      "description": "Tender chicken cooked with fresh tomatoes, green chilies, and ginger in desi ghee.",
      "price": 1850,
      "tag": "Chef Special",
      "image": "chicken-karahi.jpg"
    }
  ],
  "menu": [
    {
      "category": "Main Specialties",
      "items": [
        {
          "id": "item-1",
          "name": "Special Chicken Karahi",
          "description": "Traditional iron wok chicken karahi.",
          "prices": { "half": 980, "full": 1850 },
          "tags": ["Popular"],
          "image": "chicken-karahi.jpg"
        }
      ]
    }
  ],
  "deals": [],
  "gallery": [
    { "file": "hero-chargha.jpg", "caption": "Sizzling Platter", "category": "Food" },
    { "file": "chicken-karahi.jpg", "caption": "Fresh Karahi", "category": "Food" }
  ],
  "sample": true,
  "demo": true,
  "urduSupport": false
};

fs.writeFileSync(
  path.join(clientDir, 'config.json'),
  JSON.stringify(starterConfig, null, 2),
  'utf8'
);

console.log(`
🎉 Client created successfully at: clients/${safeSlug}/
-----------------------------------------------------------
What to do next:
1. Edit clients/${safeSlug}/config.json with the restaurant details.
2. (Optional) Add logo.png to clients/${safeSlug}/logo.png
3. (Optional) Put any restaurant photos in clients/${safeSlug}/photos/
4. Run: npm run build
5. Preview: https://<your-render-url>.onrender.com/${safeSlug}/
-----------------------------------------------------------
`);

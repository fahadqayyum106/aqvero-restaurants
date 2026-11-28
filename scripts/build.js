const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT_DIR = path.resolve(__dirname, '..');
const CLIENTS_DIR = path.join(ROOT_DIR, 'clients');
const ASSETS_DIR = path.join(ROOT_DIR, 'assets');
const STOCK_DIR = path.join(ASSETS_DIR, 'stock');
const TEMPLATE_DIR = path.join(ROOT_DIR, 'template');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

if (!fs.existsSync(DIST_DIR)) {
  fs.mkdirSync(DIST_DIR, { recursive: true });
}

function esc(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function processImage(srcPath, destDir, filenameBase) {
  if (!fs.existsSync(srcPath)) return null;
  const webpName = `${filenameBase}.webp`;
  const thumbWebpName = `${filenameBase}-thumb.webp`;
  const destWebp = path.join(destDir, webpName);
  const destThumb = path.join(destDir, thumbWebpName);

  // If already generated, return early
  if (fs.existsSync(destWebp) && fs.existsSync(destThumb)) {
    return {
      full: `assets/images/${webpName}`,
      thumb: `assets/images/${thumbWebpName}`
    };
  }

  try {
    await sharp(srcPath)
      .resize({ width: 1400, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(destWebp);

    await sharp(srcPath)
      .resize({ width: 450, height: 350, fit: 'cover' })
      .webp({ quality: 80 })
      .toFile(destThumb);

    return {
      full: `assets/images/${webpName}`,
      thumb: `assets/images/${thumbWebpName}`
    };
  } catch (err) {
    console.warn(`Sharp warning on ${srcPath}:`, err.message);
    const ext = path.extname(srcPath);
    const fallbackName = `${filenameBase}${ext}`;
    fs.copyFileSync(srcPath, path.join(destDir, fallbackName));
    return {
      full: `assets/images/${fallbackName}`,
      thumb: `assets/images/${fallbackName}`
    };
  }
}

function generateClientHtml(client, imageMap) {
  const c = client;
  const colors = c.colors || {};
  const fonts = c.fonts || {};
  const contact = c.contact || {};
  const hours = c.hours || {};
  const schedule = hours.schedule || {};
  const rating = c.rating || {};
  const services = c.services || [];
  const signatureDishes = c.signatureDishes || [];
  const menu = c.menu || [];
  const deals = c.deals || [];
  const gallery = c.gallery || [];
  const badges = c.badges || [];
  const socials = c.socials || {};

  const heroImageObj = imageMap[c.heroImage] || Object.values(imageMap)[0] || { full: '', thumb: '' };
  const heroImageUrl = heroImageObj.full;
  const aboutImageObj = imageMap[c.aboutImage] || heroImageObj;
  const aboutImageUrl = aboutImageObj.full;

  const customStyles = `
    :root {
      --primary: ${colors.primary || '#8A1C14'};
      --primary-hover: ${colors.primaryHover || '#A3241A'};
      --secondary: ${colors.secondary || '#D4AF37'};
      --secondary-hover: ${colors.secondaryHover || '#E5BE48'};
      --accent: ${colors.accent || '#1A1716'};
      --bg-dark: ${colors.bgDark || '#100E0E'};
      --bg-card: ${colors.bgCard || '#181514'};
      --bg-card-hover: ${colors.bgCardHover || '#221D1C'};
      --text: ${colors.text || '#F8F5F0'};
      --text-muted: ${colors.textMuted || '#B4A99D'};
      --border: ${colors.border || '#2C2422'};
      --font-display: '${fonts.display || 'Playfair Display'}', serif;
      --font-body: '${fonts.body || 'Inter'}', sans-serif;
    }
  `;

  const schemaJsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "name": c.name,
    "description": c.shortAbout || c.tagline,
    "image": heroImageUrl,
    "telephone": contact.phoneRaw || contact.phone,
    "priceRange": c.priceRange || "$$",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": contact.address,
      "addressLocality": "Islamabad",
      "addressCountry": "PK"
    },
    "servesCuisine": "Pakistani, Halal",
    "url": `https://aqverotechnologies.com/${c.slug}/`,
    "aggregateRating": rating.score ? {
      "@type": "AggregateRating",
      "ratingValue": rating.score,
      "reviewCount": rating.reviewCount || 10
    } : undefined
  };

  const demoBannerHtml = c.demo ? `
    <div class="demo-banner">
      <span>🚀 Demo website made for <strong>${esc(c.name)}</strong> by <strong>AQVERO Technologies</strong></span>
      <span>•</span>
      <span>WhatsApp: <a href="https://wa.me/923343187444" target="_blank">+92 334 3187444</a></span>
    </div>
  ` : '';

  const brandLogoHtml = imageMap['logo'] ? `
    <img src="${imageMap['logo'].full}" alt="${esc(c.name)}" class="brand-logo-img">
  ` : `
    <div>
      <span class="brand-text-logo">${esc(c.name)}</span>
      <span class="brand-sub">${esc(c.tagline ? c.tagline.split('&')[0].trim() : 'Restaurant')}</span>
    </div>
  `;

  const servicesHtml = services.map(s => `
    <div class="service-pill">
      <div class="service-icon">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path>
        </svg>
      </div>
      <div>
        <div class="service-title">${esc(s.name)}</div>
        <div class="service-desc">${esc(s.desc || '')}</div>
      </div>
    </div>
  `).join('');

  const signatureDishesHtml = signatureDishes.map(d => {
    const imgObj = imageMap[d.image] || Object.values(imageMap)[0] || { full: '', thumb: '' };
    return `
      <div class="dish-card">
        <div class="dish-img-wrap">
          <img src="${imgObj.thumb || imgObj.full}" alt="${esc(d.name)}" class="dish-img" loading="lazy">
          ${d.tag ? `<span class="dish-tag">${esc(d.tag)}</span>` : ''}
        </div>
        <div class="dish-body">
          <h3 class="dish-title">${esc(d.name)}</h3>
          ${d.nameUrdu ? `<div class="dish-urdu">${esc(d.nameUrdu)}</div>` : ''}
          <p class="dish-desc">${esc(d.description)}</p>
          <div class="dish-footer">
            <div class="dish-price">Rs. ${Number(d.price).toLocaleString()}</div>
            <button class="btn-add-cart" data-id="${esc(d.id)}" data-name="${esc(d.name)}" data-price="${d.price}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 5v14M5 12h14"></path></svg>
              <span>Add</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  const dealsHtml = deals.length > 0 ? `
    <section class="section" id="deals" style="background: rgba(255, 255, 255, 0.015);">
      <div class="container">
        <div class="section-header">
          <span class="section-subtitle">Special Offers</span>
          <h2 class="section-title" data-en="Exclusive Combos &amp; Feasts" data-ur="خصوصی کمبوز اور فیملی ڈیلز">Exclusive Combos &amp; Feasts</h2>
          <p class="section-lead">Generous feast platters curated for families and gatherings with unbeatable value.</p>
        </div>
        <div class="deals-grid">
          ${deals.map(deal => {
            const dealImgObj = imageMap[deal.image] || Object.values(imageMap)[0] || { full: '', thumb: '' };
            return `
              <div class="deal-card">
                ${deal.popular ? `<span class="deal-banner-top">Most Popular</span>` : ''}
                <img src="${dealImgObj.thumb || dealImgObj.full}" alt="${esc(deal.name)}" class="deal-img" loading="lazy">
                <div class="deal-body">
                  <h3 class="deal-title">${esc(deal.name)}</h3>
                  ${deal.nameUrdu ? `<div class="dish-urdu">${esc(deal.nameUrdu)}</div>` : ''}
                  <div class="deal-serves">Serves: ${esc(deal.serves)}</div>
                  <p class="deal-desc">${esc(deal.description)}</p>
                  <div class="deal-pricing">
                    <span class="deal-price-now">Rs. ${Number(deal.price).toLocaleString()}</span>
                    ${deal.originalPrice ? `<span class="deal-price-old">Rs. ${Number(deal.originalPrice).toLocaleString()}</span>` : ''}
                  </div>
                  <button class="btn btn-primary btn-add-cart" data-id="${esc(deal.id)}" data-name="${esc(deal.name)}" data-price="${deal.price}" style="width: 100%;">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 5v14M5 12h14"></path></svg>
                    <span>Add Deal to Order</span>
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </section>
  ` : '';

  const categoryTabsHtml = `
    <button class="menu-tab-btn active" data-cat="all">All Items</button>
    ${menu.map((cat, idx) => `
      <button class="menu-tab-btn" data-cat="cat-${idx}">${esc(cat.category)}</button>
    `).join('')}
  `;

  // COMPACT & BEAUTIFUL FOODPANDA-STYLE MOBILE MENU CARDS
  const menuGroupsHtml = menu.map((cat, catIdx) => `
    <div class="menu-category-group" data-cat="cat-${catIdx}">
      <h3 class="menu-cat-title">
        <span>${esc(cat.category)}</span>
        ${cat.categoryUrdu ? `<span style="font-size: 1.05rem; color: var(--secondary); font-family: var(--font-urdu);">${esc(cat.categoryUrdu)}</span>` : ''}
      </h3>
      <div class="menu-items-grid">
        ${cat.items.map(item => {
          const itemImg = item.image ? (imageMap[item.image] || null) : null;
          const hasPortions = item.prices && item.prices.half && item.prices.full;
          const defaultPrice = hasPortions ? item.prices.half : (item.price || 0);

          return `
            <div class="menu-item-row" data-name="${esc(item.name)}" data-desc="${esc(item.description || '')}" data-selected-portion="${hasPortions ? 'half' : ''}" data-selected-price="${defaultPrice}">
              <div class="menu-item-info">
                <h4 class="menu-item-name">${esc(item.name)}</h4>
                ${item.nameUrdu ? `<div class="dish-urdu" style="font-size: 0.82rem; margin-bottom: 2px;">${esc(item.nameUrdu)}</div>` : ''}
                ${item.description ? `<p class="menu-item-desc">${esc(item.description)}</p>` : ''}
                ${item.tags && item.tags.length ? `
                  <div class="menu-item-tags">
                    ${item.tags.map(t => `<span class="tag-badge">${esc(t)}</span>`).join('')}
                  </div>
                ` : ''}
                <div style="display: flex; align-items: center; gap: 8px; margin-top: 4px; flex-wrap: wrap;">
                  <span style="font-size: 1.05rem; font-weight: 700; color: var(--secondary);">Rs. <span class="dish-price-val">${Number(defaultPrice).toLocaleString()}</span></span>
                  ${hasPortions ? `
                    <div class="portion-switch">
                      <button class="portion-btn active" data-portion="half" data-price="${item.prices.half}">Half</button>
                      <button class="portion-btn" data-portion="full" data-price="${item.prices.full}">Full</button>
                    </div>
                  ` : ''}
                </div>
              </div>

              <div class="menu-item-media">
                ${itemImg ? `<img src="${itemImg.thumb || itemImg.full}" alt="${esc(item.name)}" class="menu-item-thumb" loading="lazy">` : ''}
                <button class="btn-add-cart" data-id="${esc(item.id)}" data-name="${esc(item.name)}" data-price="${defaultPrice}">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 5v14M5 12h14"></path></svg>
                  <span>Add</span>
                </button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `).join('');

  const galleryHtml = gallery.map(g => {
    const gImg = imageMap[g.file] || Object.values(imageMap)[0] || { full: '', thumb: '' };
    return `
      <div class="gallery-item" data-full="${gImg.full}" data-caption="${esc(g.caption || c.name)}">
        <img src="${gImg.thumb || gImg.full}" alt="${esc(g.caption || c.name)}" loading="lazy">
        <div class="gallery-item-overlay">
          <span class="gallery-caption">${esc(g.caption || '')}</span>
        </div>
      </div>
    `;
  }).join('');

  const dayNames = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  const hoursTableHtml = dayNames.map(day => {
    const s = schedule[day] || { formatted: '12:00 PM – 12:30 AM' };
    const capDay = day.charAt(0).toUpperCase() + day.slice(1);
    return `
      <tr data-day="${day}">
        <td class="day-name">${capDay}</td>
        <td style="text-align: right; font-weight: 600;">${esc(s.formatted)}</td>
      </tr>
    `;
  }).join('');

  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(contact.googleMapsEmbedQuery || contact.address || c.name)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0, viewport-fit=cover">
  <title>${esc(c.name)} | ${esc(c.tagline)}</title>
  <meta name="description" content="${esc(c.shortAbout || c.tagline)}">
  <meta name="theme-color" content="${colors.bgDark || '#100E0E'}">

  <!-- Open Graph / WhatsApp Preview -->
  <meta property="og:type" content="restaurant">
  <meta property="og:title" content="${esc(c.name)} - ${esc(c.tagline)}">
  <meta property="og:description" content="${esc(c.shortAbout || 'Authentic Pakistani cuisine. Order online via WhatsApp.')}">
  <meta property="og:image" content="${heroImageUrl}">
  <meta property="og:url" content="https://aqverotechnologies.com/${c.slug}/">

  <!-- Twitter Meta -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(c.name)}">
  <meta name="twitter:description" content="${esc(c.shortAbout || c.tagline)}">
  <meta name="twitter:image" content="${heroImageUrl}">

  <!-- Google Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="${fonts.googleFontsUrl || 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@600;700;800&display=swap'}" rel="stylesheet">

  <!-- Styles -->
  <link rel="stylesheet" href="assets/styles.css">
  <style>
    ${customStyles}
  </style>

  <!-- Schema.org JSON-LD -->
  <script type="application/ld+json">
    ${JSON.stringify(schemaJsonLd, null, 2)}
  </script>
</head>
<body>

  <!-- Demo Top Bar -->
  ${demoBannerHtml}

  <!-- Sticky Navbar -->
  <header class="navbar" id="navbar">
    <div class="nav-container">
      <a href="#" class="brand-link">
        ${brandLogoHtml}
      </a>

      <nav>
        <ul class="nav-links" id="navLinks">
          <li><a href="#about" class="nav-link" data-en="About" data-ur="تعارف">About</a></li>
          <li><a href="#signatures" class="nav-link" data-en="Signatures" data-ur="خاص ڈشز">Signatures</a></li>
          ${deals.length > 0 ? `<li><a href="#deals" class="nav-link" data-en="Deals" data-ur="ڈیلز">Deals</a></li>` : ''}
          <li><a href="#menu" class="nav-link" data-en="Menu" data-ur="مینو">Menu</a></li>
          <li><a href="#reserve" class="nav-link" data-en="Book Table" data-ur="میز بکنگ">Book Table</a></li>
          <li><a href="#visit" class="nav-link" data-en="Visit Us" data-ur="پتہ">Visit Us</a></li>
        </ul>
      </nav>

      <div class="nav-actions">
        ${c.urduSupport ? `
          <button class="lang-toggle" id="langToggleBtn" title="Switch language">اردو</button>
        ` : ''}
        
        <button class="cart-btn-nav" id="navCartBtn" aria-label="Open Cart">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
          <span class="cart-badge" id="cartBadgeNav">0</span>
        </button>

        <a href="tel:${contact.phoneRaw || contact.phone}" class="call-btn-nav" title="Call restaurant">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
          <span>Call</span>
        </a>

        <button class="menu-toggle" id="menuToggle" aria-label="Toggle navigation">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
        </button>
      </div>
    </div>
  </header>

  <!-- Hero Section -->
  <section class="hero" style="background-image: url('${heroImageUrl}');">
    <div class="hero-overlay"></div>
    <div class="hero-content">
      <div class="hero-badges-wrapper">
        ${badges.map(b => `<span class="hero-badge">${esc(b)}</span>`).join('')}
      </div>

      <h1 class="hero-title">
        ${esc(c.name)}
      </h1>

      <p class="hero-tagline">
        ${esc(c.tagline)}
      </p>

      <div class="hero-buttons">
        <a href="https://wa.me/${contact.whatsapp}?text=${encodeURIComponent('Hello ' + c.name + ', I would like to place an order.')}" target="_blank" class="btn btn-whatsapp">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>
          <span data-en="Order on WhatsApp" data-ur="واٹس ایپ پر آرڈر">Order on WhatsApp</span>
        </a>

        <a href="#menu" class="btn btn-primary">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"></path></svg>
          <span data-en="View Menu" data-ur="مینو دیکھیں">View Menu</span>
        </a>

        <a href="${contact.googleMapsUrl || '#visit'}" target="_blank" class="btn btn-outline">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
          <span data-en="Directions" data-ur="راستہ">Directions</span>
        </a>
      </div>

      <div class="hero-facts-bar">
        ${rating.score ? `
          <div class="hero-fact-item">
            <span style="color: #FBBF24;">★</span>
            <strong>${rating.score}</strong>
            <span>(${rating.reviewCount} ${rating.source || 'reviews'})</span>
          </div>
          <span style="color: rgba(255,255,255,0.2);">|</span>
        ` : ''}

        <div class="hero-fact-item">
          <span>Price:</span>
          <strong>${esc(c.priceRange || 'Rs 1,000–2,000')}</strong>
        </div>

        <span style="color: rgba(255,255,255,0.2);">|</span>

        <div id="liveStatusPill" class="status-pill status-open">
          <span class="status-indicator"></span>
          <span>Open now</span>
        </div>
      </div>
    </div>
  </section>

  <!-- Services Strip -->
  ${services.length > 0 ? `
    <section class="services-strip">
      <div class="services-container">
        ${servicesHtml}
      </div>
    </section>
  ` : ''}

  <!-- About Section -->
  <section class="section" id="about">
    <div class="container">
      <div class="about-grid">
        <div class="about-image-wrap">
          <img src="${aboutImageUrl}" alt="${esc(c.name)} Ambiance" class="about-image" loading="lazy">
          <div class="about-badge-floating">
            <div class="val">100%</div>
            <div class="lbl">Halal &amp; Authentic</div>
          </div>
        </div>

        <div class="about-content">
          <span class="section-subtitle">Heritage &amp; Quality</span>
          <h2 data-en="Authentic Taste, Warm Hospitality" data-ur="اصیل ذائقہ اور پرخلوص میزبانی">Authentic Taste, Warm Hospitality</h2>
          <p class="about-text">${esc(c.about)}</p>

          <div class="about-highlights">
            <div class="about-hl-item">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>Fresh Prime Ingredients</span>
            </div>
            <div class="about-hl-item">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>Authentic Recipes</span>
            </div>
            <div class="about-hl-item">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>Family Comfort Seating</span>
            </div>
            <div class="about-hl-item">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>Fast WhatsApp Delivery</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Signature Dishes Section -->
  ${signatureDishes.length > 0 ? `
    <section class="section" id="signatures" style="background: rgba(255, 255, 255, 0.015);">
      <div class="container">
        <div class="section-header">
          <span class="section-subtitle">Must Try Flavors</span>
          <h2 class="section-title" data-en="Signature Specialties" data-ur="ہماری خاص ڈشز">Signature Specialties</h2>
          <p class="section-lead">The iconic dishes our guests love the most.</p>
        </div>
        <div class="signatures-grid">
          ${signatureDishesHtml}
        </div>
      </div>
    </section>
  ` : ''}

  <!-- Deals & Combos Section -->
  ${dealsHtml}

  <!-- Full Menu Section -->
  <section class="section" id="menu">
    <div class="container">
      <div class="section-header">
        <span class="section-subtitle">Delicious Selection</span>
        <h2 class="section-title" data-en="Explore Our Full Menu" data-ur="مکمل لذیذ مینو">Explore Our Full Menu</h2>
        <p class="section-lead">Freshly prepared to order. Tap &ldquo;Add&rdquo; to build your WhatsApp order instantly.</p>
      </div>

      <div class="menu-controls">
        <div class="menu-search-box">
          <span class="menu-search-icon">🔍</span>
          <input type="text" id="menuSearchInput" class="menu-search-input" placeholder="Search dishes (e.g. karahi, burger, chai)..." aria-label="Search menu">
        </div>
        <div class="menu-tabs">
          ${categoryTabsHtml}
        </div>
      </div>

      <div class="menu-groups-container">
        ${menuGroupsHtml}
      </div>

      ${c.sample ? `
        <div class="sample-notice">
          ℹ️ <strong>Sample menu &amp; estimated prices:</strong> Shown for demonstration purposes.
        </div>
      ` : ''}
    </div>
  </section>

  <!-- Table Booking Section -->
  <section class="section" id="reserve" style="background: rgba(255, 255, 255, 0.015);">
    <div class="container">
      <div class="section-header">
        <span class="section-subtitle">Reservations</span>
        <h2 class="section-title" data-en="Reserve a Table" data-ur="میز بک کریں">Reserve a Table</h2>
        <p class="section-lead">Enjoy reserved seating for your family or guests without waiting.</p>
      </div>

      <div class="reservation-box">
        <form id="bookingForm">
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Full Name *</label>
              <input type="text" id="bookName" class="form-control" required placeholder="Your Name">
            </div>
            <div class="form-group">
              <label class="form-label">WhatsApp Contact *</label>
              <input type="tel" id="bookPhone" class="form-control" required placeholder="0300 1234567">
            </div>
            <div class="form-group">
              <label class="form-label">Date *</label>
              <input type="date" id="bookDate" class="form-control" required>
            </div>
            <div class="form-group">
              <label class="form-label">Time *</label>
              <input type="time" id="bookTime" class="form-control" required value="20:00">
            </div>
            <div class="form-group">
              <label class="form-label">Number of Guests *</label>
              <select id="bookGuests" class="form-control" required>
                <option value="2">2 Persons</option>
                <option value="4" selected>4 Persons</option>
                <option value="6">6 Persons</option>
                <option value="8">8 Persons</option>
                <option value="10+">10+ Persons</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Seating Area</label>
              <select id="bookArea" class="form-control">
                <option value="Family Hall">Family Hall</option>
                <option value="Main Lounge">Main Lounge</option>
                <option value="Outdoor / Terrace">Outdoor / Terrace</option>
              </select>
            </div>
            <div class="form-group full">
              <label class="form-label">Special Requests</label>
              <textarea id="bookNotes" class="form-control" placeholder="Birthday, anniversary, high-chair needed, etc."></textarea>
            </div>
          </div>
          <button type="submit" class="btn btn-whatsapp" style="width: 100%; font-size: 1rem;">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>
            <span>Request Reservation via WhatsApp</span>
          </button>
        </form>
      </div>
    </div>
  </section>

  <!-- Gallery Section -->
  ${gallery.length > 0 ? `
    <section class="section" id="gallery">
      <div class="container">
        <div class="section-header">
          <span class="section-subtitle">Visual Experience</span>
          <h2 class="section-title" data-en="Photo Gallery" data-ur="تصاویر گیلری">Photo Gallery</h2>
          <p class="section-lead">A glimpse of authentic dishes, ambiance, and preparation.</p>
        </div>
        <div class="gallery-grid">
          ${galleryHtml}
        </div>
      </div>
    </section>
  ` : ''}

  <!-- Visit Us Section -->
  <section class="section" id="visit" style="background: rgba(255, 255, 255, 0.015);">
    <div class="container">
      <div class="section-header">
        <span class="section-subtitle">Location &amp; Timings</span>
        <h2 class="section-title" data-en="Plan Your Visit" data-ur="تشریف لائیے">Plan Your Visit</h2>
        <p class="section-lead">Centrally located with easy parking and welcoming hospitality.</p>
      </div>

      <div class="visit-grid">
        <div class="visit-info-card">
          <div class="info-row">
            <div class="info-icon">📍</div>
            <div class="info-details">
              <h4>Address</h4>
              <p>${esc(contact.address)}</p>
              ${contact.addressAlt ? `<p style="font-size: 0.8rem; margin-top: 3px; color: var(--secondary);">${esc(contact.addressAlt)}</p>` : ''}
            </div>
          </div>

          <div class="info-row">
            <div class="info-icon">📞</div>
            <div class="info-details">
              <h4>Phone &amp; WhatsApp</h4>
              <p><a href="tel:${contact.phoneRaw || contact.phone}" style="color:#FFF; text-decoration:underline;">${esc(contact.phone)}</a></p>
            </div>
          </div>

          <div>
            <h4 style="color:#FFF; font-size:0.95rem; margin-bottom: 6px;">Opening Hours (Pakistan Time)</h4>
            <table class="hours-table">
              <tbody>
                ${hoursTableHtml}
              </tbody>
            </table>
            ${hours.note ? `<p style="font-size:0.75rem; color:var(--text-muted); margin-top:8px;">ℹ️ ${esc(hours.note)}</p>` : ''}
          </div>

          <a href="${contact.googleMapsUrl || `https://maps.google.com/?q=${encodeURIComponent(contact.address)}`}" target="_blank" class="btn btn-outline" style="text-align: center; width: 100%;">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="3 11 22 2 13 21 11 13 3 11"></polygon></svg>
            <span>Open in Google Maps</span>
          </a>
        </div>

        <div class="map-wrap">
          <iframe class="map-iframe" src="${mapEmbedUrl}" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Map for ${esc(c.name)}"></iframe>
        </div>
      </div>
    </div>
  </section>

  <!-- Footer -->
  <footer class="footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-col">
          <h3>${esc(c.name)}</h3>
          <p>${esc(c.shortAbout || c.tagline)}</p>
          <div class="footer-socials">
            ${socials.instagram ? `
              <a href="${socials.instagram}" target="_blank" class="social-icon-btn" aria-label="Instagram">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
              </a>
            ` : ''}
            ${socials.facebook ? `
              <a href="${socials.facebook}" target="_blank" class="social-icon-btn" aria-label="Facebook">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
              </a>
            ` : ''}
          </div>
        </div>

        <div class="footer-col">
          <h4 style="color: #FFF; margin-bottom: 10px;">Quick Links</h4>
          <ul class="footer-links">
            <li><a href="#about">About Restaurant</a></li>
            <li><a href="#signatures">Signature Dishes</a></li>
            <li><a href="#menu">Full Digital Menu</a></li>
            <li><a href="#reserve">Table Reservations</a></li>
            <li><a href="#visit">Location &amp; Timings</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h4 style="color: #FFF; margin-bottom: 10px;">Contact &amp; Orders</h4>
          <p style="margin-bottom: 6px;">📞 ${esc(contact.phone)}</p>
          <p style="margin-bottom: 6px;">📍 ${esc(contact.address)}</p>
          <p style="color: var(--secondary);">Open 7 Days a Week</p>
        </div>
      </div>

      <div class="footer-bottom">
        <div>&copy; ${new Date().getFullYear()} ${esc(c.name)}. All rights reserved.</div>
        <div class="agency-credit">
          Website engineered by <a href="https://aqverotechnologies.com" target="_blank">AQVERO Technologies</a>
        </div>
      </div>
    </div>
  </footer>

  <!-- DEDICATED MOBILE BOTTOM NAVIGATION BAR -->
  <nav class="mobile-bottom-bar" aria-label="Mobile Bottom Bar">
    <a href="#menu" class="m-bar-btn">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"></path></svg>
      <span>Menu</span>
    </a>
    <a href="tel:${contact.phoneRaw || contact.phone}" class="m-bar-btn">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
      <span>Call</span>
    </a>
    <button class="m-bar-btn" id="mBarCartBtn" type="button">
      <span class="cart-badge-m" id="cartBadgeMobile">0</span>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
      <span>Cart</span>
    </button>
    <a href="https://wa.me/${contact.whatsapp}?text=${encodeURIComponent('Hello ' + c.name + ', I would like to place an order.')}" target="_blank" class="m-bar-order-now">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>
      <span>Order</span>
    </a>
  </nav>

  <!-- Floating Desktop Action Buttons -->
  <div class="floating-actions">
    <button class="fab-cart" id="fabCart" aria-label="View Cart">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
      <span>Order (<span id="cartBadgeFab">0</span>)</span>
    </button>

    <a href="https://wa.me/${contact.whatsapp}?text=${encodeURIComponent('Hello ' + c.name + ', I would like to inquire about your menu.')}" target="_blank" class="fab-whatsapp" aria-label="Chat on WhatsApp">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>
    </a>
  </div>

  <!-- Cart Drawer / Mobile Bottom Sheet -->
  <div class="cart-drawer-overlay" id="cartOverlay"></div>
  <aside class="cart-drawer" id="cartDrawer" aria-label="Shopping Cart">
    <div class="cart-drawer-header">
      <h3 class="cart-drawer-title">Your Order</h3>
      <button class="cart-close-btn" id="cartDrawerClose" aria-label="Close cart">&times;</button>
    </div>

    <div class="cart-items-list" id="cartItemsList">
    </div>

    <div class="cart-drawer-footer">
      <div class="cart-order-type">
        <button type="button" class="order-type-btn active" data-type="Delivery">🛵 Delivery</button>
        <button type="button" class="order-type-btn" data-type="Dine-in / Takeaway">🍽️ Dine-in / Takeaway</button>
      </div>

      <div class="cart-form-fields">
        <input type="text" id="cartNameInput" class="cart-input" placeholder="Your Name *" required>
        <input type="tel" id="cartPhoneInput" class="cart-input" placeholder="WhatsApp Phone (03xx xxxxxxx)">
        <input type="text" id="cartAddressInput" class="cart-input" placeholder="Delivery Address / Sector">
        <input type="text" id="cartNotesInput" class="cart-input" placeholder="Special Instructions (e.g. extra raita)">
      </div>

      <div class="cart-totals-row">
        <span>Estimated Total:</span>
        <span id="cartTotalAmount">Rs. 0</span>
      </div>

      <button id="orderOnWhatsAppBtn" class="btn btn-whatsapp" style="width: 100%; font-size: 1rem;" disabled>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>
        <span>Send Order on WhatsApp</span>
      </button>
    </div>
  </aside>

  <!-- Gallery Lightbox Modal -->
  <div class="lightbox-modal" id="lightboxModal">
    <div class="lightbox-content">
      <button class="lightbox-close" id="lightboxClose" aria-label="Close Lightbox">&times;</button>
      <img src="" alt="" id="lightboxImg" class="lightbox-img">
      <div class="lightbox-caption" id="lightboxCaption"></div>
    </div>
  </div>

  <script>
    window.RESTRO_CONFIG = ${JSON.stringify(c)};
  </script>
  <script src="assets/app.js"></script>
</body>
</html>`;
}

async function build() {
  console.log('--- Starting AQVERO Multi-Restaurant Build ---');

  const clientSlugs = fs.readdirSync(CLIENTS_DIR).filter(item => {
    const full = path.join(CLIENTS_DIR, item);
    return fs.statSync(full).isDirectory() && fs.existsSync(path.join(full, 'config.json'));
  });

  console.log(`Discovered ${clientSlugs.length} client(s): ${clientSlugs.join(', ')}`);

  for (const slug of clientSlugs) {
    console.log(`Processing client: [${slug}]...`);
    const clientDir = path.join(CLIENTS_DIR, slug);
    const configPath = path.join(clientDir, 'config.json');
    const client = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    client.slug = slug;

    const outClientDir = path.join(DIST_DIR, slug);
    const outAssetsDir = path.join(outClientDir, 'assets');
    const outImagesDir = path.join(outAssetsDir, 'images');

    fs.mkdirSync(outImagesDir, { recursive: true });

    fs.copyFileSync(path.join(TEMPLATE_DIR, 'styles.css'), path.join(outAssetsDir, 'styles.css'));
    fs.copyFileSync(path.join(TEMPLATE_DIR, 'app.js'), path.join(outAssetsDir, 'app.js'));

    const imageMap = {};

    const clientLogoPath = path.join(clientDir, 'logo.png');
    if (fs.existsSync(clientLogoPath)) {
      const logoRes = await processImage(clientLogoPath, outImagesDir, 'logo');
      if (logoRes) imageMap['logo'] = logoRes;
    }

    const stockFiles = fs.readdirSync(STOCK_DIR).filter(f => f.endsWith('.jpg') || f.endsWith('.png') || f.endsWith('.webp'));
    for (const f of stockFiles) {
      const baseName = path.parse(f).name;
      const clientOwnPhoto = path.join(clientDir, 'photos', f);
      const srcFile = fs.existsSync(clientOwnPhoto) ? clientOwnPhoto : path.join(STOCK_DIR, f);

      const res = await processImage(srcFile, outImagesDir, baseName);
      if (res) {
        imageMap[f] = res;
      }
    }

    const clientPhotosDir = path.join(clientDir, 'photos');
    if (fs.existsSync(clientPhotosDir)) {
      const extraPhotos = fs.readdirSync(clientPhotosDir).filter(f => f.endsWith('.jpg') || f.endsWith('.png') || f.endsWith('.webp'));
      for (const ef of extraPhotos) {
        if (!imageMap[ef]) {
          const baseName = path.parse(ef).name;
          const res = await processImage(path.join(clientPhotosDir, ef), outImagesDir, baseName);
          if (res) imageMap[ef] = res;
        }
      }
    }

    const html = generateClientHtml(client, imageMap);
    fs.writeFileSync(path.join(outClientDir, 'index.html'), html, 'utf8');
    console.log(`  Done: dist/${slug}/index.html`);
  }

  console.log('\n--- AQVERO Build Finished Successfully! ---');
}

build().catch(err => {
  console.error('Build failed:', err);
  process.exit(1);
});

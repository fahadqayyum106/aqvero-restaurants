/**
 * AQVERO Multi-Restaurant Engine - Client Interactive Core
 */
(function () {
  'use strict';

  const cfg = window.RESTRO_CONFIG || {};

  // DOM Elements
  const navbar = document.getElementById('navbar');
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  const cartDrawer = document.getElementById('cartDrawer');
  const cartOverlay = document.getElementById('cartOverlay');
  const cartItemsList = document.getElementById('cartItemsList');
  const cartTotalAmount = document.getElementById('cartTotalAmount');
  const cartBadgeNav = document.getElementById('cartBadgeNav');
  const cartBadgeFab = document.getElementById('cartBadgeFab');
  const cartBadgeMobile = document.getElementById('cartBadgeMobile');
  const fabCart = document.getElementById('fabCart');
  const mBarCartBtn = document.getElementById('mBarCartBtn');
  const cartDrawerClose = document.getElementById('cartDrawerClose');
  const orderOnWhatsAppBtn = document.getElementById('orderOnWhatsAppBtn');
  const menuSearchInput = document.getElementById('menuSearchInput');
  const menuTabs = document.querySelectorAll('.menu-tab-btn');
  const bookingForm = document.getElementById('bookingForm');
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const langToggleBtn = document.getElementById('langToggleBtn');

  // State
  let cart = [];
  let isUrdu = false;
  let orderType = 'Delivery'; // or 'Dine-in / Takeaway'

  // Initialize
  function init() {
    setupScrollEffects();
    setupMobileNav();
    setupHoursAndLiveStatus();
    setupMenuFilters();
    setupCartEvents();
    setupBookingForm();
    setupGalleryLightbox();
    setupUrduToggle();
    renderCart();
  }

  // Sticky Scroll & Header State
  function setupScrollEffects() {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 40) {
        navbar && navbar.classList.add('scrolled');
      } else {
        navbar && navbar.classList.remove('scrolled');
      }
    }, { passive: true });
  }

  // Mobile Navigation
  function setupMobileNav() {
    if (menuToggle && navLinks) {
      menuToggle.addEventListener('click', () => {
        navLinks.classList.toggle('active');
      });

      // Close menu on link click
      navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
          navLinks.classList.remove('active');
        });
      });
    }
  }

  // Live Pakistan Time & Open/Closed Status
  function setupHoursAndLiveStatus() {
    const liveStatusElem = document.getElementById('liveStatusPill');
    if (!liveStatusElem || !cfg.hours || !cfg.hours.schedule) return;

    // Get current time in Pakistan (Asia/Karachi)
    const now = new Date();
    const pkDateString = now.toLocaleString("en-US", { timeZone: "Asia/Karachi" });
    const pkDate = new Date(pkDateString);

    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const currentDay = days[pkDate.getDay()];
    const currentHours = pkDate.getHours();
    const currentMinutes = pkDate.getMinutes();
    const currentTimeInMinutes = currentHours * 60 + currentMinutes;

    // Highlight today in hours table
    const tableRow = document.querySelector(`.hours-table tr[data-day="${currentDay}"]`);
    if (tableRow) {
      tableRow.classList.add('today');
      const dayCell = tableRow.querySelector('.day-name');
      if (dayCell && !dayCell.textContent.includes('(Today)')) {
        dayCell.textContent += ' (Today)';
      }
    }

    const todaySched = cfg.hours.schedule[currentDay];
    if (!todaySched) return;

    if (todaySched.is24Hours || (todaySched.open === '00:00' && (todaySched.close === '00:00' || todaySched.close === '24:00'))) {
      liveStatusElem.innerHTML = `
        <span class="status-indicator"></span>
        <span>Open now • Open 24 hours</span>
      `;
      liveStatusElem.className = 'status-pill status-open';
      return;
    }

    // Parse open/close
    const [openH, openM] = todaySched.open.split(':').map(Number);
    const [closeH, closeM] = todaySched.close.split(':').map(Number);

    const openMin = openH * 60 + openM;
    let closeMin = closeH * 60 + closeM;
    if (closeMin < openMin) {
      // Over midnight (e.g. closes at 00:30 or 02:00)
      closeMin += 24 * 60;
    }

    let isCurrentlyOpen = false;
    let normalizedCurrent = currentTimeInMinutes;
    if (currentTimeInMinutes < openMin && closeMin > 24 * 60) {
      normalizedCurrent += 24 * 60;
    }

    if (normalizedCurrent >= openMin && normalizedCurrent <= closeMin) {
      isCurrentlyOpen = true;
    }

    if (isCurrentlyOpen) {
      liveStatusElem.innerHTML = `
        <span class="status-indicator"></span>
        <span>Open now • Closes at ${formatTime(closeH, closeM)}</span>
      `;
      liveStatusElem.className = 'status-pill status-open';
    } else {
      liveStatusElem.innerHTML = `
        <span class="status-indicator"></span>
        <span>Closed • Opens at ${formatTime(openH, openM)}</span>
      `;
      liveStatusElem.className = 'status-pill status-closed';
    }
  }

  function formatTime(h, m) {
    const period = h >= 12 ? 'PM' : 'AM';
    const displayH = h % 12 === 0 ? 12 : h % 12;
    const displayM = m < 10 ? '0' + m : m;
    return `${displayH}:${displayM} ${period}`;
  }

  // Menu Search and Category Filtering
  function setupMenuFilters() {
    const itemCards = document.querySelectorAll('.menu-item-row');
    const categoryGroups = document.querySelectorAll('.menu-category-group');

    if (menuSearchInput) {
      menuSearchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase().trim();
        itemCards.forEach(card => {
          const name = (card.getAttribute('data-name') || '').toLowerCase();
          const desc = (card.getAttribute('data-desc') || '').toLowerCase();
          const match = name.includes(query) || desc.includes(query);
          card.style.display = match ? 'flex' : 'none';
        });

        // Hide empty category headers
        categoryGroups.forEach(group => {
          const visibleInGroup = group.querySelectorAll('.menu-item-row:not([style*="display: none"])');
          group.style.display = visibleInGroup.length > 0 ? 'block' : 'none';
        });
      });
    }

    menuTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        menuTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        const cat = tab.getAttribute('data-cat');
        if (cat === 'all') {
          categoryGroups.forEach(g => g.style.display = 'block');
          itemCards.forEach(c => c.style.display = 'flex');
        } else {
          categoryGroups.forEach(g => {
            const groupCat = g.getAttribute('data-cat');
            g.style.display = (groupCat === cat) ? 'block' : 'none';
          });
        }
      });
    });

    // Portion switch click handler
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('portion-btn')) {
        const wrap = e.target.closest('.portion-switch');
        const card = e.target.closest('.menu-item-row');
        if (!wrap || !card) return;

        wrap.querySelectorAll('.portion-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');

        const portion = e.target.getAttribute('data-portion');
        const price = e.target.getAttribute('data-price');
        const priceDisplay = card.querySelector('.dish-price-val');
        if (priceDisplay) {
          priceDisplay.textContent = Number(price).toLocaleString();
        }
        card.setAttribute('data-selected-portion', portion);
        card.setAttribute('data-selected-price', price);
      }
    });
  }

  // Cart Management
  function setupCartEvents() {
    const openCart = () => {
      cartDrawer && cartDrawer.classList.add('active');
      cartOverlay && cartOverlay.classList.add('active');
      document.body.style.overflow = 'hidden';
    };

    const closeCart = () => {
      cartDrawer && cartDrawer.classList.remove('active');
      cartOverlay && cartOverlay.classList.remove('active');
      document.body.style.overflow = '';
    };

    fabCart && fabCart.addEventListener('click', openCart);
    mBarCartBtn && mBarCartBtn.addEventListener('click', openCart);
    document.getElementById('navCartBtn') && document.getElementById('navCartBtn').addEventListener('click', openCart);
    cartDrawerClose && cartDrawerClose.addEventListener('click', closeCart);
    cartOverlay && cartOverlay.addEventListener('click', closeCart);

    // Add to cart buttons
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.btn-add-cart');
      if (!btn) return;

      const id = btn.getAttribute('data-id');
      const name = btn.getAttribute('data-name');
      const basePrice = Number(btn.getAttribute('data-price'));

      // Check if item has portion selection
      const parentRow = btn.closest('.menu-item-row');
      let portion = '';
      let finalPrice = basePrice;

      if (parentRow) {
        const selPortion = parentRow.getAttribute('data-selected-portion');
        const selPrice = parentRow.getAttribute('data-selected-price');
        if (selPortion) {
          portion = selPortion;
          finalPrice = Number(selPrice) || basePrice;
        }
      }

      addToCart(id, name, finalPrice, portion);

      // Button feedback
      const originalText = btn.innerHTML;
      btn.innerHTML = '✓';
      btn.style.background = '#22C55E';
      setTimeout(() => {
        btn.innerHTML = originalText;
        btn.style.background = '';
      }, 800);
    });

    // Order type buttons in cart
    document.querySelectorAll('.order-type-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.order-type-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        orderType = btn.getAttribute('data-type');
        const addrInput = document.getElementById('cartAddressInput');
        if (addrInput) {
          addrInput.placeholder = orderType === 'Delivery' ? 'Delivery Address / Sector' : 'Table # or Takeaway details';
        }
      });
    });

    // Checkout via WhatsApp
    if (orderOnWhatsAppBtn) {
      orderOnWhatsAppBtn.addEventListener('click', checkoutWhatsApp);
    }
  }

  function addToCart(id, name, price, portion) {
    const itemKey = portion ? `${id}-${portion}` : id;
    const existing = cart.find(i => i.key === itemKey);

    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({
        key: itemKey,
        id,
        name,
        price,
        portion,
        qty: 1
      });
    }
    renderCart();
  }

  function updateQty(key, delta) {
    const item = cart.find(i => i.key === key);
    if (!item) return;

    item.qty += delta;
    if (item.qty <= 0) {
      cart = cart.filter(i => i.key !== key);
    }
    renderCart();
  }

  function renderCart() {
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

    // Update badges
    if (cartBadgeNav) cartBadgeNav.textContent = totalItems;
    if (cartBadgeFab) cartBadgeFab.textContent = totalItems;
    if (cartBadgeMobile) cartBadgeMobile.textContent = totalItems;
    if (cartTotalAmount) cartTotalAmount.textContent = `Rs. ${subtotal.toLocaleString()}`;

    // Update list
    if (!cartItemsList) return;

    if (cart.length === 0) {
      cartItemsList.innerHTML = `
        <div class="cart-empty-state">
          <p>Your order is empty</p>
          <small style="color:var(--text-muted)">Select delicious items from the menu to build your WhatsApp order.</small>
        </div>
      `;
      if (orderOnWhatsAppBtn) orderOnWhatsAppBtn.disabled = true;
      return;
    }

    if (orderOnWhatsAppBtn) orderOnWhatsAppBtn.disabled = false;

    cartItemsList.innerHTML = cart.map(item => `
      <div class="cart-item-row">
        <div>
          <div class="cart-item-title">${item.name}</div>
          ${item.portion ? `<div class="cart-item-portion">(${item.portion.toUpperCase()})</div>` : ''}
          <div class="cart-item-price">Rs. ${(item.price * item.qty).toLocaleString()}</div>
        </div>
        <div class="cart-qty-ctrl">
          <button class="qty-btn" onclick="window.AQ_CART.update('${item.key}', -1)">−</button>
          <span class="qty-val">${item.qty}</span>
          <button class="qty-btn" onclick="window.AQ_CART.update('${item.key}', 1)">+</button>
        </div>
      </div>
    `).join('');
  }

  // Formats and launches the WhatsApp message
  function checkoutWhatsApp() {
    if (cart.length === 0) {
      alert('Please add at least one dish to your order.');
      return;
    }

    const nameInput = document.getElementById('cartNameInput');
    const phoneInput = document.getElementById('cartPhoneInput');
    const addressInput = document.getElementById('cartAddressInput');
    const notesInput = document.getElementById('cartNotesInput');

    const customerName = nameInput ? nameInput.value.trim() : '';
    const customerPhone = phoneInput ? phoneInput.value.trim() : '';
    const customerAddress = addressInput ? addressInput.value.trim() : '';
    const notes = notesInput ? notesInput.value.trim() : '';

    if (!customerName) {
      alert('Please enter your name.');
      nameInput && nameInput.focus();
      return;
    }

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

    let msg = `*🍽️ New Order - ${cfg.name}*\n`;
    msg += `-----------------------------------\n`;
    msg += `*Order Type:* ${orderType}\n`;
    msg += `*Customer:* ${customerName}\n`;
    if (customerPhone) msg += `*Contact:* ${customerPhone}\n`;
    if (customerAddress) msg += `*Address / Table:* ${customerAddress}\n`;
    if (notes) msg += `*Special Notes:* ${notes}\n`;
    msg += `-----------------------------------\n`;
    msg += `*ITEMS:*\n`;

    cart.forEach(item => {
      const portionText = item.portion ? ` (${item.portion.toUpperCase()})` : '';
      msg += `• ${item.qty}x ${item.name}${portionText} - Rs. ${(item.price * item.qty).toLocaleString()}\n`;
    });

    msg += `-----------------------------------\n`;
    msg += `*TOTAL AMOUNT:* Rs. ${subtotal.toLocaleString()}\n`;
    msg += `-----------------------------------\n`;
    msg += `_Sent via ${cfg.name} online portal_`;

    const whatsappNumber = cfg.contact && cfg.contact.whatsapp ? cfg.contact.whatsapp : '923305500777';
    const waUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg)}`;
    window.open(waUrl, '_blank');
  }

  // Table Reservation Form via WhatsApp
  function setupBookingForm() {
    if (!bookingForm) return;

    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('bookName').value.trim();
      const phone = document.getElementById('bookPhone').value.trim();
      const date = document.getElementById('bookDate').value;
      const time = document.getElementById('bookTime').value;
      const guests = document.getElementById('bookGuests').value;
      const area = document.getElementById('bookArea').value;
      const notes = document.getElementById('bookNotes').value.trim();

      let msg = `*📅 Table Reservation Request - ${cfg.name}*\n`;
      msg += `-----------------------------------\n`;
      msg += `*Name:* ${name}\n`;
      msg += `*Phone:* ${phone}\n`;
      msg += `*Date:* ${date}\n`;
      msg += `*Time:* ${time}\n`;
      msg += `*Guests:* ${guests} Persons\n`;
      msg += `*Seating Preference:* ${area}\n`;
      if (notes) msg += `*Special Requests:* ${notes}\n`;
      msg += `-----------------------------------\n`;
      msg += `_Please confirm my reservation._`;

      const whatsappNumber = cfg.contact && cfg.contact.whatsapp ? cfg.contact.whatsapp : '923305500777';
      const waUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg)}`;
      window.open(waUrl, '_blank');
    });
  }

  // Gallery Lightbox
  function setupGalleryLightbox() {
    const galleryItems = document.querySelectorAll('.gallery-item');
    if (!galleryItems.length || !lightboxModal) return;

    galleryItems.forEach(item => {
      item.addEventListener('click', () => {
        const fullSrc = item.getAttribute('data-full');
        const caption = item.getAttribute('data-caption') || '';
        if (lightboxImg) lightboxImg.src = fullSrc;
        if (lightboxCaption) lightboxCaption.textContent = caption;
        lightboxModal.classList.add('active');
        document.body.style.overflow = 'hidden';
      });
    });

    const closeLightbox = () => {
      lightboxModal.classList.remove('active');
      document.body.style.overflow = '';
    };

    lightboxClose && lightboxClose.addEventListener('click', closeLightbox);
    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightboxModal.classList.contains('active')) {
        closeLightbox();
      }
    });
  }

  // Urdu Toggle
  function setupUrduToggle() {
    if (!langToggleBtn || !cfg.urduSupport) return;

    langToggleBtn.addEventListener('click', () => {
      isUrdu = !isUrdu;
      document.body.classList.toggle('lang-ur', isUrdu);
      langToggleBtn.textContent = isUrdu ? 'English' : 'اردو';

      document.querySelectorAll('[data-en]').forEach(el => {
        const en = el.getAttribute('data-en');
        const ur = el.getAttribute('data-ur');
        if (isUrdu && ur) {
          el.textContent = ur;
        } else if (en) {
          el.textContent = en;
        }
      });
    });
  }

  // Expose global cart helper for onclick handlers
  window.AQ_CART = {
    update: updateQty,
    open: () => {
      cartDrawer && cartDrawer.classList.add('active');
      cartOverlay && cartOverlay.classList.add('active');
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

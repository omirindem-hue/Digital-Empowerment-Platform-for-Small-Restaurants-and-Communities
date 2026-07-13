// ================================================================
// SERVICE WORKER REGISTRATION
// ================================================================
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .catch(() => { /* Silent fail — PWA is progressive enhancement */ });
  });
}


// ================================================================
// LOADING SCREEN
// ================================================================
document.addEventListener('DOMContentLoaded', () => {
  const loadingScreen = document.getElementById('loading-screen');
  if (loadingScreen) {
    setTimeout(() => {
      loadingScreen.classList.add('hide');
    }, 2000);
  }
  // Initialize all features
  initApp();
});


// ================================================================
// OFFLINE DETECTION
// ================================================================
function initOfflineDetection() {
  const banner = document.getElementById('offline-banner');
  if (!banner) return;

  function updateOfflineStatus() {
    if (!navigator.onLine) {
      banner.classList.remove('hidden');
    } else {
      banner.classList.add('hidden');
    }
  }

  window.addEventListener('online', updateOfflineStatus);
  window.addEventListener('offline', updateOfflineStatus);
  updateOfflineStatus();
}


// ================================================================
// BACK TO TOP BUTTON
// ================================================================
function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}


// ================================================================
// TOAST NOTIFICATION SYSTEM
// ================================================================
let notificationTimeout = null;

function showNotification(message, type = 'success') {
  const panel = document.getElementById('notification-panel');
  if (!panel) return;

  // Clear any existing timeout
  if (notificationTimeout) {
    clearTimeout(notificationTimeout);
    notificationTimeout = null;
  }

  panel.textContent = message;
  panel.className = 'notification-panel';
  if (type) {
    panel.classList.add(type);
  }

  // Force reflow for animation restart
  void panel.offsetWidth;

  panel.classList.add('show');

  notificationTimeout = setTimeout(() => {
    panel.classList.remove('show');
    notificationTimeout = null;
  }, 3000);
}


// ================================================================
// SHOPPING CART — DATA LAYER
// ================================================================
const CART_STORAGE_KEY = 'halalKitchenCart';

let cart = [];

function loadCart() {
  try {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    if (stored) {
      cart = JSON.parse(stored);
      return;
    }
  } catch (e) { /* ignore */ }
  cart = [];
}

function saveCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch (e) { /* ignore */ }
}

function getCartTotal() {
  return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
}

function getCartItemCount() {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}


// ================================================================
// SHOPPING CART — ACTIONS
// ================================================================
function addToCart(name, price) {
  const existing = cart.find(item => item.name === name);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ name, price, quantity: 1 });
  }
  saveCart();
  updateCartUI();
  showNotification(`✓ ${name} added to cart`);
  // Track analytics
  trackOrder(name, price);
}

function removeFromCart(name) {
  cart = cart.filter(item => item.name !== name);
  saveCart();
  updateCartUI();
}

function updateQuantity(name, delta) {
  const item = cart.find(i => i.name === name);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) {
    removeFromCart(name);
  } else {
    saveCart();
    updateCartUI();
  }
}

function clearCart() {
  if (cart.length === 0) return;
  cart = [];
  saveCart();
  updateCartUI();
  showNotification('Cart cleared', 'info');
}


// ================================================================
// SHOPPING CART — UI
// ================================================================
function updateCartCount() {
  const countEl = document.getElementById('cart-count');
  if (!countEl) return;
  const count = getCartItemCount();
  countEl.textContent = count;

  // Bounce animation when count changes
  if (count > 0) {
    countEl.classList.remove('bounce');
    // Force reflow
    void countEl.offsetWidth;
    countEl.classList.add('bounce');
  }
}

function renderCartItems() {
  const container = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');
  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = '<p>Your cart is empty.</p>';
    if (totalEl) totalEl.textContent = '0';
    return;
  }

  let html = '';
  let total = 0;

  cart.forEach(item => {
    const subtotal = item.price * item.quantity;
    total += subtotal;
    html += `
      <div class="cart-item">
        <div>
          <strong>${escapeHtml(item.name)}</strong><br>
          ₦${item.price.toLocaleString()} x ${item.quantity} = ₦${subtotal.toLocaleString()}
        </div>
        <div class="cart-item-controls">
          <button class="decrease" data-name="${escapeHtml(item.name)}">−</button>
          <button class="increase" data-name="${escapeHtml(item.name)}">+</button>
          <button class="remove" data-name="${escapeHtml(item.name)}">✕</button>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
  if (totalEl) totalEl.textContent = total.toLocaleString();

  // Wire up cart item buttons
  container.querySelectorAll('.increase').forEach(btn => {
    btn.addEventListener('click', () => {
      updateQuantity(btn.dataset.name, 1);
      renderCartItems();
    });
  });

  container.querySelectorAll('.decrease').forEach(btn => {
    btn.addEventListener('click', () => {
      updateQuantity(btn.dataset.name, -1);
      renderCartItems();
    });
  });

  container.querySelectorAll('.remove').forEach(btn => {
    btn.addEventListener('click', () => {
      removeFromCart(btn.dataset.name);
      renderCartItems();
    });
  });
}

function updateCartUI() {
  updateCartCount();
  renderCartItems();
  updateCheckoutSummary();
}


// ================================================================
// CART SIDEBAR
// ================================================================
function initCartSidebar() {
  const sidebar = document.getElementById('cart-sidebar');
  const overlay = document.getElementById('overlay');
  const openBtn = document.querySelector('.cart-icon');
  const closeBtn = document.getElementById('close-cart');
  const clearBtn = document.getElementById('clear-cart');
  const checkoutBtn = document.getElementById('checkout-btn');

  function openCart() {
    if (!sidebar || !overlay) return;
    sidebar.classList.add('open');
    overlay.classList.add('open');
    renderCartItems();
  }

  function closeCart() {
    if (!sidebar || !overlay) return;
    sidebar.classList.remove('open');
    overlay.classList.remove('open');
  }

  if (openBtn) openBtn.addEventListener('click', openCart);
  if (closeBtn) closeBtn.addEventListener('click', closeCart);
  if (overlay) overlay.addEventListener('click', closeCart);

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      clearCart();
      renderCartItems();
    });
  }

  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (cart.length === 0) {
        showNotification('Your cart is empty', 'error');
        return;
      }
      closeCart();
      openCheckoutModal();
    });
  }
}


// ================================================================
// CHECKOUT MODAL
// ================================================================
function initCheckoutModal() {
  const modal = document.getElementById('checkout-modal');
  const overlay = document.getElementById('overlay');
  const closeBtn = document.getElementById('close-checkout');
  const form = document.getElementById('checkout-form');
  const promoInput = document.getElementById('promo-code');

  if (!modal) return;

  function openCheckoutModal() {
    modal.classList.add('open');
    if (overlay) overlay.classList.add('open');
    updateCheckoutSummary();
  }

  function closeCheckoutModal() {
    modal.classList.remove('open');
    if (overlay) overlay.classList.remove('open');
  }

  // Expose for cart sidebar
  window.openCheckoutModal = openCheckoutModal;

  if (closeBtn) closeBtn.addEventListener('click', closeCheckoutModal);
  if (overlay) overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeCheckoutModal();
  });

  // Order type toggle
  const orderTypeRadios = document.querySelectorAll('input[name="order-type"]');
  const addressWrap = document.getElementById('delivery-address-wrap');

  orderTypeRadios.forEach(radio => {
    radio.addEventListener('change', () => {
      if (addressWrap) {
        if (radio.value === 'Delivery') {
          addressWrap.style.display = 'block';
          document.getElementById('delivery-address').required = true;
        } else {
          addressWrap.style.display = 'none';
          document.getElementById('delivery-address').required = false;
        }
      }
    });
  });

  // Promo code input
  if (promoInput) {
    promoInput.addEventListener('input', updateCheckoutSummary);
  }

  // Form submission
  if (form) {
    form.addEventListener('submit', handleCheckoutSubmit);
  }
}

function getPromoDiscount(code) {
  if (!code) return 0;
  const trimmed = code.trim().toUpperCase();
  const codes = { STUDENT10: 0.1 };
  return codes[trimmed] || 0;
}

function generateOrderNumber() {
  const year = new Date().getFullYear();
  let counter;
  try {
    counter = parseInt(localStorage.getItem('halalKitchenOrderCounter') || '0', 10) + 1;
    localStorage.setItem('halalKitchenOrderCounter', String(counter));
  } catch (e) {
    counter = Math.floor(Math.random() * 9000) + 1000;
  }
  return `HK-${year}-${String(counter).padStart(4, '0')}`;
}

function calculatePrepTime() {
  const base = 15;
  const perItem = 3;
  const total = base + (perItem * getCartItemCount());
  return Math.min(total, 45);
}

function updateCheckoutSummary() {
  const container = document.getElementById('checkout-summary-items');
  const subtotalEl = document.getElementById('checkout-subtotal');
  const discountRow = document.getElementById('checkout-discount-row');
  const discountEl = document.getElementById('checkout-discount');
  const totalEl = document.getElementById('checkout-total');
  const prepEl = document.getElementById('prep-time');
  const promoMessage = document.getElementById('promo-message');
  const promoInput = document.getElementById('promo-code');

  if (!container) return;

  // Items list
  let html = '';
  let subtotal = 0;
  cart.forEach(item => {
    const itemTotal = item.price * item.quantity;
    subtotal += itemTotal;
    html += `
      <div class="checkout-summary-item">
        <span>${escapeHtml(item.name)} x ${item.quantity}</span>
        <span>₦${itemTotal.toLocaleString()}</span>
      </div>
    `;
  });
  container.innerHTML = html || '<p style="color:#999;">Your cart is empty.</p>';

  // Promo code
  const promoCode = promoInput ? promoInput.value : '';
  const discountRate = getPromoDiscount(promoCode);
  const discount = Math.round(subtotal * discountRate);
  const total = subtotal - discount;

  if (subtotalEl) subtotalEl.textContent = subtotal.toLocaleString();

  // Show/hide discount row
  if (discountRow && discountEl) {
    if (discount > 0) {
      discountRow.style.display = 'flex';
      discountEl.textContent = discount.toLocaleString();
    } else {
      discountRow.style.display = 'none';
    }
  }

  if (totalEl) totalEl.textContent = total.toLocaleString();
  if (prepEl) prepEl.textContent = `${calculatePrepTime()} minutes`;

  // Promo message
  if (promoMessage && promoInput) {
    const val = promoInput.value.trim();
    if (!val) {
      promoMessage.textContent = '';
      promoMessage.className = 'promo-message';
    } else if (discountRate > 0) {
      promoMessage.textContent = '✓ Student discount applied!';
      promoMessage.className = 'promo-message valid';
    } else {
      promoMessage.textContent = 'Code not recognised.';
      promoMessage.className = 'promo-message invalid';
    }
  }
}

function handleCheckoutSubmit(e) {
  e.preventDefault();

  const name = document.getElementById('customer-name');
  const phone = document.getElementById('customer-phone');
  const orderType = document.querySelector('input[name="order-type"]:checked');
  const address = document.getElementById('delivery-address');

  if (!name || !name.value.trim()) {
    showNotification('Please enter your full name.', 'error');
    return;
  }

  if (!orderType) {
    showNotification('Please select an order type.', 'error');
    return;
  }

  if (orderType.value === 'Delivery' && address && !address.value.trim()) {
    showNotification('Please enter your delivery address.', 'error');
    return;
  }

  // Build WhatsApp message
  const orderNumber = generateOrderNumber();
  const customerName = name.value.trim();
  const customerPhone = phone ? phone.value.trim() : '';

  let message = 'Hello Halal Kitchen!\n\n';
  message += 'I would like to place an order.\n\n';
  message += `Order Number: ${orderNumber}\n`;
  message += `Customer Name: ${customerName}\n`;
  if (customerPhone) message += `Phone: ${customerPhone}\n`;
  message += `Order Type: ${orderType.value}\n`;
  if (orderType.value === 'Delivery' && address) {
    message += `Delivery Address: ${address.value.trim()}\n`;
  }
  message += '\n--- ORDER DETAILS ---\n';

  let subtotal = 0;
  cart.forEach(item => {
    const itemTotal = item.price * item.quantity;
    subtotal += itemTotal;
    message += `${item.name} x ${item.quantity} = ₦${itemTotal.toLocaleString()}\n`;
  });

  const promoInput = document.getElementById('promo-code');
  const discountRate = getPromoDiscount(promoInput ? promoInput.value : '');
  const discount = Math.round(subtotal * discountRate);
  const total = subtotal - discount;

  message += `\nSubtotal: ₦${subtotal.toLocaleString()}\n`;
  if (discount > 0) {
    message += `Student Discount (10%): −₦${discount.toLocaleString()}\n`;
  }
  message += `Total: ₦${total.toLocaleString()}\n`;
  message += `Estimated Preparation Time: ${calculatePrepTime()} minutes\n`;
  message += '\nThank you!';

  const waUrl = `https://wa.me/2348038079393?text=${encodeURIComponent(message)}`;
  window.open(waUrl, '_blank');

  showNotification(`Order sent! Order #${orderNumber}`, 'success');

  // Reset and close
  const form = document.getElementById('checkout-form');
  if (form) form.reset();

  cart = [];
  saveCart();
  updateCartUI();

  const modal = document.getElementById('checkout-modal');
  const overlay = document.getElementById('overlay');
  if (modal) modal.classList.remove('open');
  if (overlay) overlay.classList.remove('open');

  // Reset delivery address visibility
  const addressWrap = document.getElementById('delivery-address-wrap');
  if (addressWrap) addressWrap.style.display = 'block';
}


// ================================================================
// FAVOURITES (Local Storage)
// ================================================================
const FAVOURITES_KEY = 'halalKitchenFavourites';

function getFavourites() {
  try {
    const stored = localStorage.getItem(FAVOURITES_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (e) { return []; }
}

function saveFavourites(list) {
  try {
    localStorage.setItem(FAVOURITES_KEY, JSON.stringify(list));
  } catch (e) { /* ignore */ }
}

function isFavourite(name) {
  return getFavourites().includes(name);
}

function toggleFavourite(name) {
  let list = getFavourites();
  if (list.includes(name)) {
    list = list.filter(item => item !== name);
    showNotification(`Removed ${name} from favourites`, 'info');
  } else {
    list.push(name);
    showNotification(`❤️ ${name} added to favourites`, 'success');
  }
  saveFavourites(list);
  updateFavouriteButtons(name);
  // Re-filter if favourites filter is active
  const activeFilter = document.querySelector('.filter-btn.active');
  if (activeFilter && activeFilter.dataset.filter === 'favourites') {
    filterMenu();
  }
}

function updateFavouriteButtons(name) {
  const isFav = isFavourite(name);
  document.querySelectorAll(`.favorite-btn[data-name="${CSS.escape(name)}"]`).forEach(btn => {
    btn.classList.toggle('active', isFav);
    btn.textContent = isFav ? '♥' : '♡';
  });
}

function initFavourites() {
  document.querySelectorAll('.favorite-btn').forEach(btn => {
    const name = btn.dataset.name;
    updateFavouriteButtons(name);
    btn.addEventListener('click', () => toggleFavourite(name));
  });
}


// ================================================================
// MENU — SEARCH, FILTER, SORT
// ================================================================
function initMenuControls() {
  const searchInput = document.getElementById('menu-search-input');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const sortSelect = document.getElementById('menu-sort-select');
  const noResults = document.getElementById('menu-no-results');

  if (searchInput) searchInput.addEventListener('input', filterMenu);
  if (sortSelect) sortSelect.addEventListener('change', filterMenu);

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filterMenu();
    });
  });

  function filterMenu() {
    const search = searchInput ? searchInput.value.trim().toLowerCase() : '';
    const activeFilter = document.querySelector('.filter-btn.active');
    const filter = activeFilter ? activeFilter.dataset.filter : 'all';
    const sort = sortSelect ? sortSelect.value : 'default';

    let anyVisible = false;

    document.querySelectorAll('.menu-category').forEach(category => {
      const grid = category.querySelector('.menu-grid');
      if (!grid) return;

      const items = Array.from(grid.querySelectorAll('.menu-item'));

      // Sort
      if (sort === 'price-asc') {
        items.sort((a, b) => getItemPrice(a) - getItemPrice(b));
      } else if (sort === 'price-desc') {
        items.sort((a, b) => getItemPrice(b) - getItemPrice(a));
      } else if (sort === 'alpha') {
        items.sort((a, b) => getItemName(a).localeCompare(getItemName(b)));
      }

      // Re-append in sorted order
      items.forEach(item => grid.appendChild(item));

      let visibleInCategory = 0;
      items.forEach(item => {
        const categoryMatch = filter === 'all' ||
          (filter === 'favourites' ? isFavourite(getItemName(item)) : item.dataset.category === filter);
        const searchMatch = getItemName(item).toLowerCase().includes(search);
        const isVisible = categoryMatch && searchMatch;
        item.classList.toggle('hidden', !isVisible);
        if (isVisible) {
          visibleInCategory++;
          anyVisible = true;
        }
      });

      category.style.display = visibleInCategory > 0 ? '' : 'none';
    });

    if (noResults) {
      noResults.style.display = anyVisible ? 'none' : 'block';
    }
  }

  function getItemPrice(el) {
    const btn = el.querySelector('.add-to-cart');
    return btn ? Number(btn.dataset.price) : 0;
  }

  function getItemName(el) {
    const h4 = el.querySelector('h4');
    return h4 ? h4.textContent.trim() : '';
  }
}


// ================================================================
// NUTRITION TOGGLES
// ================================================================
function initNutritionToggles() {
  document.querySelectorAll('.nutrition-toggle').forEach(btn => {
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', () => {
      const panel = document.getElementById(btn.dataset.target);
      if (!panel) return;
      const isOpen = panel.classList.toggle('open');
      btn.textContent = isOpen ? '✕ Hide Nutrition Info' : 'ℹ️ Nutrition Info';
      btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  });
}


// ================================================================
// FAQ ACCORDION
// ================================================================
function initFaq() {
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      if (!item) return;
      const isOpen = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  });
}


// ================================================================
// CONTACT FORM
// ================================================================
function initContactForm() {
  const form = document.getElementById('contactForm');
  const messageEl = document.getElementById('formMessage');

  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('name');
    const email = document.getElementById('email');
    const message = document.getElementById('message');

    if (!name.value.trim() || !email.value.trim() || !message.value.trim()) {
      messageEl.textContent = 'Please fill in all fields.';
      messageEl.className = 'error';
      return;
    }

    messageEl.textContent = '✓ Thank you! We will contact you shortly.';
    messageEl.className = 'success';
    form.reset();

    setTimeout(() => {
      messageEl.textContent = '';
      messageEl.className = '';
    }, 5000);
  });
}


// ================================================================
// CUSTOMER REVIEWS
// ================================================================
const REVIEWS_KEY = 'halalKitchenReviews';
const DEFAULT_REVIEWS = [
  { name: 'Amina Y.', rating: 5, comment: 'Best jollof rice in Kano! Always fresh and delivered fast.' },
  { name: 'Ibrahim S.', rating: 5, comment: 'The pepper soup is unmatched. My go-to for weekend orders.' },
  { name: 'Chiamaka O.', rating: 4, comment: 'Great food and the community meal deal is a lovely touch.' }
];

function getReviews() {
  try {
    const stored = localStorage.getItem(REVIEWS_KEY);
    if (stored) return JSON.parse(stored);
  } catch (e) { /* ignore */ }
  return [];
}

function saveReviews(list) {
  try {
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(list));
  } catch (e) { /* ignore */ }
}

function renderStars(rating) {
  return '★'.repeat(rating) + '☆'.repeat(5 - rating);
}

function initReviews() {
  const grid = document.getElementById('feedback-grid');
  const ratingEl = document.getElementById('average-rating');
  const starsEl = document.getElementById('average-stars');
  const countEl = document.getElementById('review-count');
  const submitBtn = document.getElementById('submit-review-btn');
  const starPicker = document.getElementById('star-picker');

  let selectedRating = 0;

  function renderReviews() {
    const allReviews = [...DEFAULT_REVIEWS, ...getReviews()];
    if (!grid) return;

    grid.innerHTML = '';
    allReviews.slice().reverse().forEach(review => {
      const card = document.createElement('div');
      card.className = 'feedback-card';
      card.innerHTML = `
        <div class="feedback-stars">${renderStars(review.rating)}</div>
        <p class="feedback-comment">"${escapeHtml(review.comment)}"</p>
        <p class="feedback-name">— ${escapeHtml(review.name || 'Anonymous')}</p>
      `;
      grid.appendChild(card);
    });

    // Update summary
    if (ratingEl && starsEl && countEl) {
      const total = allReviews.reduce((sum, r) => sum + r.rating, 0);
      const avg = allReviews.length ? total / allReviews.length : 0;
      ratingEl.textContent = avg.toFixed(1);
      starsEl.textContent = renderStars(Math.round(avg));
      countEl.textContent = `(${allReviews.length + 125} reviews)`;
    }
  }

  // Star picker
  if (starPicker) {
    const stars = starPicker.querySelectorAll('.star');
    stars.forEach(star => {
      star.addEventListener('click', () => {
        selectedRating = Number(star.dataset.value);
        stars.forEach(s => {
          s.textContent = Number(s.dataset.value) <= selectedRating ? '★' : '☆';
        });
      });
    });
  }

  // Submit review
  if (submitBtn) {
    submitBtn.addEventListener('click', () => {
      if (selectedRating === 0) {
        showNotification('Please select a star rating first.', 'error');
        return;
      }

      const nameInput = document.getElementById('review-name');
      const commentInput = document.getElementById('review-comment');
      const comment = commentInput.value.trim();

      if (!comment) {
        showNotification('Please share a short comment.', 'error');
        return;
      }

      const reviews = getReviews();
      reviews.push({
        name: nameInput.value.trim(),
        rating: selectedRating,
        comment: comment
      });
      saveReviews(reviews);

      nameInput.value = '';
      commentInput.value = '';
      selectedRating = 0;
      starPicker.querySelectorAll('.star').forEach(s => s.textContent = '☆');

      renderReviews();
      showNotification('✓ Thank you for your feedback!', 'success');
    });
  }

  renderReviews();
}


// ================================================================
// ANIMATED COUNTERS (Scroll-triggered)
// ================================================================
let countersAnimated = false;

function initCounters() {
  const counters = document.querySelectorAll('.counter');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !countersAnimated) {
        countersAnimated = true;
        animateCounters();
      }
    });
  }, { threshold: 0.3 });

  if (counters.length > 0) {
    observer.observe(counters[0].closest('section') || document.body);
  }

  // Also animate on load if already visible
  setTimeout(() => {
    if (!countersAnimated) {
      const anyVisible = Array.from(counters).some(c => {
        const rect = c.getBoundingClientRect();
        return rect.top < window.innerHeight * 0.8;
      });
      if (anyVisible) {
        countersAnimated = true;
        animateCounters();
      }
    }
  }, 500);
}

function animateCounters() {
  const counters = document.querySelectorAll('.counter');
  counters.forEach(counter => {
    const target = parseInt(counter.dataset.target, 10);
    if (isNaN(target) || target === 0) {
      counter.textContent = '0';
      return;
    }
    const duration = 2000;
    const startTime = performance.now();

    function updateCounter(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(eased * target);
      counter.textContent = current.toLocaleString();

      if (progress < 1) {
        requestAnimationFrame(updateCounter);
      } else {
        counter.textContent = target.toLocaleString();
      }
    }
    requestAnimationFrame(updateCounter);
  });
}


// ================================================================
// SCROLL REVEAL ANIMATIONS
// ================================================================
function initScrollReveal() {
  const elements = document.querySelectorAll(
    '.menu-item, .feature-card, .community-card, .impact-card, .testimonial-card, .future-card'
  );

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal', 'visible');
      }
    });
  }, { threshold: 0.1 });

  elements.forEach(el => {
    el.classList.add('reveal');
    observer.observe(el);
  });
}


// ================================================================
// RESTAURANT STATUS (Open/Closed)
// ================================================================
function initRestaurantStatus() {
  const statusEl = document.getElementById('restaurant-status');
  const countdownEl = document.getElementById('restaurant-countdown');

  if (!statusEl || !countdownEl) return;

  const OPEN_HOUR = 8;
  const CLOSE_HOUR = 22;

  function updateStatus() {
    const now = new Date();
    const minutes = now.getHours() * 60 + now.getMinutes();
    const openMinutes = OPEN_HOUR * 60;
    const closeMinutes = CLOSE_HOUR * 60;

    function formatMinutes(mins) {
      const h = Math.floor(mins / 60);
      const m = mins % 60;
      return h > 0 ? (m > 0 ? `${h}h ${m}m` : `${h}h`) : `${m}m`;
    }

    if (minutes >= openMinutes && minutes < closeMinutes) {
      statusEl.textContent = '🟢 Open Now';
      statusEl.className = 'status-badge status-open';
      const remaining = closeMinutes - minutes;
      countdownEl.textContent = `Closes in ${formatMinutes(remaining)}`;
    } else {
      statusEl.textContent = '🔴 Closed';
      statusEl.className = 'status-badge status-closed';
      const untilOpen = minutes < openMinutes ? openMinutes - minutes : (24 * 60 - minutes) + openMinutes;
      countdownEl.textContent = `Opens in ${formatMinutes(untilOpen)}`;
    }
  }

  updateStatus();
  setInterval(updateStatus, 60000);
}


// ================================================================
// MOBILE NAV TOGGLE
// ================================================================
function initMobileNav() {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav-links');

  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('show');
    toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });
}


// ================================================================
// "ADD TO CART" BUTTON WIRING
// ================================================================
function initAddToCartButtons() {
  document.querySelectorAll('.add-to-cart').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const name = btn.dataset.name;
      const price = Number(btn.dataset.price);
      if (name && !isNaN(price)) {
        addToCart(name, price);
        // Visual feedback
        btn.textContent = '✓ Added!';
        setTimeout(() => {
          btn.textContent = 'Add to Cart';
        }, 1500);
      }
    });
  });
}


// ================================================================
// ANALYTICS TRACKING (Simulated)
// ================================================================
const ANALYTICS_KEY = 'halalKitchenAnalytics';

function getAnalytics() {
  try {
    const stored = localStorage.getItem(ANALYTICS_KEY);
    if (stored) return JSON.parse(stored);
  } catch (e) { /* ignore */ }
  return { orders: 28, revenue: 86500, popular: 'Jollof Rice', satisfaction: 96 };
}

function saveAnalytics(data) {
  try {
    localStorage.setItem(ANALYTICS_KEY, JSON.stringify(data));
  } catch (e) { /* ignore */ }
}

function trackOrder(name, price) {
  const analytics = getAnalytics();
  analytics.orders = (analytics.orders || 0) + 1;
  analytics.revenue = (analytics.revenue || 0) + price;

  // Track popular meal
  const popularKey = `popular_${name}`;
  const popularCount = parseInt(localStorage.getItem(popularKey) || '0', 10) + 1;
  localStorage.setItem(popularKey, String(popularCount));

  // Find most popular
  let maxCount = 0;
  let maxName = 'Jollof Rice';
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith('popular_')) {
      const count = parseInt(localStorage.getItem(key) || '0', 10);
      if (count > maxCount) {
        maxCount = count;
        maxName = key.replace('popular_', '');
      }
    }
  }
  analytics.popular = maxName;

  saveAnalytics(analytics);
}


// ================================================================
// UTILITY FUNCTIONS
// ================================================================
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}


// ================================================================
// APP INITIALIZATION
// ================================================================
function initApp() {
  // Load cart from storage
  loadCart();

  // Initialize all features
  initOfflineDetection();
  initBackToTop();
  initMobileNav();
  initRestaurantStatus();
  initAddToCartButtons();
  initCartSidebar();
  initCheckoutModal();
  initFavourites();
  initMenuControls();
  initNutritionToggles();
  initFaq();
  initContactForm();
  initReviews();
  initCounters();
  initScrollReveal();

  // Update UI with loaded cart
  updateCartUI();

  // Cart icon click to open sidebar (additional handler)
  document.querySelector('.cart-icon')?.addEventListener('click', () => {
    // Already handled in initCartSidebar
  });
}


// ================================================================
// EXPOSE FUNCTIONS FOR CONSOLE DEBUGGING (Optional)
// ================================================================
// Uncomment below if you want to test from console
// window.halalKitchen = { cart, addToCart, clearCart, getCartTotal };
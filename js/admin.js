// ================================================================
// ADMIN DASHBOARD — Restaurant Digital Empowerment Platform
// ================================================================

// ================================================================
// CONSTANTS & CONFIGURATION
// ================================================================
const MEALS_KEY = 'halalKitchenAdminMeals';
const SESSION_KEY = 'halalKitchenAdminLoggedIn';
const DEMO_PASSCODE = 'admin123';

const CATEGORY_LABELS = {
  'rice': 'Rice',
  'swallow': 'Swallow',
  'pepper-soup': 'Pepper Soup',
  'drinks': 'Drinks'
};

const DEFAULT_MEALS = [
  { name: 'Jollof Rice', category: 'rice', price: 3000, available: true },
  { name: 'Fried Rice', category: 'rice', price: 3200, available: true },
  { name: 'Ofada Rice', category: 'rice', price: 3500, available: true },
  { name: 'White Rice', category: 'rice', price: 3500, available: true },
  { name: 'Coconut Rice', category: 'rice', price: 3500, available: true },
  { name: 'Pounded Yam', category: 'swallow', price: 2500, available: true },
  { name: 'Eba', category: 'swallow', price: 1800, available: true },
  { name: 'Fufu', category: 'swallow', price: 2500, available: true },
  { name: 'Semovita', category: 'swallow', price: 2800, available: true },
  { name: 'Amala', category: 'swallow', price: 2000, available: true },
  { name: 'Goat Meat Pepper Soup', category: 'pepper-soup', price: 4500, available: true },
  { name: 'Chicken Pepper Soup', category: 'pepper-soup', price: 4500, available: true },
  { name: 'Yummy Chicken Pepper Soup', category: 'pepper-soup', price: 4500, available: true },
  { name: 'Cat Fish Pepper Soup', category: 'pepper-soup', price: 4500, available: true },
  { name: 'Zobo', category: 'drinks', price: 1000, available: true },
  { name: 'Fura da nono', category: 'drinks', price: 1500, available: true },
  { name: 'Kunu Zaki', category: 'drinks', price: 1000, available: true },
  { name: 'Kunu Aya', category: 'drinks', price: 1000, available: true },
  { name: 'Kunu Gyada', category: 'drinks', price: 1000, available: true }
];


// ================================================================
// DATA LAYER — CRUD operations on localStorage
// ================================================================
let meals = [];

function loadMeals() {
  try {
    const stored = localStorage.getItem(MEALS_KEY);
    if (stored) {
      meals = JSON.parse(stored);
      return meals;
    }
  } catch (e) { /* ignore */ }
  // Seed defaults
  meals = DEFAULT_MEALS.map((m, i) => ({ id: i + 1, ...m }));
  saveMeals();
  return meals;
}

function saveMeals() {
  try {
    localStorage.setItem(MEALS_KEY, JSON.stringify(meals));
  } catch (e) { /* ignore */ }
}

function getNextId() {
  return meals.reduce((max, m) => Math.max(max, m.id), 0) + 1;
}

function addMeal(meal) {
  meal.id = getNextId();
  meals.push(meal);
  saveMeals();
}

function updateMealPrice(id, newPrice) {
  const meal = meals.find(m => m.id === id);
  if (meal) {
    meal.price = newPrice;
    saveMeals();
    return true;
  }
  return false;
}

function updateMealAvailability(id, available) {
  const meal = meals.find(m => m.id === id);
  if (meal) {
    meal.available = available;
    saveMeals();
    return true;
  }
  return false;
}

function deleteMeal(id) {
  meals = meals.filter(m => m.id !== id);
  saveMeals();
}

function resetToDefault() {
  meals = DEFAULT_MEALS.map((m, i) => ({ id: i + 1, ...m }));
  saveMeals();
}


// ================================================================
// ANALYTICS DATA (from customer side)
// ================================================================
function getAnalytics() {
  try {
    const stored = localStorage.getItem('halalKitchenAnalytics');
    if (stored) return JSON.parse(stored);
  } catch (e) { /* ignore */ }
  return { orders: 28, revenue: 86500, popular: 'Jollof Rice', satisfaction: 96 };
}


// ================================================================
// RENDERING — Stats
// ================================================================
function renderStats() {
  const total = document.getElementById('stat-total');
  const available = document.getElementById('stat-available');
  const unavailable = document.getElementById('stat-unavailable');
  const vendors = document.getElementById('stat-vendors');

  if (total) total.textContent = meals.length;
  if (available) available.textContent = meals.filter(m => m.available).length;
  if (unavailable) unavailable.textContent = meals.filter(m => !m.available).length;
  if (vendors) vendors.textContent = '18'; // Static demo value
}


// ================================================================
// RENDERING — Analytics Cards
// ================================================================
function renderAnalytics() {
  const data = getAnalytics();

  const ordersEl = document.getElementById('analytics-orders');
  const revenueEl = document.getElementById('analytics-revenue');
  const popularEl = document.getElementById('analytics-popular');
  const satisfactionEl = document.getElementById('analytics-satisfaction');

  if (ordersEl) ordersEl.textContent = data.orders || 0;
  if (revenueEl) revenueEl.textContent = `₦${(data.revenue || 0).toLocaleString()}`;
  if (popularEl) popularEl.textContent = data.popular || 'Jollof Rice';
  if (satisfactionEl) satisfactionEl.textContent = `${data.satisfaction || 96}%`;

  // Community Impact (static demo values)
  const digitizedEl = document.getElementById('community-digitized');
  const jobsEl = document.getElementById('community-jobs');
  const mealsEl = document.getElementById('community-meals');
  const co2El = document.getElementById('community-co2');

  if (digitizedEl) digitizedEl.textContent = '18';
  if (jobsEl) jobsEl.textContent = '56';
  if (mealsEl) mealsEl.textContent = '2,450';
  if (co2El) co2El.textContent = '85 kg';
}


// ================================================================
// RENDERING — Menu Table
// ================================================================
function renderTable() {
  const tbody = document.getElementById('meals-table-body');
  const noMessage = document.getElementById('no-meals-message');
  const filter = document.getElementById('category-filter')?.value || 'all';

  if (!tbody) return;

  const visible = filter === 'all' ? meals : meals.filter(m => m.category === filter);

  if (noMessage) {
    noMessage.classList.toggle('hidden', visible.length > 0);
  }

  tbody.innerHTML = '';

  visible.forEach(meal => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${escapeHtml(meal.name)}</td>
      <td><span class="category-pill">${CATEGORY_LABELS[meal.category] || meal.category}</span></td>
      <td>
        <div class="price-cell">
          <input type="number" min="0" value="${meal.price}" data-id="${meal.id}" class="price-input">
          <button type="button" class="price-save-btn" data-id="${meal.id}">Save</button>
        </div>
      </td>
      <td>
        <label class="availability-toggle">
          <input type="checkbox" class="availability-input" data-id="${meal.id}" ${meal.available ? 'checked' : ''}>
          <span class="toggle-slider"></span>
        </label>
        <span class="availability-label ${meal.available ? 'available' : 'unavailable'}" data-label-id="${meal.id}">
          ${meal.available ? 'Available' : 'Unavailable'}
        </span>
      </td>
      <td>
        <button type="button" class="delete-btn" data-id="${meal.id}">Delete</button>
      </td>
    `;
    tbody.appendChild(row);
  });

  renderStats();
}


// ================================================================
// TABLE EVENT HANDLERS
// ================================================================
function wireTableEvents() {
  const tbody = document.getElementById('meals-table-body');
  if (!tbody) return;

  // Price save
  tbody.addEventListener('click', (e) => {
    if (e.target.classList.contains('price-save-btn')) {
      const id = Number(e.target.dataset.id);
      const input = tbody.querySelector(`.price-input[data-id="${id}"]`);
      if (!input) return;
      const price = Number(input.value);
      if (isNaN(price) || price < 0) {
        alert('Please enter a valid price.');
        return;
      }
      updateMealPrice(id, price);
      renderStats();
      e.target.textContent = 'Saved ✓';
      setTimeout(() => { e.target.textContent = 'Save'; }, 1200);
    }

    // Delete
    if (e.target.classList.contains('delete-btn')) {
      const id = Number(e.target.dataset.id);
      const meal = meals.find(m => m.id === id);
      if (meal && confirm(`Delete "${meal.name}" from the menu?`)) {
        deleteMeal(id);
        renderTable();
      }
    }
  });

  // Availability toggle
  tbody.addEventListener('change', (e) => {
    if (e.target.classList.contains('availability-input')) {
      const id = Number(e.target.dataset.id);
      const available = e.target.checked;
      updateMealAvailability(id, available);

      const label = tbody.querySelector(`[data-label-id="${id}"]`);
      if (label) {
        label.textContent = available ? 'Available' : 'Unavailable';
        label.className = `availability-label ${available ? 'available' : 'unavailable'}`;
      }
      renderStats();
    }
  });
}


// ================================================================
// ADD MEAL FORM
// ================================================================
function wireAddMealForm() {
  const form = document.getElementById('add-meal-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const nameInput = document.getElementById('new-meal-name');
    const categoryInput = document.getElementById('new-meal-category');
    const priceInput = document.getElementById('new-meal-price');
    const availableInput = document.getElementById('new-meal-available');

    const name = nameInput.value.trim();
    const category = categoryInput.value;
    const price = Number(priceInput.value);

    if (!name || !category || isNaN(price) || price < 0) {
      alert('Please fill in all fields with valid values.');
      return;
    }

    addMeal({ name, category, price, available: availableInput.checked });
    renderTable();

    form.reset();
    availableInput.checked = true;
  });
}


// ================================================================
// CATEGORY FILTER
// ================================================================
function wireCategoryFilter() {
  const filter = document.getElementById('category-filter');
  if (filter) {
    filter.addEventListener('change', renderTable);
  }
}


// ================================================================
// RESET BUTTON
// ================================================================
function wireResetButton() {
  const btn = document.getElementById('reset-data-btn');
  if (!btn) return;

  btn.addEventListener('click', () => {
    if (confirm('Reset the menu back to the default items? This clears any admin changes stored in this browser.')) {
      resetToDefault();
      renderTable();
      showDashboardNotification('Menu reset to default.');
    }
  });
}


// ================================================================
// EXPORT REPORT
// ================================================================
function wireExportButton() {
  const btn = document.getElementById('export-report-btn');
  if (!btn) return;

  btn.addEventListener('click', () => {
    const analytics = getAnalytics();
    const totalMeals = meals.length;
    const availableMeals = meals.filter(m => m.available).length;

    const report = `
========================================
HALAL KITCHEN — COMMUNITY IMPACT REPORT
========================================

Generated: ${new Date().toLocaleString()}

--- BUSINESS METRICS ---
Total Meals: ${totalMeals}
Available Meals: ${availableMeals}
Today's Orders: ${analytics.orders || 0}
Today's Revenue: ₦${(analytics.revenue || 0).toLocaleString()}
Popular Meal: ${analytics.popular || 'Jollof Rice'}
Customer Satisfaction: ${analytics.satisfaction || 96}%

--- COMMUNITY IMPACT ---
Restaurants Digitized: 18
Local Jobs Supported: 56
Meals Ordered: 2,450
CO₂ Saved: 85 kg

--- SDG ALIGNMENT ---
✅ SDG 2 — Zero Hunger
✅ SDG 8 — Decent Work & Economic Growth
✅ SDG 9 — Industry, Innovation & Infrastructure
✅ SDG 11 — Sustainable Cities & Communities

--- POWERED BY ---
Halal Kitchen — Digital Empowerment Platform
3MTT Knowledge Showcase 2026
========================================
`;

    // Download as .txt file
    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `HalalKitchen_Report_${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showDashboardNotification('📄 Report downloaded successfully!');
  });
}


// ================================================================
// DASHBOARD NOTIFICATIONS
// ================================================================
function showDashboardNotification(message) {
  // Simple alert for now — can be enhanced with a toast system
  alert(message);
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
// LOGIN SYSTEM
// ================================================================
function wireLogin() {
  const loginBtn = document.getElementById('login-btn');
  const passcodeInput = document.getElementById('admin-passcode');
  const loginError = document.getElementById('login-error');
  const logoutBtn = document.getElementById('logout-btn');

  function attemptLogin() {
    if (passcodeInput.value === DEMO_PASSCODE) {
      try {
        sessionStorage.setItem(SESSION_KEY, 'true');
      } catch (e) { /* ignore */ }
      showDashboard();
    } else {
      loginError.textContent = 'Incorrect passcode. Try again.';
      passcodeInput.value = '';
      passcodeInput.focus();
    }
  }

  if (loginBtn) {
    loginBtn.addEventListener('click', attemptLogin);
  }

  if (passcodeInput) {
    passcodeInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') attemptLogin();
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      try {
        sessionStorage.removeItem(SESSION_KEY);
      } catch (e) { /* ignore */ }
      document.getElementById('dashboard')?.classList.add('hidden');
      document.getElementById('login-screen')?.classList.remove('hidden');
      if (passcodeInput) passcodeInput.value = '';
      if (loginError) loginError.textContent = '';
    });
  }
}


// ================================================================
// SHOW DASHBOARD
// ================================================================
function showDashboard() {
  document.getElementById('login-screen')?.classList.add('hidden');
  document.getElementById('dashboard')?.classList.remove('hidden');

  // Load data
  loadMeals();

  // Render all sections
  renderStats();
  renderAnalytics();
  renderTable();

  // Wire up events
  wireTableEvents();
  wireAddMealForm();
  wireCategoryFilter();
  wireResetButton();
  wireExportButton();

  // Animate counters in dashboard
  animateDashboardCounters();
}


// ================================================================
// ANIMATE DASHBOARD COUNTERS
// ================================================================
function animateDashboardCounters() {
  const counters = document.querySelectorAll('.analytics-card h3, .admin-stat-card span');
  counters.forEach(el => {
    const text = el.textContent;
    const num = parseInt(text.replace(/[₦,]/g, ''), 10);
    if (!isNaN(num) && num > 0 && num < 10000) {
      const isCurrency = text.includes('₦');
      const target = num;
      const duration = 1500;
      const startTime = performance.now();

      function updateCounter(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(eased * target);
        if (isCurrency) {
          el.textContent = `₦${current.toLocaleString()}`;
        } else {
          el.textContent = current.toLocaleString();
        }
        if (progress < 1) {
          requestAnimationFrame(updateCounter);
        } else {
          el.textContent = text;
        }
      }
      requestAnimationFrame(updateCounter);
    }
  });
}


// ================================================================
// PERSISTENT SESSION CHECK
// ================================================================
function checkSession() {
  let loggedIn = false;
  try {
    loggedIn = sessionStorage.getItem(SESSION_KEY) === 'true';
  } catch (e) { /* ignore */ }
  if (loggedIn) {
    showDashboard();
  }
}


// ================================================================
// INITIALIZATION
// ================================================================
document.addEventListener('DOMContentLoaded', () => {
  wireLogin();
  checkSession();
});
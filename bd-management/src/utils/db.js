// ============================================
// DATABASE ABSTRACTION — localStorage for now
// Swap this file later for real API calls
// ============================================

const DB_KEYS = {
  PRODUCTS: 'bd_products',
  STORAGE: 'bd_storage',
  PURCHASES: 'bd_purchases',
  PREPRODUCTS: 'bd_preproducts',
  EXPENSES: 'bd_expenses',
  WORKERS: 'bd_workers',
  SALES: 'bd_sales',
};

const get = (key, defaultValue = []) => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultValue;
  } catch {
    return defaultValue;
  }
};

const set = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

// ---- UNIQUE ID GENERATOR ----
// Date.now() alone causes collisions when called in a loop (e.g. purchase items).
// We append a counter to guarantee uniqueness even in the same millisecond.
let _idCounter = 0;
const generateId = () => {
  _idCounter = (_idCounter + 1) % 1000000;
  return `${Date.now()}-${_idCounter}`;
};

// Normalize article name to prevent duplicates from spacing/casing
const normalizeName = (str) => (str ? str.toString().trim().toLowerCase() : '');

// ---- STORAGE ID FIX (run once on app load) ----
// Fixes legacy data where multiple items got the same Date.now() id.
export const fixStorageIds = () => {
  const storage = getStorage();
  const seen = new Set();
  let changed = false;

  const fixed = storage.map(item => {
    if (!item.id || seen.has(item.id)) {
      changed = true;
      return { ...item, id: generateId() };
    }
    seen.add(item.id);
    return item;
  });

  if (changed) {
    set(DB_KEYS.STORAGE, fixed);
  }
  return fixed;
};

// ---- STORAGE NAME DEDUPLICATION ----
// Merges items with the same normalized name (sums qty, recalculates avg price).
export const dedupeStorage = () => {
  const storage = getStorage();
  const map = new Map();

  storage.forEach(item => {
    const key = normalizeName(item.articleName);
    if (!key) return;
    if (map.has(key)) {
      const existing = map.get(key);
      const totalQty = Number(existing.qty) + Number(item.qty);
      const totalValue = (Number(existing.qty) * Number(existing.unitPrice || 0)) +
                         (Number(item.qty) * Number(item.unitPrice || 0));
      const newUnitPrice = totalQty > 0 ? totalValue / totalQty : 0;
      map.set(key, {
        ...existing,
        qty: totalQty,
        unitPrice: Number(newUnitPrice.toFixed(4)),
        lastUpdated: new Date().toISOString(),
        source: existing.source || item.source || 'purchase',
      });
    } else {
      map.set(key, { ...item });
    }
  });

  const deduped = Array.from(map.values()).map((item) => ({
    ...item,
    id: item.id || generateId(),
  }));

  set(DB_KEYS.STORAGE, deduped);
  return deduped;
};

// Products
export const getProducts = () => get(DB_KEYS.PRODUCTS);
export const saveProduct = (product) => {
  const products = getProducts();
  const existing = products.find(p => p.id === product.id);
  if (existing) {
    const updated = products.map(p => p.id === product.id ? product : p);
    set(DB_KEYS.PRODUCTS, updated);
  } else {
    set(DB_KEYS.PRODUCTS, [...products, { ...product, id: product.id || generateId() }]);
  }
};
export const deleteProduct = (id) => {
  set(DB_KEYS.PRODUCTS, getProducts().filter(p => p.id !== id));
};

// Storage
export const getStorage = () => get(DB_KEYS.STORAGE);
export const saveStorageItem = (item) => {
  const storage = getStorage();
  const existing = storage.find(s => s.id === item.id);
  if (existing) {
    set(DB_KEYS.STORAGE, storage.map(s => s.id === item.id ? item : s));
  } else {
    set(DB_KEYS.STORAGE, [...storage, { ...item, id: item.id || generateId() }]);
  }
};

export const addToStorage = (articleName, qty, unit, source = 'purchase', unitPrice = 0) => {
  const storage = getStorage();
  const normalized = normalizeName(articleName);
  const existing = storage.find(s => normalizeName(s.articleName) === normalized);

  if (existing) {
    const totalQty = Number(existing.qty) + Number(qty);
    const totalValue = (Number(existing.qty) * Number(existing.unitPrice || 0)) + (Number(qty) * Number(unitPrice));
    const newUnitPrice = totalQty > 0 ? totalValue / totalQty : 0;
    const updated = storage.map(s =>
      s.id === existing.id
        ? { ...s, qty: totalQty, unitPrice: Number(newUnitPrice.toFixed(4)), lastUpdated: new Date().toISOString(), source }
        : s
    );
    set(DB_KEYS.STORAGE, updated);
  } else {
    set(DB_KEYS.STORAGE, [...storage, {
      id: generateId(),
      articleName: articleName.trim(),
      qty: Number(qty),
      unit,
      unitPrice: Number(unitPrice),
      minStock: 10,
      location: 'Main Warehouse',
      lastUpdated: new Date().toISOString(),
      source,
    }]);
  }
};
export const deleteStorageItem = (id) => {
  set(DB_KEYS.STORAGE, getStorage().filter(s => s.id !== id));
};

// Purchases
export const getPurchases = () => get(DB_KEYS.PURCHASES);
export const savePurchase = (purchase) => {
  const purchases = getPurchases();
  set(DB_KEYS.PURCHASES, [{ ...purchase, id: purchase.id || generateId() }, ...purchases]);
};
export const deletePurchase = (id) => {
  set(DB_KEYS.PURCHASES, getPurchases().filter(p => p.id !== id));
};

// Pre-products
export const getPreProducts = () => get(DB_KEYS.PREPRODUCTS);
export const savePreProduct = (pp) => {
  const pps = getPreProducts();
  const existing = pps.find(p => p.id === pp.id);
  if (existing) {
    set(DB_KEYS.PREPRODUCTS, pps.map(p => p.id === pp.id ? pp : p));
  } else {
    set(DB_KEYS.PREPRODUCTS, [...pps, { ...pp, id: pp.id || generateId() }]);
  }
};
export const deletePreProduct = (id) => {
  set(DB_KEYS.PREPRODUCTS, getPreProducts().filter(p => p.id !== id));
};

// Expenses
export const getExpenses = () => get(DB_KEYS.EXPENSES);
export const saveExpense = (expense) => {
  const expenses = getExpenses();
  set(DB_KEYS.EXPENSES, [{ ...expense, id: expense.id || generateId() }, ...expenses]);
};
export const deleteExpense = (id) => {
  set(DB_KEYS.EXPENSES, getExpenses().filter(e => e.id !== id));
};

// Sales
export const getSales = () => get(DB_KEYS.SALES);
export const saveSale = (sale) => {
  const sales = getSales();
  set(DB_KEYS.SALES, [{ ...sale, id: sale.id || generateId() }, ...sales]);
};

// Workers
export const getWorkers = () => get(DB_KEYS.WORKERS, []);
export const saveWorker = (worker) => {
  const workers = getWorkers();
  const existing = workers.find(w => w.id === worker.id);
  if (existing) {
    set(DB_KEYS.WORKERS, workers.map(w => w.id === worker.id ? worker : w));
  } else {
    set(DB_KEYS.WORKERS, [...workers, { ...worker, id: worker.id || generateId() }]);
  }
};
export const deleteWorker = (id) => {
  set(DB_KEYS.WORKERS, getWorkers().filter(w => w.id !== id));
};

// Stats
export const getStats = () => ({
  totalSales: getSales().reduce((s, sale) => s + (sale.total || 0), 0),
  totalProducts: getProducts().length,
  totalStorageItems: getStorage().length,
  totalWorkers: getWorkers().length,
  lowStockItems: getStorage().filter(s => Number(s.qty) <= Number(s.minStock || 10)),
  recentPurchases: getPurchases().slice(0, 5),
  recentExpenses: getExpenses().slice(0, 5),
});

// Clear all (use with caution)
export const clearAll = () => {
  Object.values(DB_KEYS).forEach(key => localStorage.removeItem(key));
};

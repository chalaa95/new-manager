import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import * as db from '../utils/db';

const DataContext = createContext();

export const useData = () => {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be inside DataProvider');
  return ctx;
};

export const DataProvider = ({ children }) => {
  const [data, setData] = useState({
    products: [],
    storage: [],
    purchases: [],
    preProducts: [],
    expenses: [],
    workers: [],
    sales: [],
  });

  useEffect(() => {
    // 1. Fix duplicate IDs caused by old Date.now() collisions
    db.fixStorageIds();
    // 2. Merge duplicate names (legacy data cleanup)
    db.dedupeStorage();

    setData({
      products: db.getProducts(),
      storage: db.getStorage(),
      purchases: db.getPurchases(),
      preProducts: db.getPreProducts(),
      expenses: db.getExpenses(),
      workers: db.getWorkers(),
      sales: db.getSales(),
    });
  }, []);

  const refresh = useCallback(() => {
    setData({
      products: db.getProducts(),
      storage: db.getStorage(),
      purchases: db.getPurchases(),
      preProducts: db.getPreProducts(),
      expenses: db.getExpenses(),
      workers: db.getWorkers(),
      sales: db.getSales(),
    });
  }, []);

  // Products
  const addProduct = useCallback((product) => {
    db.saveProduct(product);
    refresh();
  }, [refresh]);

  const removeProduct = useCallback((id) => {
    db.deleteProduct(id);
    refresh();
  }, [refresh]);

  // Storage
  const addStorageItem = useCallback((item) => {
    db.saveStorageItem(item);
    refresh();
  }, [refresh]);

  const removeStorageItem = useCallback((id) => {
    db.deleteStorageItem(id);
    refresh();
  }, [refresh]);

  const updateStorageItem = useCallback((id, updates) => {
    const storage = db.getStorage();
    const item = storage.find(s => s.id === id);
    if (item) {
      db.saveStorageItem({ ...item, ...updates, lastUpdated: new Date().toISOString() });
      refresh();
    }
  }, [refresh]);

  // Purchases
  const addPurchase = useCallback((purchase) => {
    db.savePurchase(purchase);
    purchase.items.forEach(item => {
      const pricePerUnit = Number(item.pricePerUnit) || 0;
      if (item.convertToStorage) {
        const convertedQty = Number(item.purchaseQty) * Number(item.conversionQty || 1);
        const convertedUnit = item.conversionUnit;
        const convertedUnitPrice = pricePerUnit / Number(item.conversionQty || 1);
        db.addToStorage(item.articleName, convertedQty, convertedUnit, `Purchase: ${purchase.invoiceNumber}`, convertedUnitPrice);
      } else {
        db.addToStorage(item.articleName, Number(item.purchaseQty), item.purchaseUnit, `Purchase: ${purchase.invoiceNumber}`, pricePerUnit);
      }
    });
    refresh();
  }, [refresh]);

  const removePurchase = useCallback((id) => {
    db.deletePurchase(id);
    refresh();
  }, [refresh]);

  // Pre-products
  const addPreProduct = useCallback((pp) => {
    db.savePreProduct(pp);
    refresh();
  }, [refresh]);

  const removePreProduct = useCallback((id) => {
    db.deletePreProduct(id);
    refresh();
  }, [refresh]);

  // Expenses
  const addExpense = useCallback((expense) => {
    db.saveExpense(expense);
    refresh();
  }, [refresh]);

  const removeExpense = useCallback((id) => {
    db.deleteExpense(id);
    refresh();
  }, [refresh]);

  // Sales
  const addSale = useCallback((sale) => {
    db.saveSale(sale);
    refresh();
  }, [refresh]);

  // Workers
  const addWorker = useCallback((worker) => {
    db.saveWorker(worker);
    refresh();
  }, [refresh]);

  const removeWorker = useCallback((id) => {
    db.deleteWorker(id);
    refresh();
  }, [refresh]);

  const stats = {
    totalSales: data.sales.reduce((s, sale) => s + (sale.total || 0), 0),
    totalProducts: data.products.length,
    totalStorageItems: data.storage.length,
    totalWorkers: data.workers.length,
    lowStockItems: data.storage.filter(s => Number(s.qty) <= Number(s.minStock || 10)),
    recentPurchases: data.purchases.slice(0, 5),
    recentExpenses: data.expenses.slice(0, 5),
  };

  const value = {
    ...data,
    stats,
    refresh,
    addProduct,
    removeProduct,
    addStorageItem,
    removeStorageItem,
    updateStorageItem,
    addPurchase,
    removePurchase,
    addPreProduct,
    removePreProduct,
    addExpense,
    removeExpense,
    addSale,
    addWorker,
    removeWorker,
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};

export default DataContext;

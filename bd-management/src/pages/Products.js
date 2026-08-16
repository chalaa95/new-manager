import React, { useState, useMemo, useRef } from 'react';
import { useTheme } from '../themes/ThemeProvider';
import { useData } from '../context/DataContext';
import Layout from '../components/Layout/Layout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';

const CATEGORIES = ['Food', 'Beverage', 'Supply', 'Equipment', 'Other'];

const Products = () => {
  const { theme } = useTheme();
  const { products, storage, preProducts, addProduct, removeProduct } = useData();
  const [showForm, setShowForm] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All');
  const [form, setForm] = useState({
    name: '',
    category: 'Food',
    price: '',
    unit: 'pcs',
    description: '',
    articles: [{ rowId: Date.now(), storageId: '', qty: '', unit: 'kg' }],
    preProductItems: [{ rowId: Date.now() + 1, preProductId: '', qty: '', unit: 'kg' }],
  });
  const [errors, setErrors] = useState({});
  const rowCounter = useRef(1);

  const allCategories = useMemo(() => {
    const fromProducts = [...new Set(products.map(p => p.category).filter(Boolean))];
    const merged = ['All', ...new Set([...fromProducts, ...CATEGORIES])];
    return merged;
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (activeCategory === 'All') return products;
    return products.filter(p => p.category === activeCategory);
  }, [products, activeCategory]);

  const nextRowId = () => {
    rowCounter.current += 1;
    return Date.now() + rowCounter.current;
  };

  const calculatedCost = useMemo(() => {
    let cost = 0;
    form.articles.forEach(art => {
      if (!art.storageId || !art.qty) return;
      const item = storage.find(s => String(s.id) === String(art.storageId));
      if (item) cost += Number(art.qty) * Number(item.unitPrice || 0);
    });
    form.preProductItems.forEach(pp => {
      if (!pp.preProductId || !pp.qty) return;
      const pre = preProducts.find(p => String(p.id) === String(pp.preProductId));
      if (pre) cost += Number(pp.qty) * Number(pre.costPerUnit || 0);
    });
    return cost;
  }, [form.articles, form.preProductItems, storage, preProducts]);

  const addArticle = () => {
    setForm(prev => ({ ...prev, articles: [...prev.articles, { rowId: nextRowId(), storageId: '', qty: '', unit: 'kg' }] }));
  };
  const removeArticle = (idx) => {
    setForm(prev => ({ ...prev, articles: prev.articles.filter((_, i) => i !== idx) }));
  };
  const updateArticle = (idx, field, value) => {
    setForm(prev => {
      const articles = [...prev.articles];
      articles[idx] = { ...articles[idx], [field]: value };
      if (field === 'storageId' && value) {
        const selected = storage.find(s => String(s.id) === String(value));
        if (selected) articles[idx].unit = selected.unit;
      }
      return { ...prev, articles };
    });
  };

  const addPreProductItem = () => {
    setForm(prev => ({ ...prev, preProductItems: [...prev.preProductItems, { rowId: nextRowId(), preProductId: '', qty: '', unit: 'kg' }] }));
  };
  const removePreProductItem = (idx) => {
    setForm(prev => ({ ...prev, preProductItems: prev.preProductItems.filter((_, i) => i !== idx) }));
  };
  const updatePreProductItem = (idx, field, value) => {
    setForm(prev => {
      const preProductItems = [...prev.preProductItems];
      preProductItems[idx] = { ...preProductItems[idx], [field]: value };
      if (field === 'preProductId' && value) {
        const selected = preProducts.find(p => String(p.id) === String(value));
        if (selected) preProductItems[idx].unit = selected.yieldUnit;
      }
      return { ...prev, preProductItems };
    });
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Product name is required';
    if (!form.price || Number(form.price) <= 0) errs.price = 'Valid selling price required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleAdd = () => {
    if (!validate()) return;
    const enrichedArticles = form.articles
      .filter(a => a.storageId && a.qty)
      .map(a => {
        const item = storage.find(s => String(s.id) === String(a.storageId));
        return { ...a, articleName: item?.articleName || 'Unknown', unitPrice: item?.unitPrice || 0 };
      });
    const enrichedPreProducts = form.preProductItems
      .filter(p => p.preProductId && p.qty)
      .map(p => {
        const pre = preProducts.find(pp => String(pp.id) === String(p.preProductId));
        return { ...p, name: pre?.name || 'Unknown', costPerUnit: pre?.costPerUnit || 0 };
      });
    const cost = calculatedCost;
    const price = Number(form.price);
    addProduct({
      name: form.name.trim(), category: form.category, price, cost, unit: form.unit,
      description: form.description, articles: enrichedArticles, preProductItems: enrichedPreProducts,
      profit: price - cost, margin: price > 0 ? ((price - cost) / price * 100).toFixed(1) : 0,
      createdAt: new Date().toISOString(),
    });
    setShowForm(false);
    setForm({ name: '', category: 'Food', price: '', unit: 'pcs', description: '',
      articles: [{ rowId: Date.now(), storageId: '', qty: '', unit: 'kg' }],
      preProductItems: [{ rowId: Date.now() + 1, preProductId: '', qty: '', unit: 'kg' }],
    });
    setErrors({});
  };

  const formatCurrency = (val) => `DT${Number(val || 0).toFixed(2)}`;

  const inputStyle = {
    width: '100%', padding: `${theme.space3} ${theme.space4}`, fontSize: '15px',
    fontFamily: theme.fontSans, borderRadius: theme.radiusMd,
    border: `1.5px solid ${theme.borderMedium}`, background: theme.bgCard,
    color: theme.textPrimary, outline: 'none',
  };
  const selectStyle = {
    ...inputStyle, appearance: 'none',
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%236B7280' d='M6 8L1 3h10z'/%3E%3C/svg%3E")`,
    backgroundRepeat: 'no-repeat', backgroundPosition: 'right 14px center', paddingRight: theme.space8,
  };
  const errorStyle = { fontSize: '12px', color: theme.danger, marginTop: theme.space1 };
  const sectionHeaderStyle = {
    display: 'flex', alignItems: 'center', gap: theme.space2,
    fontSize: '13px', fontWeight: 700, color: theme.textSecondary,
    textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: theme.space3,
  };

  const marginColor = (margin) => {
    const m = Number(margin);
    if (m >= 70) return { bg: '#D1FAE5', text: '#065F46' };
    if (m >= 50) return { bg: '#DBEAFE', text: '#1E40AF' };
    if (m >= 30) return { bg: '#FEF3C7', text: '#92400E' };
    return { bg: '#FEE2E2', text: '#991B1B' };
  };

  return (
    <Layout pageTitle="Products & Recipes">
      <div style={{ display: 'flex', flexDirection: 'column', gap: theme.space5 }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: theme.space3 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: theme.space3 }}>
            <div style={{ fontSize: '28px' }}>📦</div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: theme.textPrimary }}>Products & Recipes</div>
          </div>
          <div style={{ display: 'flex', gap: theme.space2 }}>
            <Button variant="ghost" size="sm">⚙ Categories</Button>
            <Button variant="primary" onClick={() => setShowForm(!showForm)}>
              {showForm ? 'Cancel' : '+ Add Product'}
            </Button>
          </div>
        </div>

        {/* Category Pills */}
        <div style={{ display: 'flex', gap: theme.space2, flexWrap: 'wrap' }}>
          {allCategories.map(cat => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                style={{
                  padding: `${theme.space2} ${theme.space4}`, borderRadius: '9999px',
                  border: isActive ? 'none' : `1.5px solid ${theme.borderMedium}`,
                  background: isActive ? (theme.primary || '#2563EB') : theme.bgCard,
                  color: isActive ? '#fff' : theme.textMuted,
                  fontSize: '14px', fontWeight: 500, cursor: 'pointer',
                  fontFamily: theme.fontSans, transition: 'all 0.15s ease',
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Form */}
        {showForm && (
          <Card padding="space6" radius="radiusLg" shadow="shadowMd">
            <div style={{ marginBottom: theme.space4 }}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: theme.textSecondary, textTransform: 'uppercase', marginBottom: theme.space2, display: 'block' }}>Product Name *</label>
              <input type="text" placeholder="e.g. Margherita Pizza" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} style={{ ...inputStyle, borderColor: errors.name ? theme.danger : theme.borderMedium }} />
              {errors.name && <div style={errorStyle}>{errors.name}</div>}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: theme.space4, marginBottom: theme.space4 }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: theme.textSecondary, textTransform: 'uppercase', marginBottom: theme.space2, display: 'block' }}>Category</label>
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} style={selectStyle}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: theme.textSecondary, textTransform: 'uppercase', marginBottom: theme.space2, display: 'block' }}>Selling Price *</label>
                <input type="number" min="0" step="0.01" placeholder="0.00" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} style={{ ...inputStyle, borderColor: errors.price ? theme.danger : theme.borderMedium }} />
                {errors.price && <div style={errorStyle}>{errors.price}</div>}
              </div>
            </div>
            <div style={{ marginBottom: theme.space4 }}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: theme.textSecondary, textTransform: 'uppercase', marginBottom: theme.space2, display: 'block' }}>Description</label>
              <textarea placeholder="Brief description..." rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={{ ...inputStyle, resize: 'vertical' }} />
            </div>
            <div style={{ borderTop: `1px solid ${theme.borderLight}`, margin: `${theme.space4} 0` }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: theme.space3, marginBottom: theme.space2 }}>
              <div style={{ width: '28px', height: '28px', borderRadius: theme.radiusMd, background: theme.primaryLight || '#EEF2FF', color: theme.primary || '#4F46E5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px' }}>🔍</div>
              <div>
                <div style={{ fontSize: '16px', fontWeight: 700, color: theme.textPrimary }}>Recipe / Components</div>
                <div style={{ fontSize: '13px', color: theme.textMuted, marginTop: theme.space1 }}>Select articles from storage OR pre-products (like sauces, dough) and how much goes into one unit of this product. Cost is calculated automatically.</div>
              </div>
            </div>
            <Card bg="bgPage" padding="space4" radius="radiusMd" style={{ marginBottom: theme.space4 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '12px', color: theme.textMuted }}>Calculated Cost</div>
                  <div style={{ fontSize: '22px', fontWeight: 700, color: theme.textPrimary }}>{formatCurrency(calculatedCost)}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '12px', color: theme.textMuted }}>Per Unit</div>
                  <div style={{ fontSize: '14px', color: theme.textSecondary }}>{form.unit}</div>
                </div>
              </div>
            </Card>
            <div style={{ marginBottom: theme.space4 }}>
              <div style={sectionHeaderStyle}><span style={{ color: theme.danger || '#EF4444', fontSize: '16px' }}>🎯</span> Raw Materials (Articles)</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: theme.space3 }}>
                {form.articles.map((art, i) => {
                  const selectedItem = storage.find(s => String(s.id) === String(art.storageId));
                  const lineCost = selectedItem && art.qty ? Number(art.qty) * Number(selectedItem.unitPrice || 0) : 0;
                  return (
                    <div key={art.rowId} style={{ display: 'flex', gap: theme.space2, alignItems: 'flex-end', flexWrap: 'wrap' }}>
                      <div style={{ flex: 2, minWidth: '200px' }}>
                        <label style={{ fontSize: '11px', fontWeight: 600, color: theme.textSecondary, textTransform: 'uppercase', marginBottom: theme.space1, display: 'block' }}>Article</label>
                        <select value={art.storageId} onChange={e => updateArticle(i, 'storageId', e.target.value)} style={selectStyle}>
                          <option value="">-- Select article --</option>
                          {storage.map(s => <option key={s.id} value={s.id}>{s.articleName} ({formatCurrency(s.unitPrice)} / {s.unit})</option>)}
                        </select>
                      </div>
                      <div style={{ flex: 1, minWidth: '100px' }}>
                        <label style={{ fontSize: '11px', fontWeight: 600, color: theme.textSecondary, textTransform: 'uppercase', marginBottom: theme.space1, display: 'block' }}>Quantity</label>
                        <input type="number" min="0" step="0.01" placeholder="0.00" value={art.qty} onChange={e => updateArticle(i, 'qty', e.target.value)} style={inputStyle} />
                      </div>
                      <div style={{ minWidth: '80px', paddingBottom: theme.space2 }}>
                        <div style={{ fontSize: '11px', color: theme.textMuted }}>Cost</div>
                        <div style={{ fontSize: '14px', fontWeight: 600, color: theme.textPrimary }}>{formatCurrency(lineCost)}</div>
                      </div>
                      {form.articles.length > 1 && (
                        <button onClick={() => removeArticle(i)} style={{ width: '36px', height: '36px', borderRadius: theme.radiusMd, border: `1.5px solid ${theme.dangerLight}`, background: theme.dangerLight, color: theme.danger, cursor: 'pointer', fontSize: '16px' }}>×</button>
                      )}
                    </div>
                  );
                })}
              </div>
              <button onClick={addArticle} style={{ marginTop: theme.space3, padding: `${theme.space2} ${theme.space4}`, background: theme.bgPage, border: `1.5px dashed ${theme.borderMedium}`, borderRadius: theme.radiusMd, color: theme.textSecondary, fontSize: '14px', fontWeight: 500, cursor: 'pointer', fontFamily: theme.fontSans }}>+ Add Article</button>
            </div>
            <div style={{ marginBottom: theme.space4 }}>
              <div style={sectionHeaderStyle}><span style={{ color: theme.primary || '#4F46E5', fontSize: '16px' }}>☑</span> Pre-Products (Sauces, Mixes, etc.)</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: theme.space3 }}>
                {form.preProductItems.map((pp, i) => {
                  const selectedPre = preProducts.find(p => String(p.id) === String(pp.preProductId));
                  const lineCost = selectedPre && pp.qty ? Number(pp.qty) * Number(selectedPre.costPerUnit || 0) : 0;
                  return (
                    <div key={pp.rowId} style={{ display: 'flex', gap: theme.space2, alignItems: 'flex-end', flexWrap: 'wrap' }}>
                      <div style={{ flex: 2, minWidth: '200px' }}>
                        <label style={{ fontSize: '11px', fontWeight: 600, color: theme.textSecondary, textTransform: 'uppercase', marginBottom: theme.space1, display: 'block' }}>Pre-Product</label>
                        <select value={pp.preProductId} onChange={e => updatePreProductItem(i, 'preProductId', e.target.value)} style={selectStyle}>
                          <option value="">-- Select pre-product --</option>
                          {preProducts.map(p => <option key={p.id} value={p.id}>{p.name} ({formatCurrency(p.costPerUnit)} / {p.yieldUnit})</option>)}
                        </select>
                      </div>
                      <div style={{ flex: 1, minWidth: '100px' }}>
                        <label style={{ fontSize: '11px', fontWeight: 600, color: theme.textSecondary, textTransform: 'uppercase', marginBottom: theme.space1, display: 'block' }}>Quantity</label>
                        <input type="number" min="0" step="0.01" placeholder="0.00" value={pp.qty} onChange={e => updatePreProductItem(i, 'qty', e.target.value)} style={inputStyle} />
                      </div>
                      <div style={{ minWidth: '80px', paddingBottom: theme.space2 }}>
                        <div style={{ fontSize: '11px', color: theme.textMuted }}>Cost</div>
                        <div style={{ fontSize: '14px', fontWeight: 600, color: theme.textPrimary }}>{formatCurrency(lineCost)}</div>
                      </div>
                      {form.preProductItems.length > 1 && (
                        <button onClick={() => removePreProductItem(i)} style={{ width: '36px', height: '36px', borderRadius: theme.radiusMd, border: `1.5px solid ${theme.dangerLight}`, background: theme.dangerLight, color: theme.danger, cursor: 'pointer', fontSize: '16px' }}>×</button>
                      )}
                    </div>
                  );
                })}
              </div>
              <button onClick={addPreProductItem} style={{ marginTop: theme.space3, padding: `${theme.space2} ${theme.space4}`, background: theme.bgPage, border: `1.5px dashed ${theme.borderMedium}`, borderRadius: theme.radiusMd, color: theme.textSecondary, fontSize: '14px', fontWeight: 500, cursor: 'pointer', fontFamily: theme.fontSans }}>+ Add Pre-Product</button>
            </div>
            <Button variant="primary" onClick={handleAdd}>Add Product</Button>
          </Card>
        )}

        {/* Product List */}
        {filteredProducts.length === 0 ? (
          <Card padding="space8" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '16px', color: theme.textMuted }}>{products.length === 0 ? 'No products yet' : 'No products in this category'}</div>
            <div style={{ fontSize: '14px', color: theme.textLight, marginTop: theme.space2 }}>{products.length === 0 ? 'Add your first product to get started.' : 'Try a different category filter.'}</div>
          </Card>
        ) : (
          <Card padding="0" radius="radiusLg" shadow="shadowSm" style={{ overflow: 'hidden' }}>
            {/* Desktop header */}
            <div className="prod-table-header" style={{
              display: 'none', padding: `${theme.space3} ${theme.space5}`,
              background: theme.bgPage, borderBottom: `1px solid ${theme.borderLight}`,
              fontSize: '12px', fontWeight: 700, color: theme.textMuted,
              textTransform: 'uppercase', letterSpacing: '0.5px',
            }}>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1.2fr', gap: theme.space4, alignItems: 'center' }}>
                <div>Product</div><div>Category</div><div>Sell Price</div><div>Recipe Cost</div><div>Margin</div><div style={{ textAlign: 'right' }}>Actions</div>
              </div>
            </div>

            {filteredProducts.map((product, idx) => {
              const m = marginColor(product.margin);
              return (
                <div
                  key={product.id}
                  className="prod-row"
                  style={{
                    padding: `${theme.space4} ${theme.space5}`,
                    borderBottom: idx < filteredProducts.length - 1 ? `1px solid ${theme.borderLight}` : 'none',
                    transition: 'background 0.15s ease',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = theme.bgPage; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
                >
                  {/* Desktop grid */}
                  <div className="prod-desktop" style={{ display: 'none', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1.2fr', gap: theme.space4, alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: theme.space3, minWidth: 0 }}>
                      <div style={{ width: '44px', height: '44px', borderRadius: theme.radiusMd, background: theme.bgPage, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', flexShrink: 0 }}>🍽️</div>
                      <div style={{ minWidth: 0, overflow: 'hidden' }}>
                        <div style={{ fontSize: '15px', fontWeight: 600, color: theme.textPrimary, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{product.name}</div>
                        <div style={{ fontSize: '13px', color: theme.textMuted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{product.description || `${product.category} product`}</div>
                      </div>
                    </div>
                    <div>
                      <span style={{ padding: `${theme.space1} ${theme.space3}`, borderRadius: '9999px', background: theme.bgPage, fontSize: '13px', color: theme.textSecondary, fontWeight: 500 }}>{product.category}</span>
                    </div>
                    <div style={{ fontSize: '15px', fontWeight: 700, color: theme.textPrimary }}>{formatCurrency(product.price)}</div>
                    <div style={{ fontSize: '15px', fontWeight: 700, color: theme.textPrimary }}>{formatCurrency(product.cost)}</div>
                    <div>
                      <span style={{ padding: `${theme.space1} ${theme.space3}`, borderRadius: '9999px', background: m.bg, color: m.text, fontSize: '13px', fontWeight: 700 }}>{product.margin}%</span>
                    </div>
                    <div style={{ display: 'flex', gap: theme.space2, justifyContent: 'flex-end' }}>
                      <button style={{ padding: `${theme.space2} ${theme.space3}`, borderRadius: theme.radiusMd, border: 'none', background: '#DBEAFE', color: '#1D4ED8', fontSize: '13px', fontWeight: 500, cursor: 'pointer', fontFamily: theme.fontSans }}>Edit</button>
                      <button onClick={() => removeProduct(product.id)} style={{ padding: `${theme.space2} ${theme.space3}`, borderRadius: theme.radiusMd, border: 'none', background: '#FEE2E2', color: '#DC2626', fontSize: '13px', fontWeight: 500, cursor: 'pointer', fontFamily: theme.fontSans }}>Delete</button>
                    </div>
                  </div>

                  {/* Mobile layout */}
                  <div className="prod-mobile" style={{ display: 'flex', flexDirection: 'column', gap: theme.space3 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: theme.space3 }}>
                      <div style={{ width: '44px', height: '44px', borderRadius: theme.radiusMd, background: theme.bgPage, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', flexShrink: 0 }}>🍽️</div>
                      <div style={{ minWidth: 0, overflow: 'hidden' }}>
                        <div style={{ fontSize: '15px', fontWeight: 600, color: theme.textPrimary, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{product.name}</div>
                        <div style={{ fontSize: '13px', color: theme.textMuted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{product.description || `${product.category} product`}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: `${theme.space3} ${theme.space4}`, alignItems: 'center' }}>
                      <div>
                        <div style={{ fontSize: '11px', color: theme.textMuted, textTransform: 'uppercase', fontWeight: 600 }}>Category</div>
                        <div style={{ marginTop: theme.space1, padding: `${theme.space1} ${theme.space3}`, borderRadius: '9999px', background: theme.bgPage, fontSize: '13px', color: theme.textSecondary, fontWeight: 500, display: 'inline-block' }}>{product.category}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '11px', color: theme.textMuted, textTransform: 'uppercase', fontWeight: 600 }}>Sell Price</div>
                        <div style={{ fontSize: '15px', fontWeight: 700, color: theme.textPrimary, marginTop: theme.space1 }}>{formatCurrency(product.price)}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '11px', color: theme.textMuted, textTransform: 'uppercase', fontWeight: 600 }}>Recipe Cost</div>
                        <div style={{ fontSize: '15px', fontWeight: 700, color: theme.textPrimary, marginTop: theme.space1 }}>{formatCurrency(product.cost)}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '11px', color: theme.textMuted, textTransform: 'uppercase', fontWeight: 600 }}>Margin</div>
                        <div style={{ marginTop: theme.space1, padding: `${theme.space1} ${theme.space3}`, borderRadius: '9999px', background: m.bg, color: m.text, fontSize: '13px', fontWeight: 700, display: 'inline-block' }}>{product.margin}%</div>
                      </div>
                      <div style={{ marginLeft: 'auto', display: 'flex', gap: theme.space2 }}>
                        <button style={{ padding: `${theme.space2} ${theme.space3}`, borderRadius: theme.radiusMd, border: 'none', background: '#DBEAFE', color: '#1D4ED8', fontSize: '13px', fontWeight: 500, cursor: 'pointer', fontFamily: theme.fontSans }}>Edit</button>
                        <button onClick={() => removeProduct(product.id)} style={{ padding: `${theme.space2} ${theme.space3}`, borderRadius: theme.radiusMd, border: 'none', background: '#FEE2E2', color: '#DC2626', fontSize: '13px', fontWeight: 500, cursor: 'pointer', fontFamily: theme.fontSans }}>Delete</button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </Card>
        )}
      </div>

      <style>{`
        @media (min-width: 768px) {
          .prod-table-header { display: block !important; }
          .prod-desktop { display: grid !important; }
          .prod-mobile { display: none !important; }
        }
      `}</style>
    </Layout>
  );
};

export default Products;

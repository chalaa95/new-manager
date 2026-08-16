import React, { useState, useMemo } from 'react';
import { useTheme } from '../themes/ThemeProvider';
import { useData } from '../context/DataContext';
import Layout from '../components/Layout/Layout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';

const CATEGORIES = ['Food', 'Beverage', 'Supply', 'Equipment', 'Other'];
const UNITS = ['pcs', 'kg', 'g', 'ltr', 'ml', 'tray', 'can', 'box', 'bag', 'bottle', 'portion'];

const Products = () => {
  const { theme } = useTheme();
  const { products, preProducts, addProduct, removeProduct } = useData();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: '',
    category: 'Food',
    price: '',
    cost: '',
    unit: 'pcs',
    description: '',
    preProductId: '',
  });
  const [errors, setErrors] = useState({});

  const selectedPreProduct = useMemo(() => {
    if (!form.preProductId) return null;
    return preProducts.find(pp => String(pp.id) === String(form.preProductId));
  }, [form.preProductId, preProducts]);

  const handlePreProductSelect = (preProductId) => {
    const pp = preProducts.find(p => String(p.id) === String(preProductId));
    setForm(prev => ({
      ...prev,
      preProductId,
      cost: pp ? String(pp.costPerUnit || '') : prev.cost,
      unit: pp ? pp.yieldUnit : prev.unit,
    }));
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Product name is required';
    if (!form.price || Number(form.price) <= 0) errs.price = 'Valid price required';
    if (!form.cost || Number(form.cost) <= 0) errs.cost = 'Valid cost required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleAdd = () => {
    if (!validate()) return;
    addProduct({
      ...form,
      price: Number(form.price),
      cost: Number(form.cost),
      profit: Number(form.price) - Number(form.cost),
      margin: ((Number(form.price) - Number(form.cost)) / Number(form.price) * 100).toFixed(1),
      createdAt: new Date().toISOString(),
    });
    setShowForm(false);
    setForm({ name: '', category: 'Food', price: '', cost: '', unit: 'pcs', description: '', preProductId: '' });
    setErrors({});
  };

  const formatCurrency = (val) => `${Number(val || 0).toFixed(3)} DT`;

  const inputStyle = {
    width: '100%',
    padding: `${theme.space3} ${theme.space4}`,
    fontSize: '15px',
    fontFamily: theme.fontSans,
    borderRadius: theme.radiusMd,
    border: `1.5px solid ${theme.borderMedium}`,
    background: theme.bgCard,
    color: theme.textPrimary,
    outline: 'none',
  };

  const selectStyle = {
    ...inputStyle,
    appearance: 'none',
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%236B7280' d='M6 8L1 3h10z'/%3E%3C/svg%3E")`,
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'right 14px center',
    paddingRight: theme.space8,
  };

  return (
    <Layout pageTitle="Products">
      <div style={{ display: 'flex', flexDirection: 'column', gap: theme.space5 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: '14px', color: theme.textMuted }}>
            {products.length} product{products.length !== 1 ? 's' : ''}
          </div>
          <Button variant="primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ Add Product'}
          </Button>
        </div>

        {showForm && (
          <Card padding="space6" radius="radiusLg" shadow="shadowMd">
            <h3 style={{ margin: `0 0 ${theme.space4} 0`, fontSize: '18px', color: theme.textPrimary }}>Add New Product</h3>

            {/* Pre-product selector */}
            {preProducts.length > 0 && (
              <div style={{ marginBottom: theme.space4 }}>
                <label style={{ fontSize: '12px', fontWeight: 600, color: theme.textSecondary, textTransform: 'uppercase', marginBottom: theme.space2, display: 'block' }}>Based on Pre-product (optional)</label>
                <select
                  value={form.preProductId}
                  onChange={e => handlePreProductSelect(e.target.value)}
                  style={selectStyle}
                >
                  <option value="">-- None (manual cost) --</option>
                  {preProducts.map(pp => (
                    <option key={pp.id} value={pp.id}>
                      {pp.name} ({formatCurrency(pp.costPerUnit)}/{pp.yieldUnit})
                    </option>
                  ))}
                </select>
                {selectedPreProduct && (
                  <div style={{ fontSize: '12px', color: theme.success, marginTop: theme.space2 }}>
                    ✓ Auto-filled cost & unit from "{selectedPreProduct.name}"
                  </div>
                )}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: theme.space4 }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: theme.textSecondary, textTransform: 'uppercase', marginBottom: theme.space2, display: 'block' }}>Name *</label>
                <input type="text" placeholder="Product name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} style={{ ...inputStyle, borderColor: errors.name ? theme.danger : theme.borderMedium }} />
                {errors.name && <div style={{ fontSize: '12px', color: theme.danger, marginTop: theme.space1 }}>{errors.name}</div>}
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: theme.textSecondary, textTransform: 'uppercase', marginBottom: theme.space2, display: 'block' }}>Category</label>
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} style={selectStyle}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: theme.textSecondary, textTransform: 'uppercase', marginBottom: theme.space2, display: 'block' }}>Price (DT) *</label>
                <input type="number" min="0" step="0.01" placeholder="0.00" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} style={{ ...inputStyle, borderColor: errors.price ? theme.danger : theme.borderMedium }} />
                {errors.price && <div style={{ fontSize: '12px', color: theme.danger, marginTop: theme.space1 }}>{errors.price}</div>}
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: theme.textSecondary, textTransform: 'uppercase', marginBottom: theme.space2, display: 'block' }}>Cost (DT) *</label>
                <input type="number" min="0" step="0.001" placeholder="0.000" value={form.cost} onChange={e => setForm({ ...form, cost: e.target.value, preProductId: '' })} style={{ ...inputStyle, borderColor: errors.cost ? theme.danger : theme.borderMedium }} />
                {errors.cost && <div style={{ fontSize: '12px', color: theme.danger, marginTop: theme.space1 }}>{errors.cost}</div>}
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: theme.textSecondary, textTransform: 'uppercase', marginBottom: theme.space2, display: 'block' }}>Unit</label>
                <select value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} style={selectStyle}>
                  {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: theme.textSecondary, textTransform: 'uppercase', marginBottom: theme.space2, display: 'block' }}>Description</label>
                <input type="text" placeholder="Optional description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={inputStyle} />
              </div>
            </div>
            <div style={{ marginTop: theme.space4 }}>
              <Button variant="primary" onClick={handleAdd}>Add Product</Button>
            </div>
          </Card>
        )}

        {products.length === 0 ? (
          <Card padding="space8" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '16px', color: theme.textMuted }}>No products yet</div>
            <div style={{ fontSize: '14px', color: theme.textLight, marginTop: theme.space2 }}>Add your first product to get started.</div>
          </Card>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: theme.space4 }}>
            {products.map(product => (
              <Card key={product.id} padding="space5" radius="radiusLg" shadow="shadowSm">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: theme.space3 }}>
                  <div>
                    <div style={{ fontSize: '16px', fontWeight: 600, color: theme.textPrimary }}>{product.name}</div>
                    <div style={{ fontSize: '12px', color: theme.textMuted, marginTop: theme.space1 }}>{product.category} · {product.unit}</div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => removeProduct(product.id)}>🗑</Button>
                </div>
                <div style={{ display: 'flex', gap: theme.space4, marginBottom: theme.space2 }}>
                  <div>
                    <div style={{ fontSize: '12px', color: theme.textMuted }}>Price</div>
                    <div style={{ fontSize: '18px', fontWeight: 700, color: theme.textPrimary }}>{formatCurrency(product.price)}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: theme.textMuted }}>Cost</div>
                    <div style={{ fontSize: '18px', fontWeight: 700, color: theme.textSecondary }}>{formatCurrency(product.cost)}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: theme.textMuted }}>Margin</div>
                    <div style={{ fontSize: '18px', fontWeight: 700, color: theme.success }}>{product.margin}%</div>
                  </div>
                </div>
                {product.description && (
                  <div style={{ fontSize: '13px', color: theme.textLight, marginTop: theme.space2 }}>{product.description}</div>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Products;
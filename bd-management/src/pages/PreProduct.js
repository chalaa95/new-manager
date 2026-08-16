import React, { useState, useMemo, useRef } from 'react';
import { useTheme } from '../themes/ThemeProvider';
import { useData } from '../context/DataContext';
import Layout from '../components/Layout/Layout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';

const UNITS = ['pcs', 'kg', 'g', 'ltr', 'ml', 'tray', 'can', 'box', 'bag', 'bottle', 'portion'];

const PreProduct = () => {
  const { theme } = useTheme();
  const { preProducts, storage, addPreProduct, removePreProduct } = useData();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: '',
    yieldQty: '',
    yieldUnit: 'kg',
    ingredients: [{ rowId: Date.now(), storageId: '', qty: '', unit: 'kg' }],
  });
  const [errors, setErrors] = useState({});
  const rowIdCounter = useRef(1);

  // Live cost calculation
  const calculatedCost = useMemo(() => {
    return form.ingredients.reduce((sum, ing) => {
      if (!ing.storageId || !ing.qty) return sum;
      const item = storage.find(s => String(s.id) === String(ing.storageId));
      if (!item) return sum;
      return sum + (Number(ing.qty) * Number(item.unitPrice || 0));
    }, 0);
  }, [form.ingredients, storage]);

  const costPerUnit = useMemo(() => {
    const yieldQty = Number(form.yieldQty);
    if (!yieldQty || yieldQty <= 0) return 0;
    return calculatedCost / yieldQty;
  }, [calculatedCost, form.yieldQty]);

  const nextRowId = () => {
    rowIdCounter.current += 1;
    return Date.now() + rowIdCounter.current;
  };

  const addIngredient = () => {
    setForm(prev => ({
      ...prev,
      ingredients: [...prev.ingredients, { rowId: nextRowId(), storageId: '', qty: '', unit: 'kg' }]
    }));
  };

  const removeIngredient = (idx) => {
    setForm(prev => ({
      ...prev,
      ingredients: prev.ingredients.filter((_, i) => i !== idx)
    }));
  };

  const updateIngredient = (idx, field, value) => {
    setForm(prev => {
      const ingredients = [...prev.ingredients];
      ingredients[idx] = { ...ingredients[idx], [field]: value };
      if (field === 'storageId' && value) {
        const selected = storage.find(s => String(s.id) === String(value));
        if (selected) {
          ingredients[idx].unit = selected.unit;
        }
      }
      return { ...prev, ingredients };
    });
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name required';
    if (!form.yieldQty || Number(form.yieldQty) <= 0) errs.yieldQty = 'Valid yield required';
    form.ingredients.forEach((ing, i) => {
      if (!ing.storageId) errs[`ing_${i}_storage`] = 'Select an item from storage';
      if (!ing.qty || Number(ing.qty) <= 0) errs[`ing_${i}_qty`] = 'Valid quantity required';
    });
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleAdd = () => {
    if (!validate()) return;
    const enrichedIngredients = form.ingredients.map(ing => {
      const storageItem = storage.find(s => String(s.id) === String(ing.storageId));
      return {
        ...ing,
        articleName: storageItem?.articleName || 'Unknown',
        storageUnit: storageItem?.unit || ing.unit,
        unitPrice: storageItem?.unitPrice || 0,
      };
    });
    addPreProduct({
      ...form,
      yieldQty: Number(form.yieldQty),
      totalCost: calculatedCost,
      costPerUnit: costPerUnit,
      ingredients: enrichedIngredients,
      createdAt: new Date().toISOString(),
    });
    setShowForm(false);
    setForm({ name: '', yieldQty: '', yieldUnit: 'kg', ingredients: [{ rowId: Date.now(), storageId: '', qty: '', unit: 'kg' }] });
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

  const errorStyle = {
    fontSize: '12px',
    color: theme.danger,
    marginTop: theme.space1,
  };

  return (
    <Layout pageTitle="Pre-product">
      <div style={{ display: 'flex', flexDirection: 'column', gap: theme.space5 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: '14px', color: theme.textMuted }}>
            {preProducts.length} pre-product{preProducts.length !== 1 ? 's' : ''}
          </div>
          <Button variant="primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ Create Pre-product'}
          </Button>
        </div>

        {showForm && (
          <Card padding="space6" radius="radiusLg" shadow="shadowMd">
            <h3 style={{ margin: `0 0 ${theme.space4} 0`, fontSize: '18px', color: theme.textPrimary }}>Create Pre-product</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: theme.space4, marginBottom: theme.space4 }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: theme.textSecondary, textTransform: 'uppercase', marginBottom: theme.space2, display: 'block' }}>Name *</label>
                <input type="text" placeholder="e.g. Tomato Sauce" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} style={{ ...inputStyle, borderColor: errors.name ? theme.danger : theme.borderMedium }} />
                {errors.name && <div style={errorStyle}>{errors.name}</div>}
              </div>
              <div style={{ display: 'flex', gap: theme.space2 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: theme.textSecondary, textTransform: 'uppercase', marginBottom: theme.space2, display: 'block' }}>Yield Qty *</label>
                  <input type="number" min="0" step="0.01" placeholder="0" value={form.yieldQty} onChange={e => setForm({ ...form, yieldQty: e.target.value })} style={{ ...inputStyle, borderColor: errors.yieldQty ? theme.danger : theme.borderMedium }} />
                  {errors.yieldQty && <div style={errorStyle}>{errors.yieldQty}</div>}
                </div>
                <div style={{ width: '100px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: theme.textSecondary, textTransform: 'uppercase', marginBottom: theme.space2, display: 'block' }}>Unit</label>
                  <select value={form.yieldUnit} onChange={e => setForm({ ...form, yieldUnit: e.target.value })} style={selectStyle}>
                    {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
              </div>
            </div>

            <Card bg="bgPage" padding="space4" radius="radiusMd" style={{ marginBottom: theme.space4 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: theme.space3 }}>
                <div>
                  <div style={{ fontSize: '12px', color: theme.textMuted }}>Total Ingredient Cost</div>
                  <div style={{ fontSize: '22px', fontWeight: 700, color: theme.textPrimary }}>{formatCurrency(calculatedCost)}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '12px', color: theme.textMuted }}>Cost per {form.yieldUnit || 'unit'}</div>
                  <div style={{ fontSize: '22px', fontWeight: 700, color: theme.success }}>{formatCurrency(costPerUnit)}</div>
                </div>
              </div>
            </Card>

            <div style={{ fontSize: '14px', fontWeight: 600, color: theme.textSecondary, marginBottom: theme.space3 }}>Ingredients from Storage</div>

            {storage.length === 0 && (
              <Card bg="warningLight" padding="space4" radius="radiusMd" style={{ marginBottom: theme.space4 }}>
                <div style={{ fontSize: '14px', color: theme.warning }}>
                  No storage items available. Add items through Purchases first.
                </div>
              </Card>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: theme.space3 }}>
              {form.ingredients.map((ing, i) => {
                const selectedItem = storage.find(s => String(s.id) === String(ing.storageId));
                const lineCost = selectedItem && ing.qty ? Number(ing.qty) * Number(selectedItem.unitPrice || 0) : 0;
                return (
                  <div key={ing.rowId}>
                    <div style={{ display: 'flex', gap: theme.space2, alignItems: 'flex-end', flexWrap: 'wrap' }}>
                      <div style={{ flex: 2, minWidth: '180px' }}>
                        <label style={{ fontSize: '11px', fontWeight: 600, color: theme.textSecondary, textTransform: 'uppercase', marginBottom: theme.space1, display: 'block' }}>Storage Item *</label>
                        <select
                          value={ing.storageId}
                          onChange={e => updateIngredient(i, 'storageId', e.target.value)}
                          style={{ ...selectStyle, borderColor: errors[`ing_${i}_storage`] ? theme.danger : theme.borderMedium }}
                        >
                          <option value="">-- Select from storage --</option>
                          {storage.map(s => (
                            <option key={s.id} value={s.id}>
                              {s.articleName} ({s.qty} {s.unit} @ {formatCurrency(s.unitPrice)}/{s.unit})
                            </option>
                          ))}
                        </select>
                        {errors[`ing_${i}_storage`] && <div style={errorStyle}>{errors[`ing_${i}_storage`]}</div>}
                      </div>
                      <div style={{ flex: 1, minWidth: '100px' }}>
                        <label style={{ fontSize: '11px', fontWeight: 600, color: theme.textSecondary, textTransform: 'uppercase', marginBottom: theme.space1, display: 'block' }}>Qty *</label>
                        <input type="number" min="0" step="0.01" placeholder="Qty" value={ing.qty} onChange={e => updateIngredient(i, 'qty', e.target.value)} style={{ ...inputStyle, borderColor: errors[`ing_${i}_qty`] ? theme.danger : theme.borderMedium }} />
                        {errors[`ing_${i}_qty`] && <div style={errorStyle}>{errors[`ing_${i}_qty`]}</div>}
                      </div>
                      <div style={{ width: '100px' }}>
                        <label style={{ fontSize: '11px', fontWeight: 600, color: theme.textSecondary, textTransform: 'uppercase', marginBottom: theme.space1, display: 'block' }}>Unit</label>
                        <select value={ing.unit} onChange={e => updateIngredient(i, 'unit', e.target.value)} style={selectStyle}>
                          {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                        </select>
                      </div>
                      <div style={{ minWidth: '100px', paddingBottom: theme.space2 }}>
                        <div style={{ fontSize: '11px', color: theme.textMuted }}>Cost</div>
                        <div style={{ fontSize: '14px', fontWeight: 600, color: theme.textPrimary }}>{formatCurrency(lineCost)}</div>
                      </div>
                      {form.ingredients.length > 1 && (
                        <button onClick={() => removeIngredient(i)} style={{ width: '40px', height: '40px', borderRadius: theme.radiusMd, border: `1.5px solid ${theme.dangerLight}`, background: theme.dangerLight, color: theme.danger, cursor: 'pointer' }}>x</button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <button onClick={addIngredient} style={{ marginTop: theme.space3, padding: `${theme.space2} ${theme.space4}`, background: theme.bgPage, border: `1.5px dashed ${theme.borderMedium}`, borderRadius: theme.radiusMd, color: theme.textSecondary, fontSize: '14px', fontWeight: 500, cursor: 'pointer', fontFamily: theme.fontSans }}>+ Add Ingredient</button>

            <div style={{ marginTop: theme.space4 }}>
              <Button variant="primary" onClick={handleAdd}>Create Pre-product</Button>
            </div>
          </Card>
        )}

        {preProducts.length === 0 ? (
          <Card padding="space8" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '16px', color: theme.textMuted }}>No pre-products yet</div>
            <div style={{ fontSize: '14px', color: theme.textLight, marginTop: theme.space2 }}>Create recipes for sauces, mixes, and other prepared items.</div>
          </Card>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: theme.space4 }}>
            {preProducts.map(pp => (
              <Card key={pp.id} padding="space5" radius="radiusLg" shadow="shadowSm">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: theme.space3 }}>
                  <div>
                    <div style={{ fontSize: '16px', fontWeight: 600, color: theme.textPrimary }}>{pp.name}</div>
                    <div style={{ fontSize: '13px', color: theme.textMuted, marginTop: theme.space1 }}>Yield: {pp.yieldQty} {pp.yieldUnit}</div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => removePreProduct(pp.id)}>Delete</Button>
                </div>
                <div style={{ display: 'flex', gap: theme.space4, marginBottom: theme.space3 }}>
                  <div>
                    <div style={{ fontSize: '12px', color: theme.textMuted }}>Total Cost</div>
                    <div style={{ fontSize: '18px', fontWeight: 700, color: theme.textPrimary }}>{formatCurrency(pp.totalCost)}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: theme.textMuted }}>Cost / {pp.yieldUnit}</div>
                    <div style={{ fontSize: '18px', fontWeight: 700, color: theme.success }}>{formatCurrency(pp.costPerUnit)}</div>
                  </div>
                </div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: theme.textSecondary, marginBottom: theme.space2 }}>Ingredients:</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: theme.space1 }}>
                  {pp.ingredients.map((ing, i) => (
                    <div key={i} style={{ fontSize: '13px', color: theme.textMuted }}>
                      {ing.articleName}: {ing.qty} {ing.unit} @ {formatCurrency(ing.unitPrice)}/{ing.unit} = {formatCurrency(Number(ing.qty) * Number(ing.unitPrice || 0))}
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default PreProduct;

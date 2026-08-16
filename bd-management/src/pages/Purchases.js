import React, { useState } from 'react';
import { useTheme } from '../themes/ThemeProvider';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import Layout from '../components/Layout/Layout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';

const UNITS = ['pcs', 'kg', 'g', 'ltr', 'ml', 'tray', 'can', 'box', 'bag', 'bottle'];

const initialItem = () => ({
  articleName: '',
  purchaseQty: '',
  purchaseUnit: 'pcs',
  pricePerUnit: '',
  convertToStorage: false,
  conversionQty: '1',
  conversionUnit: 'kg',
});

const Purchases = () => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { purchases, addPurchase, removePurchase } = useData();
  const [showForm, setShowForm] = useState(false);
  const [expandedOrderId, setExpandedOrderId] = useState(null);

  const [form, setForm] = useState({
    supplierName: '',
    invoiceNumber: 'INV-' + String(purchases.length + 1).padStart(3, '0'),
    orderedBy: user?.name || 'Manager',
    items: [initialItem()],
  });

  const [errors, setErrors] = useState({});

  const toggleOrder = (orderId) => {
    setExpandedOrderId(prev => prev === orderId ? null : orderId);
  };

  const updateForm = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: undefined }));
  };

  const updateItem = (index, field, value) => {
    setForm(prev => {
      const items = [...prev.items];
      items[index] = { ...items[index], [field]: value };
      return { ...prev, items };
    });
  };

  const addItem = () => {
    setForm(prev => ({ ...prev, items: [...prev.items, initialItem()] }));
  };

  const removeItem = (index) => {
    setForm(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const validate = () => {
    const errs = {};
    if (!form.supplierName.trim()) errs.supplierName = 'Supplier name is required';
    if (!form.orderedBy.trim()) errs.orderedBy = 'Ordered by is required';
    form.items.forEach((item, i) => {
      if (!item.articleName.trim()) errs[`item_${i}_articleName`] = 'Required';
      if (!item.purchaseQty || Number(item.purchaseQty) <= 0) errs[`item_${i}_purchaseQty`] = 'Required';
      if (!item.pricePerUnit || Number(item.pricePerUnit) <= 0) errs[`item_${i}_pricePerUnit`] = 'Required';
    });
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleCreate = () => {
    if (!validate()) return;
    const total = form.items.reduce((sum, item) => sum + (Number(item.purchaseQty) * Number(item.pricePerUnit)), 0);
    addPurchase({
      ...form,
      total,
      date: new Date().toISOString(),
    });
    setShowForm(false);
    setForm({
      supplierName: '',
      invoiceNumber: 'INV-' + String(purchases.length + 2).padStart(3, '0'),
      orderedBy: user?.name || 'Manager',
      items: [initialItem()],
    });
    setErrors({});
  };

  const handleCancel = () => {
    setShowForm(false);
    setForm({
      supplierName: '',
      invoiceNumber: 'INV-' + String(purchases.length + 1).padStart(3, '0'),
      orderedBy: user?.name || 'Manager',
      items: [initialItem()],
    });
    setErrors({});
  };

  const formatCurrency = (val) => `${Number(val || 0).toFixed(2)} DT`;

  const labelStyle = {
    fontSize: '12px',
    fontWeight: 600,
    color: theme.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginBottom: theme.space2,
    display: 'block',
  };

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
    transition: theme.transitionFast,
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
    <Layout pageTitle="Purchases">
      <div style={{ display: 'flex', flexDirection: 'column', gap: theme.space5 }}>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: '14px', color: theme.textMuted }}>
            {purchases.length} purchase order{purchases.length !== 1 ? 's' : ''}
          </div>
          <Button variant="primary" onClick={() => setShowForm(true)}>
            + New Purchase Order
          </Button>
        </div>

        {!showForm && purchases.length === 0 && (
          <Card padding="space8" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '16px', color: theme.textMuted, marginBottom: theme.space3 }}>
              No purchase orders yet
            </div>
            <div style={{ fontSize: '14px', color: theme.textLight }}>
              Click "New Purchase Order" to create your first one.
            </div>
          </Card>
        )}

        {!showForm && purchases.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: theme.space3 }}>
            {purchases.map(order => {
              const isExpanded = expandedOrderId === order.id;
              return (
                <Card
                  key={order.id}
                  padding="space5"
                  shadow="shadowSm"
                  style={{ cursor: 'pointer', transition: theme.transitionFast }}
                >
                  {/* Order Header — Click to expand */}
                  <div
                    onClick={() => toggleOrder(order.id)}
                    style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: theme.space3 }}>
                      <span style={{
                        fontSize: '12px',
                        color: theme.textLight,
                        transition: theme.transitionFast,
                        transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                        display: 'inline-block',
                      }}>
                        ▶
                      </span>
                      <div>
                        <div style={{ fontSize: '16px', fontWeight: 600, color: theme.textPrimary }}>
                          {order.supplierName}
                        </div>
                        <div style={{ fontSize: '13px', color: theme.textMuted, marginTop: theme.space1 }}>
                          {order.invoiceNumber} · {order.items.length} item{order.items.length !== 1 ? 's' : ''} · Ordered by {order.orderedBy}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: theme.space4 }}>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '18px', fontWeight: 700, color: theme.textPrimary }}>
                          {formatCurrency(order.total)}
                        </div>
                        <div style={{ fontSize: '12px', color: theme.textMuted }}>
                          {new Date(order.date).toLocaleDateString()}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => { e.stopPropagation(); removePurchase(order.id); }}
                      >
                        🗑
                      </Button>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {isExpanded && (
                    <div style={{
                      marginTop: theme.space4,
                      paddingTop: theme.space4,
                      borderTop: `1px solid ${theme.borderLight}`,
                      animation: 'fadeIn 0.2s ease',
                    }}>
                      <style>{`
                        @keyframes fadeIn {
                          from { opacity: 0; transform: translateY(-4px); }
                          to { opacity: 1; transform: translateY(0); }
                        }
                      `}</style>

                      <div style={{ fontSize: '13px', fontWeight: 600, color: theme.textSecondary, marginBottom: theme.space3, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        Order Details
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: theme.space2 }}>
                        {order.items.map((item, idx) => (
                          <div
                            key={idx}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              padding: `${theme.space3} ${theme.space4}`,
                              background: theme.bgPage,
                              borderRadius: theme.radiusMd,
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: theme.space3, flex: 1 }}>
                              <span style={{
                                width: '28px',
                                height: '28px',
                                borderRadius: theme.radiusSm,
                                background: theme.tan,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '12px',
                                fontWeight: 600,
                                color: theme.primaryNavy,
                                flexShrink: 0,
                              }}>
                                {idx + 1}
                              </span>
                              <div>
                                <div style={{ fontSize: '14px', fontWeight: 500, color: theme.textPrimary }}>
                                  {item.articleName}
                                </div>
                                <div style={{ fontSize: '12px', color: theme.textMuted, marginTop: '2px' }}>
                                  {item.purchaseQty} {item.purchaseUnit} @ {formatCurrency(item.pricePerUnit)} each
                                </div>
                              </div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                              <div style={{ fontSize: '14px', fontWeight: 600, color: theme.textPrimary }}>
                                {formatCurrency(Number(item.purchaseQty) * Number(item.pricePerUnit))}
                              </div>
                              {item.convertToStorage && (
                                <div style={{ fontSize: '11px', color: theme.info, marginTop: '2px' }}>
                                  Converted: 1 {item.purchaseUnit} = {item.conversionQty} {item.conversionUnit}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginTop: theme.space4,
                        paddingTop: theme.space3,
                        borderTop: `1px solid ${theme.borderLight}`,
                      }}>
                        <div style={{ fontSize: '13px', color: theme.textMuted }}>
                          {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: theme.space2 }}>
                          <span style={{ fontSize: '14px', color: theme.textSecondary }}>Total:</span>
                          <span style={{ fontSize: '20px', fontWeight: 700, color: theme.textPrimary }}>
                            {formatCurrency(order.total)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}

        {showForm && (
          <div style={{
            position: 'fixed',
            inset: 0,
            background: theme.bgOverlay,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: theme.zModal,
            padding: theme.space4,
            overflow: 'auto',
          }}>
            <Card
              bg="bgCard"
              padding="space6"
              radius="radiusXl"
              shadow="shadowLg"
              style={{
                width: '100%',
                maxWidth: '720px',
                maxHeight: '90vh',
                overflowY: 'auto',
              }}
            >
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: theme.space6,
              }}>
                <h2 style={{ fontSize: '22px', fontWeight: 700, color: theme.textPrimary, margin: 0 }}>
                  New Purchase Order
                </h2>
                <button
                  onClick={handleCancel}
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: theme.radiusMd,
                    border: `1.5px solid ${theme.borderMedium}`,
                    background: theme.bgCard,
                    color: theme.textMuted,
                    fontSize: '18px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  ✕
                </button>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: theme.space4,
                marginBottom: theme.space5,
              }}>
                <div>
                  <label style={labelStyle}>Supplier Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Fresh Foods Inc."
                    value={form.supplierName}
                    onChange={e => updateForm('supplierName', e.target.value)}
                    style={{
                      ...inputStyle,
                      borderColor: errors.supplierName ? theme.danger : theme.borderMedium,
                    }}
                  />
                  {errors.supplierName && <div style={errorStyle}>{errors.supplierName}</div>}
                </div>
                <div>
                  <label style={labelStyle}>Invoice Number</label>
                  <input
                    type="text"
                    value={form.invoiceNumber}
                    onChange={e => updateForm('invoiceNumber', e.target.value)}
                    style={inputStyle}
                  />
                </div>
              </div>

              <div style={{ marginBottom: theme.space5 }}>
                <label style={labelStyle}>Ordered By *</label>
                <select
                  value={form.orderedBy}
                  onChange={e => updateForm('orderedBy', e.target.value)}
                  style={{
                    ...selectStyle,
                    width: '100%',
                    maxWidth: '320px',
                    borderColor: errors.orderedBy ? theme.danger : theme.borderMedium,
                  }}
                >
                  <option value={user?.name || 'Manager'}>{user?.name || 'Manager'}</option>
                  <option value="Manager">Manager</option>
                  <option value="Chef">Chef</option>
                  <option value="Purchasing Agent">Purchasing Agent</option>
                </select>
                {errors.orderedBy && <div style={errorStyle}>{errors.orderedBy}</div>}
              </div>

              <div style={{ fontSize: '18px', fontWeight: 700, color: theme.textPrimary, marginBottom: theme.space4 }}>
                Items Bought
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: theme.space4 }}>
                {form.items.map((item, index) => (
                  <Card
                    key={index}
                    bg="bgPage"
                    padding="space5"
                    radius="radiusLg"
                    style={{ position: 'relative' }}
                  >
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: theme.space4,
                    }}>
                      <span style={{
                        fontSize: '12px',
                        fontWeight: 600,
                        color: theme.textSecondary,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                      }}>
                        Item {index + 1}
                      </span>
                      {form.items.length > 1 && (
                        <button
                          onClick={() => removeItem(index)}
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: theme.radiusMd,
                            border: `1.5px solid ${theme.dangerLight}`,
                            background: theme.dangerLight,
                            color: theme.danger,
                            fontSize: '14px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          ✕
                        </button>
                      )}
                    </div>

                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                      gap: theme.space4,
                      marginBottom: theme.space4,
                    }}>
                      <div>
                        <label style={labelStyle}>Article Name *</label>
                        <input
                          type="text"
                          placeholder="e.g. Eggs, Tuna, Flour"
                          value={item.articleName}
                          onChange={e => updateItem(index, 'articleName', e.target.value)}
                          style={{
                            ...inputStyle,
                            borderColor: errors[`item_${index}_articleName`] ? theme.danger : theme.borderMedium,
                          }}
                        />
                        {errors[`item_${index}_articleName`] && <div style={errorStyle}>{errors[`item_${index}_articleName`]}</div>}
                      </div>
                      <div>
                        <label style={labelStyle}>Purchase Qty *</label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          placeholder="QTY"
                          value={item.purchaseQty}
                          onChange={e => updateItem(index, 'purchaseQty', e.target.value)}
                          style={{
                            ...inputStyle,
                            borderColor: errors[`item_${index}_purchaseQty`] ? theme.danger : theme.borderMedium,
                          }}
                        />
                        {errors[`item_${index}_purchaseQty`] && <div style={errorStyle}>{errors[`item_${index}_purchaseQty`]}</div>}
                      </div>
                    </div>

                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                      gap: theme.space4,
                      marginBottom: theme.space4,
                    }}>
                      <div>
                        <label style={labelStyle}>Purchase Unit *</label>
                        <select
                          value={item.purchaseUnit}
                          onChange={e => updateItem(index, 'purchaseUnit', e.target.value)}
                          style={selectStyle}
                        >
                          {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                        </select>
                      </div>
                      <div>
                        <label style={labelStyle}>Price Per Unit (DT) *</label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          placeholder="Price"
                          value={item.pricePerUnit}
                          onChange={e => updateItem(index, 'pricePerUnit', e.target.value)}
                          style={{
                            ...inputStyle,
                            borderColor: errors[`item_${index}_pricePerUnit`] ? theme.danger : theme.borderMedium,
                          }}
                        />
                        {errors[`item_${index}_pricePerUnit`] && <div style={errorStyle}>{errors[`item_${index}_pricePerUnit`]}</div>}
                      </div>
                    </div>

                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: theme.space3,
                      marginBottom: item.convertToStorage ? theme.space4 : 0,
                    }}>
                      <button
                        onClick={() => updateItem(index, 'convertToStorage', !item.convertToStorage)}
                        style={{
                          width: '44px',
                          height: '24px',
                          borderRadius: '12px',
                          border: 'none',
                          background: item.convertToStorage ? theme.info : theme.borderMedium,
                          position: 'relative',
                          cursor: 'pointer',
                          transition: theme.transitionFast,
                        }}
                      >
                        <div style={{
                          width: '20px',
                          height: '20px',
                          borderRadius: '50%',
                          background: '#fff',
                          position: 'absolute',
                          top: '2px',
                          left: item.convertToStorage ? '22px' : '2px',
                          transition: theme.transitionFast,
                          boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
                        }} />
                      </button>
                      <span style={{ fontSize: '14px', fontWeight: 500, color: theme.textPrimary }}>
                        Conversion to Storage
                      </span>
                    </div>

                    {item.convertToStorage && (
                      <Card
                        bg="bgCard"
                        padding="space4"
                        radius="radiusMd"
                        border
                        borderColor="borderMedium"
                      >
                        <div style={{
                          fontSize: '12px',
                          fontWeight: 600,
                          color: theme.textSecondary,
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px',
                          marginBottom: theme.space3,
                        }}>
                          Convert Purchase Unit to Storage Unit
                        </div>
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: theme.space3,
                          flexWrap: 'wrap',
                        }}>
                          <span style={{ fontSize: '16px', fontWeight: 600, color: theme.textPrimary }}>1</span>
                          <select
                            value={item.purchaseUnit}
                            disabled
                            style={{ ...selectStyle, width: 'auto', opacity: 0.6 }}
                          >
                            <option>{item.purchaseUnit}</option>
                          </select>
                          <span style={{ fontSize: '16px', fontWeight: 600, color: theme.textPrimary }}>=</span>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={item.conversionQty}
                            onChange={e => updateItem(index, 'conversionQty', e.target.value)}
                            style={{ ...inputStyle, width: '80px' }}
                          />
                          <select
                            value={item.conversionUnit}
                            onChange={e => updateItem(index, 'conversionUnit', e.target.value)}
                            style={{ ...selectStyle, width: 'auto' }}
                          >
                            {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                          </select>
                        </div>
                        <div style={{
                          fontSize: '12px',
                          color: theme.textLight,
                          marginTop: theme.space2,
                        }}>
                          Example: 1 tray = 30 pcs, 1 can = 1.25 kg
                        </div>
                      </Card>
                    )}
                  </Card>
                ))}
              </div>

              <button
                onClick={addItem}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: theme.space2,
                  marginTop: theme.space4,
                  marginBottom: theme.space6,
                  padding: `${theme.space2} ${theme.space4}`,
                  background: theme.bgPage,
                  border: `1.5px dashed ${theme.borderMedium}`,
                  borderRadius: theme.radiusMd,
                  color: theme.textSecondary,
                  fontSize: '14px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  fontFamily: theme.fontSans,
                }}
              >
                + Add Another Item
              </button>

              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: theme.space3,
                paddingTop: theme.space4,
                borderTop: `1px solid ${theme.borderLight}`,
              }}>
                <Button variant="ghost" onClick={handleCancel}>
                  Cancel
                </Button>
                <Button variant="primary" onClick={handleCreate}>
                  Create Order
                </Button>
              </div>
            </Card>
          </div>
        )}

      </div>
    </Layout>
  );
};

export default Purchases;
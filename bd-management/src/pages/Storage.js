import React, { useState, useMemo } from 'react';
import { useTheme } from '../themes/ThemeProvider';
import { useData } from '../context/DataContext';
import Layout from '../components/Layout/Layout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';

const Storage = () => {
  const { theme } = useTheme();
  const { storage, updateStorageItem, removeStorageItem } = useData();
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ qty: '', minStock: '' });

  const filtered = useMemo(() => {
    if (!search.trim()) return storage;
    return storage.filter(s =>
      s.articleName.toLowerCase().includes(search.toLowerCase())
    );
  }, [storage, search]);

  const startEdit = (item) => {
    setEditingId(item.id);
    setEditForm({ qty: String(item.qty), minStock: String(item.minStock || 10) });
  };

  const saveEdit = (item) => {
    const newQty = Number(editForm.qty);
    const newMin = Number(editForm.minStock);
    if (isNaN(newQty) || newQty < 0 || isNaN(newMin) || newMin < 0) return;
    updateStorageItem(item.id, { qty: newQty, minStock: newMin });
    setEditingId(null);
    setEditForm({ qty: '', minStock: '' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({ qty: '', minStock: '' });
  };

  const isLow = (item) => Number(item.qty) <= Number(item.minStock || 10);

  const inputStyle = {
    width: '80px',
    padding: `${theme.space2} ${theme.space3}`,
    fontSize: '14px',
    fontFamily: theme.fontSans,
    borderRadius: theme.radiusSm,
    border: `1.5px solid ${theme.borderMedium}`,
    background: theme.bgCard,
    color: theme.textPrimary,
    outline: 'none',
  };

  return (
    <Layout pageTitle="Storage">
      <div style={{ display: 'flex', flexDirection: 'column', gap: theme.space5 }}>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: theme.space3 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: theme.space3 }}>
            <div style={{ fontSize: '14px', color: theme.textMuted }}>
              {storage.length} item{storage.length !== 1 ? 's' : ''}
            </div>
            <span style={{
              display: 'flex',
              alignItems: 'center',
              gap: theme.space1,
              fontSize: '12px',
              color: theme.danger,
              background: theme.dangerLight,
              padding: `${theme.space1} ${theme.space3}`,
              borderRadius: theme.radiusMd,
            }}>
              ● {storage.filter(isLow).length} low stock
            </span>
          </div>
          <input
            type="text"
            placeholder="Search items..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              padding: `${theme.space2} ${theme.space4}`,
              fontSize: '14px',
              fontFamily: theme.fontSans,
              borderRadius: theme.radiusMd,
              border: `1.5px solid ${theme.borderMedium}`,
              background: theme.bgCard,
              color: theme.textPrimary,
              outline: 'none',
              width: '240px',
            }}
          />
        </div>

        {filtered.length === 0 ? (
          <Card padding="space8" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '16px', color: theme.textMuted }}>
              {storage.length === 0 ? 'No storage items yet' : 'No items match your search'}
            </div>
            <div style={{ fontSize: '14px', color: theme.textLight, marginTop: theme.space2 }}>
              {storage.length === 0
                ? 'Create a purchase order to automatically add items to storage.'
                : 'Try a different search term.'}
            </div>
          </Card>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: theme.space4,
          }}>
            {filtered.map(item => (
              <Card
                key={item.id}
                padding="space5"
                radius="radiusLg"
                shadow="shadowSm"
                border={isLow(item)}
                borderColor={isLow(item) ? 'danger' : 'borderLight'}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: theme.space3 }}>
                  <div>
                    <div style={{ fontSize: '16px', fontWeight: 600, color: theme.textPrimary }}>
                      {item.articleName}
                    </div>
                    <div style={{ fontSize: '12px', color: theme.textMuted, marginTop: theme.space1 }}>
                      {item.location || 'Main Warehouse'}
                    </div>
                  </div>
                  {isLow(item) && (
                    <span style={{
                      fontSize: '11px',
                      fontWeight: 600,
                      color: theme.danger,
                      background: theme.dangerLight,
                      padding: `${theme.space1} ${theme.space2}`,
                      borderRadius: theme.radiusSm,
                    }}>
                      LOW
                    </span>
                  )}
                </div>

                {editingId === item.id ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: theme.space3 }}>
                    <div style={{ display: 'flex', gap: theme.space3, alignItems: 'center', flexWrap: 'wrap' }}>
                      <div>
                        <label style={{ fontSize: '11px', color: theme.textMuted, display: 'block', marginBottom: theme.space1 }}>Quantity</label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={editForm.qty}
                          onChange={e => setEditForm({ ...editForm, qty: e.target.value })}
                          style={inputStyle}
                          autoFocus
                        />
                      </div>
                      <span style={{ fontSize: '14px', color: theme.textMuted, paddingTop: theme.space3 }}>{item.unit}</span>
                      <div>
                        <label style={{ fontSize: '11px', color: theme.textMuted, display: 'block', marginBottom: theme.space1 }}>Min Stock</label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={editForm.minStock}
                          onChange={e => setEditForm({ ...editForm, minStock: e.target.value })}
                          style={inputStyle}
                        />
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: theme.space2 }}>
                      <Button variant="primary" size="sm" onClick={() => saveEdit(item)}>Save</Button>
                      <Button variant="ghost" size="sm" onClick={cancelEdit}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: theme.space2, marginBottom: theme.space2 }}>
                      <span style={{ fontSize: '28px', fontWeight: 700, color: isLow(item) ? theme.danger : theme.textPrimary }}>
                        {item.qty}
                      </span>
                      <span style={{ fontSize: '14px', color: theme.textMuted }}>{item.unit}</span>
                    </div>
                    <div style={{ fontSize: '12px', color: theme.textLight, marginBottom: theme.space3 }}>
                      Min stock: {item.minStock || 10} · Unit price: {Number(item.unitPrice || 0).toFixed(3)} DT/{item.unit}
                    </div>
                    <div style={{ fontSize: '12px', color: theme.textLight, marginBottom: theme.space3 }}>
                      Last updated: {new Date(item.lastUpdated).toLocaleDateString()}
                    </div>
                    <div style={{ display: 'flex', gap: theme.space2 }}>
                      <Button variant="outline" size="sm" onClick={() => startEdit(item)}>Edit</Button>
                      <Button variant="ghost" size="sm" onClick={() => removeStorageItem(item.id)}>Delete</Button>
                    </div>
                  </>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Storage;

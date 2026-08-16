import React, { useState } from 'react';
import { useTheme } from '../themes/ThemeProvider';
import { useData } from '../context/DataContext';
import Layout from '../components/Layout/Layout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';

const SalesPOS = () => {
  const { theme } = useTheme();
  const { products, sales, addSale } = useData();
  const [cart, setCart] = useState([]);

  const addToCart = (product) => {
    const existing = cart.find(c => c.productId === product.id);
    if (existing) {
      setCart(cart.map(c => c.productId === product.id ? { ...c, qty: c.qty + 1 } : c));
    } else {
      setCart([...cart, { productId: product.id, name: product.name, price: product.price, qty: 1 }]);
    }
  };

  const updateQty = (productId, qty) => {
    if (qty <= 0) {
      setCart(cart.filter(c => c.productId !== productId));
    } else {
      setCart(cart.map(c => c.productId === productId ? { ...c, qty } : c));
    }
  };

  const total = cart.reduce((s, c) => s + c.price * c.qty, 0);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    addSale({
      items: cart,
      total,
      date: new Date().toISOString(),
    });
    setCart([]);
  };

  const formatCurrency = (val) => `${Number(val || 0).toFixed(2)} DT`;

  return (
    <Layout pageTitle="Sales / POS">
      <div style={{ display: 'flex', flexDirection: 'column', gap: theme.space5 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: theme.space4 }}>
          {/* Product Grid */}
          <div>
            <div style={{ fontSize: '16px', fontWeight: 600, color: theme.textPrimary, marginBottom: theme.space3 }}>Products</div>
            {products.length === 0 ? (
              <Card padding="space6" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '14px', color: theme.textMuted }}>No products available</div>
                <div style={{ fontSize: '13px', color: theme.textLight, marginTop: theme.space2 }}>Add products in the Products page first.</div>
              </Card>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: theme.space3 }}>
                {products.map(product => (
                  <Card key={product.id} padding="space4" radius="radiusMd" shadow="shadowSm" style={{ cursor: 'pointer' }} onClick={() => addToCart(product)}>
                    <div style={{ fontSize: '14px', fontWeight: 600, color: theme.textPrimary, marginBottom: theme.space1 }}>{product.name}</div>
                    <div style={{ fontSize: '13px', color: theme.textMuted }}>{formatCurrency(product.price)}</div>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Cart */}
          <Card padding="space5" radius="radiusLg" shadow="shadowMd" style={{ minHeight: '300px', display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: '16px', fontWeight: 600, color: theme.textPrimary, marginBottom: theme.space3 }}>Current Sale</div>
            {cart.length === 0 ? (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: theme.textLight, fontSize: '14px' }}>
                Tap a product to add it
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', flexDirection: 'column', gap: theme.space2, flex: 1 }}>
                  {cart.map(item => (
                    <div key={item.productId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: `${theme.space2} 0`, borderBottom: `1px solid ${theme.borderLight}` }}>
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 500, color: theme.textPrimary }}>{item.name}</div>
                        <div style={{ fontSize: '12px', color: theme.textMuted }}>{formatCurrency(item.price)} each</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: theme.space2 }}>
                        <button onClick={() => updateQty(item.productId, item.qty - 1)} style={{ width: '28px', height: '28px', borderRadius: theme.radiusSm, border: `1.5px solid ${theme.borderMedium}`, background: theme.bgCard, cursor: 'pointer', fontSize: '16px' }}>−</button>
                        <span style={{ fontSize: '14px', fontWeight: 600, minWidth: '24px', textAlign: 'center' }}>{item.qty}</span>
                        <button onClick={() => updateQty(item.productId, item.qty + 1)} style={{ width: '28px', height: '28px', borderRadius: theme.radiusSm, border: `1.5px solid ${theme.borderMedium}`, background: theme.bgCard, cursor: 'pointer', fontSize: '16px' }}>+</button>
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{ borderTop: `2px solid ${theme.borderLight}`, marginTop: theme.space3, paddingTop: theme.space3 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: theme.space3 }}>
                    <span style={{ fontSize: '16px', fontWeight: 600, color: theme.textPrimary }}>Total</span>
                    <span style={{ fontSize: '22px', fontWeight: 700, color: theme.textPrimary }}>{formatCurrency(total)}</span>
                  </div>
                  <Button variant="primary" fullWidth onClick={handleCheckout}>Complete Sale</Button>
                </div>
              </>
            )}
          </Card>
        </div>

        {/* Recent Sales */}
        {sales.length > 0 && (
          <Card padding="space5" radius="radiusLg">
            <div style={{ fontSize: '16px', fontWeight: 600, color: theme.textPrimary, marginBottom: theme.space3 }}>Recent Sales</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: theme.space2 }}>
              {sales.slice(0, 5).map(sale => (
                <div key={sale.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: `${theme.space2} 0`, borderBottom: `1px solid ${theme.borderLight}` }}>
                  <div style={{ fontSize: '14px', color: theme.textPrimary }}>{sale.items.length} item{sale.items.length !== 1 ? 's' : ''}</div>
                  <div style={{ display: 'flex', gap: theme.space4, alignItems: 'center' }}>
                    <span style={{ fontSize: '14px', fontWeight: 600, color: theme.textPrimary }}>{formatCurrency(sale.total)}</span>
                    <span style={{ fontSize: '12px', color: theme.textMuted }}>{new Date(sale.date).toLocaleTimeString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </Layout>
  );
};

export default SalesPOS;
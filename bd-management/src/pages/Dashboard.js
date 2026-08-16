import React from 'react';
import { useTheme } from '../themes/ThemeProvider';
import { useData } from '../context/DataContext';
import Layout from '../components/Layout/Layout';
import Card from '../components/common/Card';

const Dashboard = () => {
  const { theme } = useTheme();
  const { stats, storage } = useData();

  // Safe access to nested stats
  const recentPurchases = stats?.recentPurchases || [];
  const recentExpenses = stats?.recentExpenses || [];
  const lowStockItems = stats?.lowStockItems || [];

  const formatCurrency = (val) => `${Number(val || 0).toFixed(2)} DT`;

  const statCards = [
    { label: 'Total Sales', value: formatCurrency(stats?.totalSales), trend: '+12%', positive: true },
    { label: 'Products', value: stats?.totalProducts || 0, trend: '+5%', positive: true },
    { label: 'Storage Items', value: stats?.totalStorageItems || 0, trend: lowStockItems.length > 0 ? `${lowStockItems.length} low` : 'OK', positive: lowStockItems.length === 0 },
    { label: 'Workers', value: stats?.totalWorkers || 0, trend: 'Active', positive: true },
  ];

  return (
    <Layout pageTitle="Dashboard">
      <div style={{ display: 'flex', flexDirection: 'column', gap: theme.space5 }}>

        {/* Stats Row */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: theme.space4,
        }}>
          {statCards.map((stat, i) => (
            <Card key={i} padding="space5" shadow="shadowMd">
              <div style={{ fontSize: '13px', color: theme.textMuted, marginBottom: theme.space2 }}>
                {stat.label}
              </div>
              <div style={{
                fontSize: '28px',
                fontWeight: 700,
                color: theme.textPrimary,
                marginBottom: theme.space1,
              }}>
                {stat.value}
              </div>
              <div style={{
                fontSize: '13px',
                color: stat.positive ? theme.success : theme.danger,
                fontWeight: 500,
              }}>
                {stat.trend}
              </div>
            </Card>
          ))}
        </div>

        {/* Low Stock Alerts */}
        {lowStockItems.length > 0 && (
          <Card bg="dangerLight" padding="space5" radius="radiusLg" border borderColor="dangerLight">
            <div style={{
              fontSize: '16px',
              fontWeight: 600,
              color: theme.danger,
              marginBottom: theme.space3,
              display: 'flex',
              alignItems: 'center',
              gap: theme.space2,
            }}>
              ⚠ Low Stock Alert
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: theme.space3,
            }}>
              {lowStockItems.map(item => (
                <Card key={item.id} bg="bgCard" padding="space3" radius="radiusMd" shadow="shadowSm">
                  <div style={{ fontSize: '14px', fontWeight: 600, color: theme.textPrimary }}>
                    {item.articleName}
                  </div>
                  <div style={{ fontSize: '13px', color: theme.danger, marginTop: theme.space1 }}>
                    {item.qty} {item.unit} left (min: {item.minStock || 10})
                  </div>
                </Card>
              ))}
            </div>
          </Card>
        )}

        {/* Main Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: theme.space4,
        }}>
          {/* Performance Card */}
          <Card
            bg="primaryNavy"
            padding="space6"
            radius="radiusXl"
            style={{ color: theme.textInverse }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: theme.space5 }}>
              <span style={{ fontSize: '16px', fontWeight: 600 }}>Performance</span>
              <span style={{ cursor: 'pointer', opacity: 0.6 }}>⋮</span>
            </div>
            <div style={{ display: 'flex', gap: theme.space6, marginBottom: theme.space5 }}>
              <div>
                <div style={{ fontSize: '32px', fontWeight: 700 }}>76%</div>
                <div style={{ fontSize: '12px', opacity: 0.7 }}>Income</div>
              </div>
              <div style={{ width: '1px', background: 'rgba(255,255,255,0.1)' }} />
              <div>
                <div style={{ fontSize: '32px', fontWeight: 700 }}>44%</div>
                <div style={{ fontSize: '12px', opacity: 0.7 }}>Spendings</div>
              </div>
            </div>
            {['Spending course was taken', 'Deposit programs was setup', 'Cashback program activated'].map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: theme.space3, marginBottom: theme.space3 }}>
                <div style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: theme.radiusFull,
                  background: i === 0 ? theme.coral : i === 1 ? theme.sky : theme.tan,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12px',
                }}>✓</div>
                <span style={{ fontSize: '13px', opacity: 0.9 }}>{item}</span>
              </div>
            ))}
          </Card>

          {/* Activity Chart */}
          <Card
            bg="sky"
            padding="space6"
            radius="radiusXl"
            style={{ minHeight: '280px' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: theme.space4 }}>
              <div style={{ display: 'flex', gap: theme.space4 }}>
                {['Activity', 'Clicks', 'Sales'].map((tab, i) => (
                  <span key={tab} style={{
                    fontSize: '15px',
                    fontWeight: i === 0 ? 600 : 400,
                    color: i === 0 ? theme.textPrimary : theme.textMuted,
                    borderBottom: i === 0 ? `2px solid ${theme.coral}` : '2px solid transparent',
                    paddingBottom: theme.space1,
                    cursor: 'pointer',
                  }}>
                    {tab}
                  </span>
                ))}
              </div>
              <div style={{
                background: theme.primaryNavy,
                color: theme.textInverse,
                padding: `${theme.space1} ${theme.space3}`,
                borderRadius: theme.radiusFull,
                fontSize: '12px',
                fontWeight: 500,
              }}>
                Week ▾
              </div>
            </div>
            <div style={{ fontSize: '12px', color: theme.textMuted, marginBottom: theme.space4 }}>
              Your data updates every 3 hours
            </div>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.4 }}>
              <svg width="100%" height="120" viewBox="0 0 400 120" preserveAspectRatio="none">
                <path d="M0,100 Q50,90 100,80 T200,60 T300,70 T400,40" fill="none" stroke={theme.primaryNavy} strokeWidth="2" opacity="0.3" />
              </svg>
            </div>
          </Card>
        </div>

        {/* Recent Activity */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: theme.space4,
        }}>
          {/* Recent Purchases */}
          <Card padding="space5" radius="radiusLg">
            <div style={{ fontSize: '16px', fontWeight: 600, color: theme.textPrimary, marginBottom: theme.space4 }}>
              Recent Purchases
            </div>
            {recentPurchases.length === 0 ? (
              <div style={{ fontSize: '13px', color: theme.textLight }}>No purchases yet</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: theme.space3 }}>
                {recentPurchases.map(p => (
                  <div key={p.id} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: `${theme.space2} 0`,
                    borderBottom: `1px solid ${theme.borderLight}`,
                  }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 500, color: theme.textPrimary }}>{p.supplierName}</div>
                      <div style={{ fontSize: '12px', color: theme.textMuted }}>{p.invoiceNumber}</div>
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: 600, color: theme.textPrimary }}>
                      {formatCurrency(p.total)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Recent Expenses */}
          <Card padding="space5" radius="radiusLg">
            <div style={{ fontSize: '16px', fontWeight: 600, color: theme.textPrimary, marginBottom: theme.space4 }}>
              Recent Expenses
            </div>
            {recentExpenses.length === 0 ? (
              <div style={{ fontSize: '13px', color: theme.textLight }}>No expenses yet</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: theme.space3 }}>
                {recentExpenses.map(e => (
                  <div key={e.id} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: `${theme.space2} 0`,
                    borderBottom: `1px solid ${theme.borderLight}`,
                  }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 500, color: theme.textPrimary }}>{e.type}</div>
                      <div style={{ fontSize: '12px', color: theme.textMuted }}>{e.description || 'No description'}</div>
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: 600, color: theme.danger }}>
                      {formatCurrency(e.amount)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Engagement */}
        <Card bg="tan" padding="space6" radius="radiusXl">
          <div style={{ marginBottom: theme.space5 }}>
            <div style={{ fontSize: '16px', fontWeight: 600, color: theme.textPrimary, marginBottom: theme.space1 }}>
              Engagement
            </div>
            <div style={{ fontSize: '13px', color: theme.textMuted }}>
              General statistic of user engagement processes.
            </div>
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: theme.space4,
          }}>
            {[
              { label: 'This Day', value: '133', up: true },
              { label: 'This Week', value: '471', up: false },
              { label: 'This Month', value: '929', up: true },
              { label: 'Pending', value: '233', up: true },
            ].map((item, i) => (
              <Card key={i} bg="bgCard" padding="space4" radius="radiusLg" shadow="shadowSm">
                <div style={{
                  width: '32px',
                  height: '32px',
                  background: theme.coral,
                  borderRadius: theme.radiusSm,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: theme.textInverse,
                  fontSize: '14px',
                  marginBottom: theme.space3,
                }}>
                  {['⚡', '◉', '★', '⬆'][i]}
                </div>
                <div style={{ fontSize: '12px', color: theme.textMuted, marginBottom: theme.space1 }}>
                  {item.label}
                </div>
                <div style={{ fontSize: '24px', fontWeight: 700, color: theme.textPrimary, display: 'flex', alignItems: 'center', gap: theme.space2 }}>
                  {item.value}
                  <span style={{ fontSize: '12px', color: item.up ? theme.success : theme.danger }}>
                    {item.up ? '↑' : '↓'}
                  </span>
                </div>
              </Card>
            ))}
            <Card bg="sky" padding="space4" radius="radiusLg" style={{ cursor: 'pointer' }}>
              <div style={{ fontSize: '13px', fontWeight: 600, color: theme.textPrimary, marginBottom: theme.space3 }}>
                Your New Metrics
              </div>
              <div style={{
                width: '28px',
                height: '28px',
                background: theme.primaryNavy,
                borderRadius: theme.radiusFull,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: theme.textInverse,
                fontSize: '12px',
              }}>→</div>
            </Card>
          </div>
        </Card>

      </div>
    </Layout>
  );
};

export default Dashboard;
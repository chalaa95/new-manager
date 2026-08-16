import React, { useState } from 'react';
import { useTheme } from '../themes/ThemeProvider';
import { useData } from '../context/DataContext';
import Layout from '../components/Layout/Layout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';

const EXPENSE_TYPES = ['Purchase', 'Tax', 'Salary', 'Bill', 'Rent', 'Maintenance', 'Other'];

const Expenses = () => {
  const { theme } = useTheme();
  const { expenses, addExpense, removeExpense } = useData();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ type: 'Purchase', amount: '', description: '', date: new Date().toISOString().split('T')[0] });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!form.amount || Number(form.amount) <= 0) errs.amount = 'Valid amount required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleAdd = () => {
    if (!validate()) return;
    addExpense({ ...form, amount: Number(form.amount) });
    setShowForm(false);
    setForm({ type: 'Purchase', amount: '', description: '', date: new Date().toISOString().split('T')[0] });
    setErrors({});
  };

  const formatCurrency = (val) => `${Number(val || 0).toFixed(2)} DT`;
  const totalExpenses = expenses.reduce((s, e) => s + (e.amount || 0), 0);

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

  const typeColors = {
    Purchase: theme.info,
    Tax: theme.warning,
    Salary: theme.success,
    Bill: theme.danger,
    Rent: theme.textMuted,
    Maintenance: theme.tan,
    Other: theme.textLight,
  };

  return (
    <Layout pageTitle="Expenses">
      <div style={{ display: 'flex', flexDirection: 'column', gap: theme.space5 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '14px', color: theme.textMuted }}>{expenses.length} expense{expenses.length !== 1 ? 's' : ''}</div>
            <div style={{ fontSize: '20px', fontWeight: 700, color: theme.textPrimary }}>Total: {formatCurrency(totalExpenses)}</div>
          </div>
          <Button variant="primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ Add Expense'}
          </Button>
        </div>

        {showForm && (
          <Card padding="space6" radius="radiusLg" shadow="shadowMd">
            <h3 style={{ margin: `0 0 ${theme.space4} 0`, fontSize: '18px', color: theme.textPrimary }}>Add Expense</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: theme.space4 }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: theme.textSecondary, textTransform: 'uppercase', marginBottom: theme.space2, display: 'block' }}>Type</label>
                <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} style={selectStyle}>
                  {EXPENSE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: theme.textSecondary, textTransform: 'uppercase', marginBottom: theme.space2, display: 'block' }}>Amount (DT) *</label>
                <input type="number" min="0" step="0.01" placeholder="0.00" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} style={{ ...inputStyle, borderColor: errors.amount ? theme.danger : theme.borderMedium }} />
                {errors.amount && <div style={{ fontSize: '12px', color: theme.danger, marginTop: theme.space1 }}>{errors.amount}</div>}
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: theme.textSecondary, textTransform: 'uppercase', marginBottom: theme.space2, display: 'block' }}>Date</label>
                <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: theme.textSecondary, textTransform: 'uppercase', marginBottom: theme.space2, display: 'block' }}>Description</label>
                <input type="text" placeholder="Optional" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={inputStyle} />
              </div>
            </div>
            <div style={{ marginTop: theme.space4 }}>
              <Button variant="primary" onClick={handleAdd}>Add Expense</Button>
            </div>
          </Card>
        )}

        {expenses.length === 0 ? (
          <Card padding="space8" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '16px', color: theme.textMuted }}>No expenses yet</div>
            <div style={{ fontSize: '14px', color: theme.textLight, marginTop: theme.space2 }}>Track purchases, taxes, salaries, and bills here.</div>
          </Card>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: theme.space3 }}>
            {expenses.map(expense => (
              <Card key={expense.id} padding="space4" radius="radiusLg" shadow="shadowSm">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: theme.space3 }}>
                    <span style={{
                      width: '10px',
                      height: '10px',
                      borderRadius: '50%',
                      background: typeColors[expense.type] || theme.textMuted,
                      flexShrink: 0,
                    }} />
                    <div>
                      <div style={{ fontSize: '15px', fontWeight: 600, color: theme.textPrimary }}>{expense.type}</div>
                      <div style={{ fontSize: '12px', color: theme.textMuted }}>{expense.description || 'No description'} · {new Date(expense.date).toLocaleDateString()}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: theme.space3 }}>
                    <span style={{ fontSize: '16px', fontWeight: 700, color: theme.danger }}>{formatCurrency(expense.amount)}</span>
                    <Button variant="ghost" size="sm" onClick={() => removeExpense(expense.id)}>🗑</Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Expenses;
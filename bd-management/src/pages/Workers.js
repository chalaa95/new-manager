import React, { useState } from 'react';
import { useTheme } from '../themes/ThemeProvider';
import { useData } from '../context/DataContext';
import Layout from '../components/Layout/Layout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { PAGES, DEFAULT_PERMISSIONS, FULL_PERMISSIONS } from '../utils/permissions';

const Workers = () => {
  const { theme } = useTheme();
  const { workers, addWorker, removeWorker } = useData();
  const [showAddForm, setShowAddForm] = useState(false);
  const [newWorker, setNewWorker] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Worker',
    permissions: { ...DEFAULT_PERMISSIONS },
  });

  const handleAddWorker = () => {
    if (!newWorker.name.trim() || !newWorker.email.trim()) return;
    addWorker(newWorker);
    setShowAddForm(false);
    setNewWorker({ name: '', email: '', password: '', role: 'Worker', permissions: { ...DEFAULT_PERMISSIONS } });
  };

  const togglePermission = (workerId, page, action) => {
    const worker = workers.find(w => w.id === workerId);
    if (!worker) return;
    const perms = worker.permissions?.[page] || [];
    const updated = perms.includes(action)
      ? perms.filter(p => p !== action)
      : [...perms, action];
    const updatedWorker = { ...worker, permissions: { ...worker.permissions, [page]: updated } };
    // Update in localStorage directly since we don't have an updateWorker function
    const allWorkers = JSON.parse(localStorage.getItem('bd_workers') || '[]');
    localStorage.setItem('bd_workers', JSON.stringify(allWorkers.map(w => w.id === workerId ? updatedWorker : w)));
    window.location.reload();
  };

  const pageList = Object.values(PAGES);

  return (
    <Layout pageTitle="Workers">
      <div style={{ display: 'flex', flexDirection: 'column', gap: theme.space5 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: '14px', color: theme.textMuted }}>{workers.length} worker{workers.length !== 1 ? 's' : ''}</div>
          <Button variant="primary" onClick={() => setShowAddForm(!showAddForm)}>
            {showAddForm ? 'Cancel' : '+ Add Worker'}
          </Button>
        </div>

        {showAddForm && (
          <Card padding="space6" radius="radiusLg" shadow="shadowMd">
            <h3 style={{ margin: `0 0 ${theme.space4} 0`, fontSize: '18px', color: theme.textPrimary }}>Add New Worker</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: theme.space4 }}>
              <Input label="Full Name" value={newWorker.name} onChange={e => setNewWorker({ ...newWorker, name: e.target.value })} />
              <Input label="Email" type="email" value={newWorker.email} onChange={e => setNewWorker({ ...newWorker, email: e.target.value })} />
              <Input label="Password" type="password" value={newWorker.password} onChange={e => setNewWorker({ ...newWorker, password: e.target.value })} />
              <Input label="Role" value={newWorker.role} onChange={e => setNewWorker({ ...newWorker, role: e.target.value })} />
            </div>
            <div style={{ marginTop: theme.space4 }}>
              <Button variant="primary" onClick={handleAddWorker}>Create Worker</Button>
            </div>
          </Card>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: theme.space4 }}>
          {workers.map((worker) => (
            <Card key={worker.id} padding="space5" radius="radiusLg">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: theme.space4 }}>
                <div>
                  <div style={{ fontSize: '16px', fontWeight: 600, color: theme.textPrimary }}>{worker.name}</div>
                  <div style={{ fontSize: '13px', color: theme.textMuted }}>{worker.email} · {worker.role}</div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => removeWorker(worker.id)}>🗑</Button>
              </div>

              <div style={{ fontSize: '13px', fontWeight: 600, color: theme.textSecondary, marginBottom: theme.space3 }}>Permissions</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: theme.space3 }}>
                {pageList.map((page) => (
                  <div key={page} style={{ background: theme.bgPage, padding: theme.space3, borderRadius: theme.radiusMd }}>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: theme.textPrimary, textTransform: 'capitalize', marginBottom: theme.space2 }}>{page}</div>
                    <div style={{ display: 'flex', gap: theme.space3 }}>
                      {['read', 'write', 'delete'].map((action) => (
                        <label key={action} style={{ display: 'flex', alignItems: 'center', gap: theme.space1, fontSize: '12px', color: theme.textMuted, cursor: 'pointer' }}>
                          <input type="checkbox" checked={worker.permissions?.[page]?.includes(action) || false} onChange={() => togglePermission(worker.id, page, action)} />
                          {action}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default Workers;
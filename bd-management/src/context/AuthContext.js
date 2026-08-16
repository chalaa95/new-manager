import React, { createContext, useState, useCallback, useContext } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};

// Hardcoded manager credentials
const MANAGER_EMAIL = 'chaouachalaa@gmail.com';
const MANAGER_PASSWORD = 'nevergiveup01';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const login = useCallback((email, password) => {
    if (email === MANAGER_EMAIL && password === MANAGER_PASSWORD) {
      const managerUser = {
        id: 'manager-1',
        name: 'Chalaa',
        role: 'Manager',
        email: MANAGER_EMAIL,
        permissions: {
          dashboard: ['read', 'write', 'delete'],
          sales: ['read', 'write', 'delete'],
          products: ['read', 'write', 'delete'],
          storage: ['read', 'write', 'delete'],
          preproduct: ['read', 'write', 'delete'],
          purchases: ['read', 'write', 'delete'],
          expenses: ['read', 'write', 'delete'],
          workers: ['read', 'write', 'delete'],
        },
      };
      setUser(managerUser);
      localStorage.setItem('bd_user', JSON.stringify(managerUser));
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('bd_user');
  }, []);

  const hasPermission = useCallback((page, action = 'read') => {
    if (!user) return false;
    if (user.role === 'Manager') return true;
    const perms = user.permissions?.[page] || [];
    return perms.includes(action);
  }, [user]);

  const restoreSession = useCallback(() => {
    const saved = localStorage.getItem('bd_user');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Only restore if it's the valid manager
        if (parsed && parsed.email === MANAGER_EMAIL && parsed.role === 'Manager') {
          setUser(parsed);
        } else {
          // Invalid/old session — clear it
          localStorage.removeItem('bd_user');
          setUser(null);
        }
      } catch (e) {
        localStorage.removeItem('bd_user');
        setUser(null);
      }
    }
  }, []);

  const value = {
    user,
    isAuthenticated: !!user,
    login,
    logout,
    hasPermission,
    restoreSession,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './themes/ThemeProvider';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import ProtectedRoute from './components/common/ProtectedRoute';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import SalesPOS from './pages/SalesPOS';
import Products from './pages/Products';
import Storage from './pages/Storage';
import PreProduct from './pages/PreProduct';
import Purchases from './pages/Purchases';
import Expenses from './pages/Expenses';
import Workers from './pages/Workers';

const AppRoutes = () => {
  const { isAuthenticated, restoreSession } = useAuth();

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/" /> : <Login />} />

      <Route path="/" element={
        <ProtectedRoute page="dashboard">
          <Dashboard />
        </ProtectedRoute>
      } />
      <Route path="/sales" element={
        <ProtectedRoute page="sales">
          <SalesPOS />
        </ProtectedRoute>
      } />
      <Route path="/products" element={
        <ProtectedRoute page="products">
          <Products />
        </ProtectedRoute>
      } />
      <Route path="/storage" element={
        <ProtectedRoute page="storage">
          <Storage />
        </ProtectedRoute>
      } />
      <Route path="/preproduct" element={
        <ProtectedRoute page="preproduct">
          <PreProduct />
        </ProtectedRoute>
      } />
      <Route path="/purchases" element={
        <ProtectedRoute page="purchases">
          <Purchases />
        </ProtectedRoute>
      } />
      <Route path="/expenses" element={
        <ProtectedRoute page="expenses">
          <Expenses />
        </ProtectedRoute>
      } />
      <Route path="/workers" element={
        <ProtectedRoute page="workers">
          <Workers />
        </ProtectedRoute>
      } />

      <Route path="*" element={<Navigate to={isAuthenticated ? "/" : "/login"} />} />
    </Routes>
  );
};

const App = () => (
  <ThemeProvider>
    <AuthProvider>
      <DataProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </DataProvider>
    </AuthProvider>
  </ThemeProvider>
);

export default App;
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAdminAuthStore } from '../stores/useAdminAuthStore';
import { AdminLayout } from '../components/layout/AdminLayout';
import { LoginPage } from '../pages/Login';
import { DashboardPage } from '../pages/Dashboard';
import { OrdersPage } from '../pages/Orders';
import { TemplatesPage } from '../pages/Templates';
import { GalleryPage } from '../pages/Gallery';
import { ProductsPage } from '../pages/Products';
import { CustomersPage } from '../pages/Customers';
import { SettingsPage } from '../pages/Settings';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAdminAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Login */}
      <Route path="/login" element={<LoginPage />} />

      {/* Protected Admin Routes */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="templates" element={<TemplatesPage />} />
        <Route path="gallery" element={<GalleryPage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="customers" element={<CustomersPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { ProtectedAdminRoute } from './components/admin/ProtectedAdminRoute';
import { PublicHomePage } from './pages/PublicHomePage';
import { PublicInvitationPage } from './pages/PublicInvitationPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminWeddingFormPage } from './pages/AdminWeddingFormPage';
import { AdminPreviewPage } from './pages/AdminPreviewPage';
import { AdminAccessPage } from './pages/AdminAccessPage';

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<PublicHomePage />} />
            <Route path="/w/:slug" element={<PublicInvitationPage />} />

            {/* Admin Auth */}
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />

            {/* Protected Admin Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedAdminRoute>
                  <AdminDashboardPage />
                </ProtectedAdminRoute>
              }
            />
            <Route
              path="/admin/weddings/new"
              element={
                <ProtectedAdminRoute>
                  <AdminWeddingFormPage />
                </ProtectedAdminRoute>
              }
            />
            <Route
              path="/admin/weddings/:id/edit"
              element={
                <ProtectedAdminRoute>
                  <AdminWeddingFormPage />
                </ProtectedAdminRoute>
              }
            />
            <Route
              path="/admin/weddings/:id/preview"
              element={
                <ProtectedAdminRoute>
                  <AdminPreviewPage />
                </ProtectedAdminRoute>
              }
            />
            <Route
              path="/admin/access"
              element={
                <ProtectedAdminRoute>
                  <AdminAccessPage />
                </ProtectedAdminRoute>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<PublicHomePage />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}

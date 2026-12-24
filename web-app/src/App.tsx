import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './store/AuthContext';
import { ToastProvider } from './store/ToastContext';
import { AssetProvider } from './store/AssetContext';
import { ProtectedRoute } from './routes/ProtectedRoute';

const RoleSelectPage = lazy(() =>
  import('./pages/auth/RoleSelectPage').then((m) => ({ default: m.RoleSelectPage }))
);
const UserLoginPage = lazy(() =>
  import('./pages/auth/UserLoginPage').then((m) => ({ default: m.UserLoginPage }))
);
const UserSignupPage = lazy(() =>
  import('./pages/auth/UserSignupPage').then((m) => ({ default: m.UserSignupPage }))
);
const AdminLoginPage = lazy(() =>
  import('./pages/auth/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('./pages/auth/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage }))
);

const UserDashboardPage = lazy(() =>
  import('./pages/user/UserDashboardPage').then((m) => ({ default: m.UserDashboardPage }))
);
const AssetsPage = lazy(() =>
  import('./pages/user/AssetsPage').then((m) => ({ default: m.AssetsPage }))
);
const AddAssetPage = lazy(() =>
  import('./pages/user/AddAssetPage').then((m) => ({ default: m.AddAssetPage }))
);
const AiAnalyticsPage = lazy(() =>
  import('./pages/user/AiAnalyticsPage').then((m) => ({ default: m.AiAnalyticsPage }))
);
const AnalysisResultsPage = lazy(() =>
  import('./pages/user/AnalysisResultsPage').then((m) => ({ default: m.AnalysisResultsPage }))
);
const AiAssignmentPage = lazy(() =>
  import('./pages/user/AiAssignmentPage').then((m) => ({ default: m.AiAssignmentPage }))
);
const PortfolioPage = lazy(() =>
  import('./pages/user/PortfolioPage').then((m) => ({ default: m.PortfolioPage }))
);
const LabReportPage = lazy(() =>
  import('./pages/user/LabReportPage').then((m) => ({ default: m.LabReportPage }))
);
const SettingsPage = lazy(() =>
  import('./pages/user/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);
const SubscriptionPage = lazy(() =>
  import('./pages/user/SubscriptionPage').then((m) => ({ default: m.SubscriptionPage }))
);

const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const UserManagementPage = lazy(() =>
  import('./pages/admin/UserManagementPage').then((m) => ({ default: m.UserManagementPage }))
);
const AddNewUserPage = lazy(() =>
  import('./pages/admin/AddNewUserPage').then((m) => ({ default: m.AddNewUserPage }))
);
const SystemReportsPage = lazy(() =>
  import('./pages/admin/SystemReportsPage').then((m) => ({ default: m.SystemReportsPage }))
);
const SystemSettingsPage = lazy(() =>
  import('./pages/admin/SystemSettingsPage').then((m) => ({ default: m.SystemSettingsPage }))
);

const PageLoader: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center bg-slate-50">
    <div className="h-8 w-8 rounded-full border-2 border-slate-300 border-t-slate-900 animate-spin" />
  </div>
);

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <AssetProvider>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<RoleSelectPage />} />
                <Route path="/login" element={<UserLoginPage />} />
                <Route path="/signup" element={<UserSignupPage />} />
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />

                {/* User Protected Routes */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute requiredRole="user">
                      <UserDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/assets"
                  element={
                    <ProtectedRoute requiredRole="user">
                      <AssetsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/assets/new"
                  element={
                    <ProtectedRoute requiredRole="user">
                      <AddAssetPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/ai-analytics"
                  element={
                    <ProtectedRoute requiredRole="user">
                      <AiAnalyticsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/ai-analytics/results"
                  element={
                    <ProtectedRoute requiredRole="user">
                      <AnalysisResultsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/ai-assign"
                  element={
                    <ProtectedRoute requiredRole="user">
                      <AiAssignmentPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/portfolio"
                  element={
                    <ProtectedRoute requiredRole="user">
                      <PortfolioPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/lab-report"
                  element={
                    <ProtectedRoute requiredRole="user">
                      <LabReportPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/settings"
                  element={
                    <ProtectedRoute requiredRole="user">
                      <SettingsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/subscription"
                  element={
                    <ProtectedRoute requiredRole="user">
                      <SubscriptionPage />
                    </ProtectedRoute>
                  }
                />

                {/* Admin Protected Routes */}
                <Route
                  path="/admin/dashboard"
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <AdminDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/users"
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <UserManagementPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/users/new"
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <AddNewUserPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/reports"
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <SystemReportsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/settings"
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <SystemSettingsPage />
                    </ProtectedRoute>
                  }
                />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </AssetProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;

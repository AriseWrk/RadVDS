import { Routes, Route, Navigate } from "react-router-dom";
import { LoginPage } from "./pages/LoginPage";
import { ForgotPasswordPage } from "./pages/ForgotPasswordPage";
import { ResetPasswordPage } from "./pages/ResetPasswordPage";
import { UsersPage } from "./pages/UsersPage";
import { RolesPage } from "./pages/RolesPage";
import { AnalyticsPage } from "./pages/AnalyticsPage";
import { LogsPage } from "./pages/LogsPage";
import { DatabasePage } from "./pages/DatabasePage";
import { NetworkPage } from "./pages/NetworkPage";
import { NotificationsPage } from "./pages/NotificationsPage";
import { SettingsPage } from "./pages/SettingsPage";
import { ProfilePage } from "./pages/ProfilePage";
import { SysadminDashboard } from "./pages/SysadminDashboard";
import { SecurityPage } from "./pages/SecurityPage";
import { ServicePage } from "./pages/ServicePage";
import { MarketingPage } from "./pages/MarketingPage";
import { PresidentPage } from "./pages/PresidentPage";
import { useAuthStore } from "./services/authStore";
import { getDashboardUrl } from "./utils/roles";

import { AdminDashboard } from "./pages/dashboards/AdminDashboard";
import { GenericDashboard } from "./pages/dashboards/GenericDashboard";
import { EngineersDashboard } from "./pages/dashboards/EngineersDashboard";
import { ServiceDashboard } from "./pages/dashboards/ServiceDashboard";
import { EDSDashboard } from "./pages/dashboards/EDSDashboard";
import { DispatcherDashboard } from "./pages/dashboards/DispatcherDashboard";
import { AccountingDashboard } from "./pages/dashboards/AccountingDashboard";
import { SafetyDashboard } from "./pages/dashboards/SafetyDashboard";
import { LegalDashboard } from "./pages/dashboards/LegalDashboard";
import { SecretaryDashboard } from "./pages/dashboards/SecretaryDashboard";
import { DesignerDashboard } from "./pages/dashboards/DesignerDashboard";
import { PTSDDashboard } from "./pages/dashboards/PTSDDashboard";
import { TransportDashboard } from "./pages/dashboards/TransportDashboard";
import { WarehouseDashboard } from "./pages/dashboards/WarehouseDashboard";
import { StorageDashboard } from "./pages/dashboards/StorageDashboard";
import { NetworkDashboard } from "./pages/dashboards/NetworkDashboard";
import { ItemsDashboard } from "./pages/dashboards/ItemsDashboard";
import { CableDashboard } from "./pages/dashboards/CableDashboard";
import { VideoDashboard } from "./pages/dashboards/VideoDashboard";
import { TrainingDashboard } from "./pages/dashboards/TrainingDashboard";
import { DeveloperPanelDashboard } from "./pages/dashboards/DeveloperPanelDashboard";

function App() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);

  const getRoleDashboard = () => {
    if (!user?.role) return "/dashboard/admin";
    return getDashboardUrl(user.role);
  };

  return (
    <Routes>
      <Route
        path="/login"
        element={
          isAuthenticated ? <Navigate to={getRoleDashboard()} /> : <LoginPage />
        }
      />
      <Route
        path="/forgot-password"
        element={
          isAuthenticated ? (
            <Navigate to={getRoleDashboard()} />
          ) : (
            <ForgotPasswordPage />
          )
        }
      />
      <Route
        path="/reset-password"
        element={
          isAuthenticated ? (
            <Navigate to={getRoleDashboard()} />
          ) : (
            <ResetPasswordPage />
          )
        }
      />

      <Route
        path="/dashboard/admin"
        element={
          isAuthenticated ? <AdminDashboard /> : <Navigate to="/login" />
        }
      />

      <Route
        path="/dashboard/admin/developer"
        element={
          isAuthenticated ? (
            <DeveloperPanelDashboard />
          ) : (
            <Navigate to="/login" />
          )
        }
      />

      <Route
        path="/dashboard/admin/users"
        element={isAuthenticated ? <UsersPage /> : <Navigate to="/login" />}
      />

      <Route
        path="/dashboard/admin/roles"
        element={isAuthenticated ? <RolesPage /> : <Navigate to="/login" />}
      />

      <Route
        path="/dashboard/admin/analytics"
        element={isAuthenticated ? <AnalyticsPage /> : <Navigate to="/login" />}
      />

      <Route
        path="/dashboard/admin/logs"
        element={isAuthenticated ? <LogsPage /> : <Navigate to="/login" />}
      />

      <Route
        path="/dashboard/admin/database"
        element={isAuthenticated ? <DatabasePage /> : <Navigate to="/login" />}
      />

      <Route
        path="/dashboard/admin/network"
        element={isAuthenticated ? <NetworkPage /> : <Navigate to="/login" />}
      />

      <Route
        path="/dashboard/admin/notifications"
        element={
          isAuthenticated ? <NotificationsPage /> : <Navigate to="/login" />
        }
      />

      <Route
        path="/dashboard/admin/settings"
        element={isAuthenticated ? <SettingsPage /> : <Navigate to="/login" />}
      />

      <Route
        path="/profile"
        element={isAuthenticated ? <ProfilePage /> : <Navigate to="/login" />}
      />

      <Route
        path="/dashboard/sysadmin"
        element={
          isAuthenticated ? <SysadminDashboard /> : <Navigate to="/login" />
        }
      />

      <Route
        path="/dashboard/security"
        element={
          isAuthenticated &&
          (user?.role === "Главный разработчик" ||
            user?.role === "Developer") ? (
            <SecurityPage />
          ) : (
            <Navigate to={getRoleDashboard()} />
          )
        }
      />

      <Route
        path="/dashboard/service-chief"
        element={isAuthenticated ? <ServicePage /> : <Navigate to="/login" />}
      />

      <Route
        path="/dashboard/marketing"
        element={isAuthenticated ? <MarketingPage /> : <Navigate to="/login" />}
      />

      <Route
        path="/dashboard/president"
        element={isAuthenticated ? <PresidentPage /> : <Navigate to="/login" />}
      />

      <Route
        path="/dashboard/warehouse"
        element={
          isAuthenticated ? <WarehouseDashboard /> : <Navigate to="/login" />
        }
      />
      <Route
        path="/dashboard/warehouse/items"
        element={
          isAuthenticated ? <ItemsDashboard /> : <Navigate to="/login" />
        }
      />
      <Route
        path="/dashboard/warehouse/items/cable"
        element={
          isAuthenticated ? <CableDashboard /> : <Navigate to="/login" />
        }
      />
      <Route
        path="/dashboard/warehouse/items/video"
        element={
          isAuthenticated ? <VideoDashboard /> : <Navigate to="/login" />
        }
      />
      <Route
        path="/dashboard/network"
        element={
          isAuthenticated ? <NetworkDashboard /> : <Navigate to="/login" />
        }
      />
      <Route
        path="/dashboard/storage"
        element={
          isAuthenticated ? <StorageDashboard /> : <Navigate to="/login" />
        }
      />
      <Route
        path="/dashboard/transport"
        element={
          isAuthenticated ? <TransportDashboard /> : <Navigate to="/login" />
        }
      />
      <Route
        path="/dashboard/cto"
        element={
          isAuthenticated ? (
            <GenericDashboard role="Технический директор" />
          ) : (
            <Navigate to="/login" />
          )
        }
      />
      <Route
        path="/dashboard/pts"
        element={isAuthenticated ? <PTSDDashboard /> : <Navigate to="/login" />}
      />
      <Route
        path="/dashboard/designer"
        element={
          isAuthenticated ? <DesignerDashboard /> : <Navigate to="/login" />
        }
      />
      <Route
        path="/dashboard/secretary"
        element={
          isAuthenticated ? <SecretaryDashboard /> : <Navigate to="/login" />
        }
      />
      <Route
        path="/dashboard/accounting"
        element={
          isAuthenticated ? <AccountingDashboard /> : <Navigate to="/login" />
        }
      />
      <Route
        path="/dashboard/safety"
        element={
          isAuthenticated ? <SafetyDashboard /> : <Navigate to="/login" />
        }
      />
      <Route
        path="/dashboard/legal"
        element={
          isAuthenticated ? <LegalDashboard /> : <Navigate to="/login" />
        }
      />
      <Route
        path="/dashboard/hr"
        element={
          isAuthenticated ? (
            <GenericDashboard role="Отдел кадров" />
          ) : (
            <Navigate to="/login" />
          )
        }
      />
      <Route
        path="/dashboard/security-chief"
        element={
          isAuthenticated ? (
            <GenericDashboard role="Отдел руководителей физ.охраной" />
          ) : (
            <Navigate to="/login" />
          )
        }
      />
      <Route
        path="/dashboard/dispatcher"
        element={
          isAuthenticated ? <DispatcherDashboard /> : <Navigate to="/login" />
        }
      />
      <Route
        path="/dashboard/eds"
        element={isAuthenticated ? <EDSDashboard /> : <Navigate to="/login" />}
      />
      <Route
        path="/dashboard/eds-chief"
        element={isAuthenticated ? <EDSDashboard /> : <Navigate to="/login" />}
      />
      <Route
        path="/dashboard/service"
        element={
          isAuthenticated ? <ServiceDashboard /> : <Navigate to="/login" />
        }
      />

      <Route
        path="/dashboard/admin/training"
        element={
          isAuthenticated ? <TrainingDashboard /> : <Navigate to="/login" />
        }
      />

      <Route
        path="/dashboard/engineers"
        element={
          isAuthenticated ? <EngineersDashboard /> : <Navigate to="/login" />
        }
      />

      <Route
        path="/dashboard"
        element={
          isAuthenticated ? (
            <Navigate to={getRoleDashboard()} />
          ) : (
            <Navigate to="/login" />
          )
        }
      />
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;

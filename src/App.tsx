import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { isFirebaseConfigured } from '@infrastructure/firebase/firebase.config';
import { ConfigMissingScreen } from '@presentation/components/ConfigMissingScreen';
import { useAuth } from '@presentation/hooks/useAuth';
import { MainLayout } from '@presentation/layouts/MainLayout';
import { ActionListsPage } from '@presentation/pages/ActionListsPage';
import { DashboardPage } from '@presentation/pages/DashboardPage';
import { FinancePage } from '@presentation/pages/FinancePage';
import { HerdPage } from '@presentation/pages/HerdPage';
import { LoginPage } from '@presentation/pages/LoginPage';
import { QuickLogPage } from '@presentation/pages/QuickLogPage';

export default function App() {
  const { user, farms, loading, farmsLoaded, createNewFarm } = useAuth();

  if (!isFirebaseConfigured) {
    return <ConfigMissingScreen />;
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-emerald-950 text-sm font-semibold text-emerald-300">
        Verificando sesión de producción...
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          element={
            <MainLayout
              user={user}
              farms={farms}
              farmsLoaded={farmsLoaded}
              onCreateFarm={createNewFarm}
            />
          }
        >
          <Route path="/" element={<DashboardPage />} />
          <Route path="/acciones" element={<ActionListsPage />} />
          <Route path="/hato" element={<HerdPage />} />
          <Route path="/registro" element={<QuickLogPage />} />
          <Route path="/finanzas" element={<FinancePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

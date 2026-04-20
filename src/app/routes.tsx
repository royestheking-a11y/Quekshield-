import { createBrowserRouter, Navigate } from 'react-router';
import { Layout } from './components/Layout';
import { AuthGuard } from './components/AuthGuard';
import { SplashScreen } from './pages/SplashScreen';
import { LoginPage } from './pages/LoginPage';
import { Dashboard } from './pages/Dashboard';
import { AlertsPage } from './pages/AlertsPage';
import { MapPage } from './pages/MapPage';
import { FamilyPage } from './pages/FamilyPage';
import { SOSPage } from './pages/SOSPage';
import { SafetyGuidePage } from './pages/SafetyGuidePage';
import { SettingsPage } from './pages/SettingsPage';
import { PremiumPage } from './pages/PremiumPage';
import { EmergencyModePage } from './pages/EmergencyModePage';
import { ReportsPage } from './pages/ReportsPage';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: SplashScreen,
  },
  {
    path: '/login',
    Component: LoginPage,
  },
  {
    path: '/emergency',
    Component: EmergencyModePage,
  },
  {
    path: '/premium',
    Component: PremiumPage,
  },
  // Layout wrapper for main app pages - PROTECTED
  {
    Component: AuthGuard,
    children: [
      {
        Component: Layout,
        children: [
          { path: '/dashboard', Component: Dashboard },
          { path: '/alerts', Component: AlertsPage },
          { path: '/map', Component: MapPage },
          { path: '/family', Component: FamilyPage },
          { path: '/sos', Component: SOSPage },
          { path: '/safety-guide', Component: SafetyGuidePage },
          { path: '/settings', Component: SettingsPage },
          { path: '/reports', Component: ReportsPage },
        ],
      },
    ],
  },
  {
    path: '*',
    Component: () => <Navigate to="/" replace />,
  },
]);

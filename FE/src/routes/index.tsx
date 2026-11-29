import { createBrowserRouter, Navigate } from 'react-router-dom';
import MainLayout from '@/layouts/MainLayout';
import LoginPage from '@/pages/Login';
import AppointmentsPage from '@/pages/Appointments';
import PatientsPage from '@/pages/Patients';
import ProceduresPage from '@/pages/Procedures';
import InventoryPage from '@/pages/Inventory';
import DispensaryPage from '@/pages/Dispensary';
import BillingPage from '@/pages/Billing';
import ReportsPage from '@/pages/Reports';
import StaffPage from '@/pages/Staff';
import SettingsPage from '@/pages/Settings';
import NotFoundPage from '@/pages/NotFound';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="/patients" replace />,
      },
      {
        path: 'appointments',
        element: <AppointmentsPage />,
      },
      {
        path: 'patients',
        element: <PatientsPage />,
      },
      {
        path: 'procedures',
        element: <ProceduresPage />,
      },
      {
        path: 'inventory',
        element: <InventoryPage />,
      },
      {
        path: 'dispensary',
        element: <DispensaryPage />,
      },
      {
        path: 'billing',
        element: <BillingPage />,
      },
      {
        path: 'reports',
        element: <ReportsPage />,
      },
      {
        path: 'staff',
        element: <StaffPage />,
      },
      {
        path: 'settings',
        element: <SettingsPage />,
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
]);

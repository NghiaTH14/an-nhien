import { createBrowserRouter, Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import MainLayout from '@/layouts/MainLayout';
import LoginPage from '@/pages/Login';
import AppointmentsPage from '@/pages/Appointments';
import PatientsPage from '@/pages/Patients';
import ProceduresPage from '@/pages/Procedures';
import InventoryPage from '@/pages/Inventory';
import PresetFormulasPage from '@/pages/PresetFormulas';
import DispensaryPage from '@/pages/Dispensary';
import BillingPage from '@/pages/Billing';
import ReportsPage from '@/pages/Reports';
import StaffPage from '@/pages/Staff';
import SettingsPage from '@/pages/Settings';
import NotFoundPage from '@/pages/NotFound';
import DoctorQueuePage from '@/pages/DoctorQueue';
import { useClinic } from '@/context/ClinicContext';

const AdminOnly = ({ children }: { children: ReactNode }) => {
  const { currentUser } = useClinic();
  return currentUser?.role === 'admin' ? <>{children}</> : <Navigate to="/patients" replace />;
};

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
        path: 'doctor-queue',
        element: <DoctorQueuePage />,
      },
      {
        path: 'procedures',
        element: <AdminOnly><ProceduresPage /></AdminOnly>,
      },
      {
        path: 'inventory',
        element: <AdminOnly><InventoryPage /></AdminOnly>,
      },
      {
        path: 'preset-formulas',
        element: <AdminOnly><PresetFormulasPage /></AdminOnly>,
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
        element: <AdminOnly><ReportsPage /></AdminOnly>,
      },
      {
        path: 'staff',
        element: <AdminOnly><StaffPage /></AdminOnly>,
      },
      {
        path: 'settings',
        element: <AdminOnly><SettingsPage /></AdminOnly>,
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
]);

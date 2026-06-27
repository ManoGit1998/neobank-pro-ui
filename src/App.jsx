import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './guards/ProtectedRoute';
import RoleGuard from './guards/RoleGuard';
import AppShell from './components/AppShell';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AccountDetail from './pages/AccountDetail';
import Transfer from './pages/Transfer';
import TransactionHistory from './pages/TransactionHistory';
import Loans from './pages/Loans';
import PendingLoans from './pages/admin/PendingLoans';
import AllAccounts from './pages/admin/AllAccounts';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            {/* ── Public routes ─────────────────────────────────────────── */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* ── Protected routes — all wrapped in AppShell sidebar layout ─ */}
            <Route element={<ProtectedRoute />}>
              <Route element={<AppShell />}>
                {/* Customer routes — all roles can access */}
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/accounts/:id" element={<AccountDetail />} />
                <Route path="/transfer" element={<Transfer />} />
                <Route path="/transactions" element={<TransactionHistory />} />
                <Route path="/loans" element={<Loans />} />

                {/* Manager / Admin only routes */}
                <Route element={<RoleGuard allowedRoles={['MANAGER', 'ADMIN']} />}>
                  <Route path="/admin/loans" element={<PendingLoans />} />
                  <Route path="/admin/accounts" element={<AllAccounts />} />
                </Route>
              </Route>
            </Route>

            {/* ── Default redirect ──────────────────────────────────────── */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

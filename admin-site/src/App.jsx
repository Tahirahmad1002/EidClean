// 📁 src/App.jsx
import { useTranslation } from 'react-i18next';
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import { Languages } from "lucide-react";

import RoleSelection from "./pages/RoleSelection";
import AdminSplash from "./pages/AdminSplash";
import AdminLogin from "./pages/AdminLogin";
import NGOSplash from "./pages/NGOSplash";
import NGOLogin from "./pages/NGOLogin";
import NGODashboard from "./pages/NGODashboard";
import NGODonations from "./pages/NGODonations";
import NGOAcceptedPickups from "./pages/NGOAcceptedPickups";
import NGOHistory from "./pages/NGOHistory";
import NGOProfile from "./pages/NGOProfile";
import ManageNGOs from "./pages/ManageNGOs";

import Dashboard from "./pages/Dashboard";
import Reports from "./pages/Reports";
import Drivers from "./pages/Drivers";
import Areas from "./pages/Areas";
import Predictions from "./pages/Predictions";
import Settings from "./pages/Settings";
import Analytics from "./pages/Analytics";
import Profile from "./pages/Profile";
import { Component } from "react";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="p-10 text-red-600 bg-red-50 min-h-screen">
          <h1 className="text-2xl font-bold">Dashboard Crashed!</h1>
          <p className="mt-4 font-mono">{this.state.error.toString()}</p>
        </div>
      );
    }
    return this.props.children;
  }
}

function GlobalLanguageToggle() {
  const { i18n } = useTranslation();
  const toggleLanguage = () => { i18n.changeLanguage(i18n.language === 'en' ? 'ur' : 'en'); };
  return (
    <button onClick={toggleLanguage} className="fixed top-4 right-4 z-50 flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-lg ring-1 ring-slate-200 transition-all hover:bg-slate-50 rtl:left-4 rtl:right-auto" title="Change Language">
      <Languages className="h-4 w-4 text-emerald-600" />
      <span className="text-sm font-semibold text-slate-700">{i18n.language === 'en' ? 'اردو' : 'English'}</span>
    </button>
  );
}

export default function App() {
  const { i18n } = useTranslation();

  return (
    <div dir={i18n.language === 'ur' ? 'rtl' : 'ltr'}>
      <AuthProvider>
        <GlobalLanguageToggle />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<RoleSelection />} />
            <Route path="/admin-splash" element={<AdminSplash />} />
            <Route path="/admin-login" element={<AdminLogin />} />

            {/* NGO Routes - REMOVED PROTECTED ROUTE TO FIX LOOP */}
            <Route path="/ngo-splash" element={<NGOSplash />} />
            <Route path="/ngo-login" element={<NGOLogin />} />
            <Route path="/ngo-dashboard" element={<NGODashboard />} />
            <Route path="/ngo-donations" element={<NGODonations />} />
            <Route path="/ngo-pickups" element={<NGOAcceptedPickups />} />
            <Route path="/ngo-history" element={<NGOHistory />} />
            <Route path="/ngo-profile" element={<NGOProfile />} />

            {/* Admin Routes - STILL PROTECTED */}
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
            <Route path="/drivers" element={<ProtectedRoute><Drivers /></ProtectedRoute>} />
            <Route path="/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
            <Route path="/areas" element={<ProtectedRoute><Areas /></ProtectedRoute>} />
            <Route path="/predictions" element={<ProtectedRoute><Predictions /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/manage-ngos" element={<ProtectedRoute><ManageNGOs /></ProtectedRoute>} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </div>
  );
}
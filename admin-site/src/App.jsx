// 📁 src/App.jsx
import { useTranslation } from 'react-i18next';
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import { Languages } from "lucide-react"; // Import the icon

// Admin Screens
import RoleSelection from "./pages/RoleSelection";
import AdminSplash from "./pages/AdminSplash";
import AdminLogin from "./pages/AdminLogin";

// NGO Screens
import NGOSplash from "./pages/NGOSplash";
import NGOLogin from "./pages/NGOLogin";
import NGODashboard from "./pages/NGODashboard";
import NGODonations from "./pages/NGODonations";
import NGOAcceptedPickups from "./pages/NGOAcceptedPickups";
import NGOHistory from "./pages/NGOHistory";
import NGOProfile from "./pages/NGOProfile";

// Admin Pages
import Dashboard from "./pages/Dashboard";
import Reports from "./pages/Reports";
import Drivers from "./pages/Drivers";
import Areas from "./pages/Areas";
import Predictions from "./pages/Predictions";
import Settings from "./pages/Settings";
import Analytics from "./pages/Analytics";
import Profile from "./pages/Profile";

// A reusable component for the language toggle
function GlobalLanguageToggle() {
  const { i18n } = useTranslation();
  
  const toggleLanguage = () => {
    i18n.changeLanguage(i18n.language === 'en' ? 'ur' : 'en');
  };

  return (
    <button
      onClick={toggleLanguage}
      className="fixed top-4 right-4 z-50 flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-lg ring-1 ring-slate-200 transition-all hover:bg-slate-50 rtl:left-4 rtl:right-auto"
      title="Change Language"
    >
      <Languages className="h-4 w-4 text-emerald-600" />
      <span className="text-sm font-semibold text-slate-700">
        {i18n.language === 'en' ? 'اردو' : 'English'}
      </span>
    </button>
  );
}

export default function App() {
  const { i18n } = useTranslation();

  return (
    <div dir={i18n.language === 'ur' ? 'rtl' : 'ltr'}>
      <AuthProvider>
        {/* The Global Toggle - sits in the top right corner of all pages */}
        <GlobalLanguageToggle />
        
        <BrowserRouter>
          <Routes>
            {/* Role Selection */}
            <Route path="/" element={<RoleSelection />} />

            {/* Admin Flow */}
            <Route path="/admin-splash" element={<AdminSplash />} />
            <Route path="/admin-login" element={<AdminLogin />} />

            {/* NGO Flow */}
            <Route path="/ngo-splash" element={<NGOSplash />} />
            <Route path="/ngo-login" element={<NGOLogin />} />
            <Route path="/ngo-dashboard" element={<NGODashboard />} />
            <Route path="/ngo-donations" element={<NGODonations />} />
            <Route path="/ngo-pickups" element={<NGOAcceptedPickups />} />
            <Route path="/ngo-history" element={<NGOHistory />} />
            <Route path="/ngo-profile" element={<NGOProfile />} />

            {/* Admin Protected Routes */}
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
            <Route path="/drivers" element={<ProtectedRoute><Drivers /></ProtectedRoute>} />
            <Route path="/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
            <Route path="/areas" element={<ProtectedRoute><Areas /></ProtectedRoute>} />
            <Route path="/predictions" element={<ProtectedRoute><Predictions /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </div>
  );
}
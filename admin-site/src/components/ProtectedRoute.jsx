// src/components/ProtectedRoute.jsx

import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user, userRole, loading } = useAuth();
  const location = useLocation();

  // Wait for BOTH loading to be false AND role to be set
  if (loading || !userRole) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  const isNgoRoute = location.pathname.startsWith("/ngo-");
  const isAdminRoute = ["/dashboard", "/reports", "/drivers", "/analytics", "/predictions", "/manage-ngos"].some(path => location.pathname.startsWith(path));

  if (isNgoRoute && userRole !== "ngo") return <Navigate to="/" replace />;
  if (isAdminRoute && userRole !== "admin") return <Navigate to="/" replace />;

  return children;
}
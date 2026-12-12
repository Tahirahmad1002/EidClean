// src/components/Sidebar.jsx
import { useTranslation } from 'react-i18next';
import { NavLink } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Building2 } from "lucide-react";
import {
  ClipboardList,
  HeartHandshake,
  Leaf,
  LayoutDashboard,
  LogOut,
  MapPin,
  Moon,
  Plus,
  Settings,
  TrendingUp,
  Truck,
  User,
  Languages, // Added this icon for the language toggle
} from "lucide-react";
import { cn } from "../lib/utils";
import { Button } from "./ui";

export default function Sidebar() {
  const navigate = useNavigate();
  const { user, userRole } = useAuth();
  const { t, i18n } = useTranslation();

  const adminLinks = [
    { to: "/dashboard", icon: LayoutDashboard, label: t("sidebar.dashboard") },
    { to: "/reports", icon: ClipboardList, label: t("sidebar.pickup_requests") },
    { to: "/drivers", icon: Truck, label: t("sidebar.drivers") },
    { to: "/manage-ngos", icon: Building2, label: "Manage NGOs" },
    { to: "/analytics", icon: TrendingUp, label: t("sidebar.analytics") },
    { to: "/settings", icon: Settings, label: t("sidebar.settings") },
    { to: "/profile", icon: User, label: t("sidebar.profile") },
  ];

  const ngoLinks = [
    { to: "/dashboard", icon: LayoutDashboard, label: t("sidebar.ngo_dashboard") },
    { to: "/donations", icon: HeartHandshake, label: t("sidebar.ngo_donations") },
    { to: "/areas", icon: MapPin, label: t("ngo.hotspot_areas") },
    { to: "/settings", icon: Settings, label: t("sidebar.settings") },
    { to: "/profile", icon: User, label: t("sidebar.profile") },
    
  ];

  const links = userRole === "ngo" ? ngoLinks : adminLinks;

  async function handleLogout() {
    await signOut(auth);
    navigate("/");
  }

  const toggleLanguage = () => {
    i18n.changeLanguage(i18n.language === 'en' ? 'ur' : 'en');
  };

  return (
    <aside className="fixed left-0 top-0 z-10 h-screen h-dvh w-64 overflow-hidden bg-[linear-gradient(180deg,#064e3b_0%,#022c22_42%,#04201d_100%)] shadow-[inset_-1px_0_0_rgba(255,255,255,0.06),8px_0_32px_-12px_rgba(2,44,34,0.5)]">
      {/* Layered ambient light */}
      <div
        className="pointer-events-none absolute -left-24 -top-28 h-72 w-72 rounded-full bg-emerald-400/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-32 -right-24 h-64 w-64 rounded-full bg-amber-400/10 blur-3xl"
        aria-hidden="true"
      />

      {/* Islamic geometric lattice, fades out toward the bottom */}
      <svg
        className="pointer-events-none absolute inset-x-0 top-0 h-64 w-full text-emerald-100/[0.07] [mask-image:linear-gradient(to_bottom,black,transparent)]"
        aria-hidden="true"
      >
        <defs>
          <pattern id="eidclean-sidebar-lattice" width="48" height="48" patternUnits="userSpaceOnUse">
            <rect x="14" y="14" width="20" height="20" fill="none" stroke="currentColor" />
            <rect x="14" y="14" width="20" height="20" fill="none" stroke="currentColor" transform="rotate(45 24 24)" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#eidclean-sidebar-lattice)" />
      </svg>

      <div className="relative flex h-full flex-col">
        {/* Brand */}
        <div className="flex h-14 shrink-0 items-center gap-3 px-4">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-300 via-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/30 ring-1 ring-white/30">
            <Leaf className="h-[18px] w-[18px] text-white drop-shadow" aria-hidden="true" />
            <span
              className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-amber-300 ring-2 ring-emerald-950"
              aria-hidden="true"
            />
          </div>
          <div className="leading-tight">
            <h1 className="text-[15px] font-semibold tracking-tight text-white">EidClean</h1>
            <p className="text-xs text-emerald-200/60">
              {userRole === "ngo" ? t("sidebar.ngo_portal") : t("sidebar.municipal_portal")}
            </p>
          </div>
        </div>

        {/* Nav Links (scrolls as a safety net on very short screens) */}
        <nav
          aria-label={t("sidebar.main_navigation")}
          className="min-h-0 flex-1 overflow-y-auto px-3 pb-2 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {/* Quick action */}
          <NavLink
            to={userRole === "ngo" ? "/areas" : "/reports"}
            className="group mb-3 flex items-center justify-between rounded-xl bg-gradient-to-br from-amber-300 to-amber-400 px-3 py-2 text-[13px] font-semibold text-emerald-950 shadow-lg shadow-amber-500/20 ring-1 ring-amber-200/60 transition-all duration-150 hover:-translate-y-px hover:shadow-amber-400/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
          >
            {userRole === "ngo" ? t("sidebar.view_hotspots") : t("sidebar.assign_pickups")}
            <span className="flex h-5 w-5 items-center justify-center rounded-md bg-emerald-950/10 transition-transform duration-150 group-hover:rotate-90">
              <Plus className="h-3 w-3" aria-hidden="true" />
            </span>
          </NavLink>

          <p className="mb-1.5 px-3 text-xs font-medium text-emerald-200/45">{t("sidebar.workspace")}</p>
          <div className="space-y-0.5">
            {links.map((link, index) => (
              <div key={link.to + link.label}>
                {index === links.length - 2 && (
                  <div className="my-3 flex items-center gap-3 px-3">
                    <span className="text-xs font-medium text-emerald-200/45">{t("sidebar.account")}</span>
                    <span className="h-px flex-1 bg-gradient-to-r from-white/15 to-transparent" aria-hidden="true" />
                  </div>
                )}
                <NavLink
                  to={link.to}
                  end={link.to === "/dashboard"}
                  className={({ isActive }) =>
                    cn(
                      "group relative flex items-center gap-3 rounded-xl py-1 pl-1 pr-3 text-[13px] font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/50",
                      isActive
                        ? "bg-gradient-to-r from-emerald-400/20 via-emerald-400/10 to-transparent text-white ring-1 ring-inset ring-emerald-300/20"
                        : "text-emerald-50/70 hover:bg-white/[0.06] hover:text-white"
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span
                          className="absolute -left-3 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-emerald-300 shadow-[0_0_14px_rgba(110,231,183,0.9)]"
                          aria-hidden="true"
                        />
                      )}
                      <span
                        className={cn(
                          "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-all duration-150",
                          isActive
                            ? "bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-md shadow-emerald-500/30 ring-1 ring-white/20"
                            : "bg-white/[0.06] text-emerald-200/70 ring-1 ring-white/10 group-hover:bg-white/10 group-hover:text-emerald-100"
                        )}
                      >
                        <link.icon className="h-[15px] w-[15px]" aria-hidden="true" />
                      </span>
                      <span className="flex-1 truncate">{link.label}</span>
                      {isActive && (
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.9)]" aria-hidden="true" />
                      )}
                    </>
                  )}
                </NavLink>
              </div>
            ))}
          </div>
        </nav>

        {/* Language Toggle Button */}
        <div className="px-3 mb-2 shrink-0">
          <button
            onClick={toggleLanguage}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/[0.06] py-2 ring-1 ring-white/10 transition-colors duration-150 hover:bg-white/10 text-emerald-100"
          >
            <Languages className="h-4 w-4" />
            <span className="text-[13px] font-medium">
              {t(i18n.language === "en" ? "sidebar.switch_to_urdu" : "sidebar.switch_to_english")}
            </span>
          </button>
        </div>

        {/* Season card (hidden on short screens to keep the nav fully visible) */}
        <div className="relative mx-3 mb-2 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-amber-300/20 via-amber-400/10 to-transparent p-2.5 ring-1 ring-amber-200/20 [@media(max-height:700px)]:hidden">
          <Moon
            className="pointer-events-none absolute -right-2 -top-2 h-14 w-14 text-amber-200/10"
            aria-hidden="true"
          />
          <div className="relative flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-300/15 ring-1 ring-amber-200/25">
              <Moon className="h-3.5 w-3.5 text-amber-200" aria-hidden="true" />
            </span>
            <div className="leading-tight">
              <p className="text-[13px] font-semibold text-amber-50">{t("sidebar.eid_ul_adha")}</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-emerald-100/60">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-300" aria-hidden="true" />
                {t("sidebar.operations_season")}
              </p>
            </div>
          </div>
        </div>

        {/* User Info + Logout */}
        <div className="shrink-0 px-3 pb-3">
          <div className="flex items-center gap-2.5 rounded-xl bg-white/[0.06] p-2 ring-1 ring-white/10 transition-colors duration-150 hover:bg-white/10">
            <div className="relative shrink-0">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-300 to-teal-500 text-sm font-semibold text-emerald-950 ring-2 ring-white/20">
                {user?.email?.charAt(0).toUpperCase() || "H"}
              </div>
              <span
                className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-emerald-950"
                aria-hidden="true"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-white">
                {user?.displayName || t("dashboard.admin")}
              </p>
              <span className="mt-0.5 inline-flex rounded-full bg-amber-300/15 px-2 py-px text-[11px] font-medium capitalize text-amber-200 ring-1 ring-amber-200/20">
                {userRole ? t(`sidebar.roles.${userRole}`, { defaultValue: userRole }) : t("sidebar.administrator")}
              </span>
            </div>
            <Button
              variant="ghost"
              onClick={handleLogout}
              aria-label={t("common.logout")}
              title={t("common.logout")}
              className="group h-8 w-8 shrink-0 rounded-lg p-0 text-emerald-100/60 hover:bg-red-500/15 hover:text-red-300"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
    </aside>
  );
}
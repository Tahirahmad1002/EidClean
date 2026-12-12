// src/pages/NGOAcceptedPickups.jsx

import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import NGOSidebar from "../components/NGOSidebar";
import { useAuth } from "../context/AuthContext";
import { collection, query, where, getDocs, doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import {
  CalendarDays, CircleCheck, Clock, Info, MapPin, PackageCheck, Phone, Truck,
} from "lucide-react";
import {
  Avatar, Badge, Button, Card, CardHeader, StatCard, Table, TableBody, 
  TableCell, TableHead, TableHeader, TableRow,
} from "../components/ui";
import { cn } from "../lib/utils";

function Lattice({ id, className }) {
  return (
    <svg className={cn("pointer-events-none absolute", className)} aria-hidden="true">
      <defs>
        <pattern id={id} width="56" height="56" patternUnits="userSpaceOnUse">
          <rect x="16" y="16" width="24" height="24" fill="none" stroke="currentColor" />
          <rect x="16" y="16" width="24" height="24" fill="none" stroke="currentColor" transform="rotate(45 28 28)" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

const statTones = {
  blue: "border-blue-200/70 from-blue-50 via-white to-white before:bg-blue-300/40 after:via-blue-400/70",
  yellow: "border-amber-200/70 from-amber-50 via-white to-white before:bg-amber-300/40 after:via-amber-400/70",
  green: "border-emerald-200/70 from-emerald-50 via-white to-white before:bg-emerald-300/40 after:via-emerald-400/70",
};

const shell = "min-h-screen min-w-0 flex-1 bg-slate-50 bg-[radial-gradient(70rem_26rem_at_50%_-10rem,rgba(16,185,129,0.14),transparent)] lg:ml-64";
const mainPad = "px-4 pb-5 pt-[4.75rem] sm:px-6 sm:pb-6 sm:pt-20 lg:pt-6 2xl:px-10 2xl:py-8";
const sectionGap = "mb-5 sm:mb-6 2xl:mb-8";
const cardHeaderPad = "px-4 py-3.5 sm:px-5 2xl:px-6 2xl:py-5";
const cellPad = "px-4 py-3 sm:px-5 2xl:px-6 2xl:py-4";
const headCell = "px-4 py-2.5 text-xs normal-case tracking-normal sm:px-5 2xl:px-6 2xl:py-3";

const statusVariant = { Assigned: "blue", Collected: "green" };

export default function NGOAcceptedPickups() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  
  const [pickups, setPickups] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch assigned pickups for this NGO
  useEffect(() => {
    async function fetchAssigned() {
      if (!user) return;
      try {
        // Query where ngoId matches AND status is "assigned"
        const q = query(
          collection(db, "pickupRequests"),
          where("ngoId", "==", user.uid),
          where("status", "==", "assigned")
        );
        const querySnapshot = await getDocs(q);
        const fetched = [];
        
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          fetched.push({
            id: doc.id,
            citizen: data.userName || "Unknown",
            phone: data.phone || "No phone",
            area: data.location || "Unknown Area",
            meat: data.wasteType || "Mixed",
            kg: data.weight || 20, 
            time: data.timeSlot || "Flexible",
            status: "Assigned", // Hardcoded because we filtered by status="assigned"
          });
        });
        setPickups(fetched);
      } catch (err) {
        console.error("Error fetching accepted pickups:", err);
      }
      setLoading(false);
    }
    fetchAssigned();
  }, [user]);

  // Mark as Collected
  async function markAsCollected(id) {
    try {
      await updateDoc(doc(db, "pickupRequests", id), { status: "completed" });
      // Remove from this list (it will now show in History)
      setPickups((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error("Error completing pickup:", err);
    }
  }

  const total = pickups.length;
  const awaiting = pickups.filter((p) => p.status === "Assigned").length; // All are assigned
  const collected = 0; // None are collected in this view

  const stats = [
    { label: t("ngo.total_accepted"), value: total, icon: PackageCheck, variant: "blue", description: t("ngo.confirmed_donations") },
    { label: t("ngo.awaiting_pickup"), value: awaiting, icon: Clock, variant: "yellow", description: t("ngo.scheduled_or_on_the_way") },
    { label: t("ngo.pickup_status.collected"), value: collected, icon: CircleCheck, variant: "green", description: t("ngo.received_at_centre") },
  ];

  return (
    <div className="flex">
      <NGOSidebar />
      <main className={cn(shell, mainPad)}>
        <div className="mx-auto max-w-7xl">
          {/* Header */}
          <div className={cn("relative isolate overflow-hidden rounded-2xl bg-[linear-gradient(115deg,#064e3b_0%,#047857_52%,#0f766e_100%)] p-5 shadow-xl shadow-emerald-950/15 ring-1 ring-emerald-950/30 motion-safe:animate-slide-up sm:p-6 2xl:p-8", sectionGap)}>
            <Lattice id="eidclean-ngo-pickups-lattice" className="inset-y-0 right-0 h-full w-3/5 text-white/[0.13] [mask-image:linear-gradient(to_left,black,transparent_85%)]" />
            <div className="pointer-events-none absolute -right-10 -top-16 h-52 w-52 rounded-full bg-amber-300/25 blur-3xl 2xl:h-64 2xl:w-64" aria-hidden="true" />
            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-amber-200 ring-1 ring-white/20 backdrop-blur sm:h-11 sm:w-11 2xl:h-12 2xl:w-12">
                  <PackageCheck className="h-5 w-5 2xl:h-6 2xl:w-6" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">{t("ngo.accepted_pickups")}</h2>
                  <p className="mt-0.5 text-sm text-emerald-50/75">{t("ngo.track_confirmed_donations")}</p>
                </div>
              </div>
              <span className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-emerald-50 ring-1 ring-white/20 backdrop-blur sm:self-auto">
                <CalendarDays className="h-3.5 w-3.5 text-amber-200" aria-hidden="true" />
                {new Date().toLocaleDateString(i18n.language, { weekday: "short", month: "short", day: "numeric", year: "numeric" })}
              </span>
            </div>
          </div>

          {/* Info banner */}
          <div className={cn("relative flex items-start gap-3 overflow-hidden rounded-xl border border-amber-200/80 bg-gradient-to-r from-amber-50 via-amber-50/70 to-white p-4 shadow-card sm:items-center sm:p-5", sectionGap)} role="note">
            <span className="absolute inset-y-3 left-0 w-1 rounded-r-full bg-amber-500" aria-hidden="true" />
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-600 ring-1 ring-amber-200 2xl:h-10 2xl:w-10">
              <Info className="h-4 w-4 2xl:h-[18px] 2xl:w-[18px]" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-amber-900">{t("ngo.confirm_pickup_time")}</p>
              <p className="mt-0.5 text-sm leading-relaxed text-amber-800/80">{t("ngo.pickup_coordination_description")}</p>
            </div>
          </div>

          {/* Stats */}
          <div className={cn("grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-5 2xl:gap-6", sectionGap)}>
            {stats.map((card) => (
              <StatCard key={card.label} {...card} className={cn("relative isolate overflow-hidden bg-gradient-to-br p-4 shadow-card transition-all duration-200 hover:-translate-y-1 hover:shadow-xl sm:p-5", "before:absolute before:-right-10 before:-top-12 before:-z-10 before:h-32 before:w-32 before:rounded-full before:blur-2xl", "after:absolute after:inset-x-6 after:top-0 after:h-px after:bg-gradient-to-r after:from-transparent after:to-transparent", statTones[card.variant])} />
            ))}
          </div>

          {/* Pickups Table */}
          <Card padding="none" className="overflow-hidden">
            <CardHeader className={cn("flex items-center justify-start gap-3", cardHeaderPad)}>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-100 text-emerald-600 ring-1 ring-emerald-200 2xl:h-10 2xl:w-10">
                <Truck className="h-4 w-4 2xl:h-[18px] 2xl:w-[18px]" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-[15px] font-semibold tracking-tight text-slate-900 2xl:text-base">{t("ngo.pickup_schedule")}</h3>
                <p className="text-xs text-slate-500">{t("ngo.accepted_donations_description")}</p>
              </div>
            </CardHeader>
            <Table className="min-w-[820px]" wrapperClassName="rounded-none border-0 border-t shadow-none">
              <TableHeader className="bg-slate-50/80">
                <TableRow>
                  <TableHead className={headCell}>{t("ngo.citizen")}</TableHead>
                  <TableHead className={headCell}>{t("dashboard.area")}</TableHead>
                  <TableHead className={headCell}>{t("ngo.meat")}</TableHead>
                  <TableHead className={headCell}>{t("ngo.pickup_time")}</TableHead>
                  <TableHead className={headCell}>{t("common.status")}</TableHead>
                  <TableHead align="right" className={headCell}>{t("ngo.action")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-8">Loading...</TableCell></TableRow>
                ) : pickups.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-8 text-slate-500">No accepted pickups yet.</TableCell></TableRow>
                ) : (
                  pickups.map((p) => (
                    <TableRow key={p.id} className="group hover:bg-slate-50/80">
                      <TableCell className={cellPad}>
                        <div className="flex items-center gap-3">
                          <Avatar name={p.citizen} size="sm" />
                          <div className="min-w-0">
                            <p className="whitespace-nowrap font-semibold text-slate-900">{p.citizen}</p>
                            <p className="whitespace-nowrap text-xs tabular-nums text-slate-500">{p.phone}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className={cellPad}>
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                          <MapPin className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                          {p.area}
                        </span>
                      </TableCell>
                      <TableCell className={cellPad}>
                        <p className="whitespace-nowrap font-semibold tabular-nums text-slate-900">{t("ngo.kilograms", { count: p.kg })}</p>
                        <p className="text-xs text-slate-500">{t(`ngo.meat_types.${p.meat.toLowerCase()}`)}</p>
                      </TableCell>
                      <TableCell className={cellPad}>
                        <p className="whitespace-nowrap font-medium tabular-nums text-slate-900">{p.time}</p>
                        <p className="text-xs text-slate-500">{t("ngo.today")}</p>
                      </TableCell>
                      <TableCell className={cellPad}>
                        <Badge variant={statusVariant[p.status] || "gray"} dot>
                          {t(`ngo.pickup_status.${p.status.toLowerCase().replaceAll(" ", "_")}`)}
                        </Badge>
                      </TableCell>
                      <TableCell align="right" className={cellPad}>
                        <Button size="sm" className="gap-1.5 bg-emerald-600 shadow-sm shadow-emerald-600/20 hover:bg-emerald-700" onClick={() => markAsCollected(p.id)}>
                          <CircleCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          {t("ngo.mark_collected")}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Card>
        </div>
      </main>
    </div>
  );
}
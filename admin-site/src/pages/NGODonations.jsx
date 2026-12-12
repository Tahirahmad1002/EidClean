// src/pages/NGODonations.jsx

import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import NGOSidebar from "../components/NGOSidebar";
import { useAuth } from "../context/AuthContext"; // Import Auth
import { collection, query, where, getDocs, doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import {
  Check, Clock, Eye, HeartHandshake, Inbox, MapPin, Phone, Scale, Search, User, X,
} from "lucide-react";
import {
  Avatar, Badge, Button, Card, CardHeader, Input, Modal, ModalBody, ModalFooter,
  Table, TableBody, TableCell, TableEmpty, TableHead, TableHeader, TableRow,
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

const shell = "min-h-screen min-w-0 flex-1 bg-slate-50 bg-[radial-gradient(70rem_26rem_at_50%_-10rem,rgba(16,185,129,0.14),transparent)] lg:ml-64";
const mainPad = "px-4 pb-5 pt-[4.75rem] sm:px-6 sm:pb-6 sm:pt-20 lg:pt-6 2xl:px-10 2xl:py-8";
const sectionGap = "mb-5 sm:mb-6 2xl:mb-8";
const cardHeaderPad = "px-4 py-3.5 sm:px-5 2xl:px-6 2xl:py-5";
const cellPad = "px-4 py-3 sm:px-5 2xl:px-6 2xl:py-4";
const headCell = "px-4 py-2.5 text-xs normal-case tracking-normal sm:px-5 2xl:px-6 2xl:py-3";

const statusVariant = { Pending: "yellow", Assigned: "blue", Completed: "green" };
const filters = ["All", "Pending", "Assigned", "Completed"];

function DetailRow({ icon: Icon, label, children }) {
  return (
    <div className="flex gap-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-slate-50 to-slate-100 text-slate-500 ring-1 ring-slate-200">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-400">{label}</p>
        <div className="font-semibold text-slate-900">{children}</div>
      </div>
    </div>
  );
}

export default function NGODonations() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

  // 1. Fetch requests assigned to this NGO
  useEffect(() => {
    async function fetchRequests() {
      if (!user) return;
      try {
        const q = query(
          collection(db, "pickupRequests"), 
          where("ngoId", "==", user.uid)
        );
        const querySnapshot = await getDocs(q);
        const fetchedRequests = [];
        
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          // Map the Firebase schema to what our UI expects
          fetchedRequests.push({
            id: doc.id,
            citizen: data.userName || "Unknown",
            phone: data.userPhone || "No phone",
            area: data.location || "Unknown Area",
            meat: data.wasteType || "Mixed",
            kg: data.weight || 20, // Assuming 1 animal = 15kg of meat for estimation
            time: data.timeSlot || "Flexible",
            status: data.status === "pending" ? "Pending" : data.status === "assigned" ? "Assigned" : "Completed",
          });
        });
        
        setRequests(fetchedRequests);
      } catch (error) {
        console.error("Error fetching NGO requests:", error);
      }
      setLoading(false);
    }
    fetchRequests();
  }, [user]);

  // 2. Handle Accept/Decline
  async function updateStatus(id, newStatus) {
    try {
      // Update in Firestore
      const requestRef = doc(db, "pickupRequests", id);
      if (newStatus === "Declined") {
         // If declined, remove the NGO from the request so Admin can reassign
         await updateDoc(requestRef, { ngoId: null, status: "pending" });
      } else {
         await updateDoc(requestRef, { status: "assigned" }); // Or "accepted" based on your schema
      }
      
      // Update local state
      setRequests((prev) => {
        if (newStatus === "Declined") {
          // Remove from this NGO's view
          return prev.filter(r => r.id !== id);
        }
        return prev.map((r) => (r.id === id ? { ...r, status: "Assigned" } : r));
      });
      setSelected(null); // Close modal if open
    } catch (error) {
      console.error("Error updating request:", error);
    }
  }

  const querySearch = search.trim().toLowerCase();
  const filtered = requests.filter((r) => {
    const matchesFilter = filter === "All" || r.status === filter;
    const matchesSearch = !querySearch || r.citizen.toLowerCase().includes(querySearch) || r.area.toLowerCase().includes(querySearch);
    return matchesFilter && matchesSearch;
  });

  const countFor = (f) => (f === "All" ? requests.length : requests.filter((r) => r.status === f).length);
  const pendingCount = countFor("Pending");

  const live = selected ? requests.find((r) => r.id === selected.id) : null;

  return (
    <div className="flex">
      <NGOSidebar />
      <main className={cn(shell, mainPad)}>
        <div className="mx-auto max-w-7xl">
          {/* Header */}
          <div className={cn("relative isolate overflow-hidden rounded-2xl bg-[linear-gradient(115deg,#064e3b_0%,#047857_52%,#0f766e_100%)] p-5 shadow-xl shadow-emerald-950/15 ring-1 ring-emerald-950/30 motion-safe:animate-slide-up sm:p-6 2xl:p-8", sectionGap)}>
            <Lattice id="eidclean-ngo-donations-lattice" className="inset-y-0 right-0 h-full w-3/5 text-white/[0.13] [mask-image:linear-gradient(to_left,black,transparent_85%)]" />
            <div className="pointer-events-none absolute -right-10 -top-16 h-52 w-52 rounded-full bg-amber-300/25 blur-3xl 2xl:h-64 2xl:w-64" aria-hidden="true" />
            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-amber-200 ring-1 ring-white/20 backdrop-blur sm:h-11 sm:w-11 2xl:h-12 2xl:w-12">
                  <HeartHandshake className="h-5 w-5 2xl:h-6 2xl:w-6" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">{t("ngo.donation_requests")}</h2>
                  <p className="mt-0.5 text-sm text-emerald-50/75">{t("ngo.review_donation_offers")}</p>
                </div>
              </div>
              <span className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-emerald-50 ring-1 ring-white/20 backdrop-blur sm:self-auto">
                <Clock className="h-3.5 w-3.5 text-amber-200" aria-hidden="true" />
                <span className="tabular-nums">{pendingCount}</span> {t("ngo.awaiting_response")}
              </span>
            </div>
          </div>

          {/* Search + Filters */}
          <div className={cn("flex flex-wrap items-center gap-3 sm:gap-4", sectionGap)}>
            <div className="min-w-[220px] flex-1">
              <Input leftIcon={Search} type="text" placeholder={t("ngo.search_donations_placeholder")} value={search} onChange={(e) => setSearch(e.target.value)} className="shadow-card" />
            </div>
            <div className="flex max-w-full items-center gap-1 overflow-x-auto rounded-xl bg-white p-1 shadow-card ring-1 ring-slate-200">
              {filters.map((f) => (
                <button key={f} type="button" onClick={() => setFilter(f)} className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-150 focus-visible:outline-none focus-visible:shadow-focus 2xl:px-3.5", filter === f ? "bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-sm shadow-emerald-600/30" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900")}>
                  {f === "All" ? t("ngo.all_status") : t(`ngo.status.${f.toLowerCase()}`)}
                  <span className={cn("tabular-nums", filter === f ? "text-white/80" : "text-slate-400")}>{countFor(f)}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Requests Table */}
          <Card padding="none" className="overflow-hidden">
            <CardHeader className={cn("flex items-center justify-between gap-3", cardHeaderPad)}>
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-50 to-amber-100 text-amber-600 ring-1 ring-amber-200 2xl:h-10 2xl:w-10">
                  <Inbox className="h-4 w-4 2xl:h-[18px] 2xl:w-[18px]" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold tracking-tight text-slate-900 2xl:text-base">{t("ngo.all_donation_requests")}</h3>
                  <p className="text-xs text-slate-500">{t("ngo.showing_requests", { shown: filtered.length, total: requests.length })}</p>
                </div>
              </div>
            </CardHeader>
            <Table className="min-w-[860px]" wrapperClassName="rounded-none border-0 border-t shadow-none">
              <TableHeader className="bg-slate-50/80">
                <TableRow>
                  <TableHead className={headCell}>{t("ngo.citizen")}</TableHead>
                  <TableHead className={headCell}>{t("dashboard.area")}</TableHead>
                  <TableHead className={headCell}>{t("ngo.meat")}</TableHead>
                  <TableHead className={headCell}>{t("ngo.time")}</TableHead>
                  <TableHead className={headCell}>{t("common.status")}</TableHead>
                  <TableHead align="right" className={headCell}>{t("ngo.action")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-8">Loading...</TableCell></TableRow>
                ) : filtered.length === 0 ? (
                  <TableEmpty colSpan={6} icon={Inbox} title={t("ngo.no_requests_found")} description={t("ngo.try_different_filter")} />
                ) : (
                  filtered.map((r) => (
                    <TableRow key={r.id} className="group hover:bg-slate-50/80">
                      <TableCell className={cellPad}>
                        <div className="flex items-center gap-3">
                          <Avatar name={r.citizen} size="sm" />
                          <div className="min-w-0">
                            <p className="whitespace-nowrap font-semibold text-slate-900">{r.citizen}</p>
                            <p className="whitespace-nowrap text-xs tabular-nums text-slate-500">{r.phone}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className={cellPad}>
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                          <MapPin className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                          {r.area}
                        </span>
                      </TableCell>
                      <TableCell className={cellPad}>
                        <p className="whitespace-nowrap font-semibold tabular-nums text-slate-900">{t("ngo.kilograms", { count: r.kg })}</p>
                        <p className="text-xs text-slate-500">{t(`ngo.meat_types.${r.meat.toLowerCase()}`)}</p>
                      </TableCell>
                      <TableCell className={cellPad}>
                        <p className="whitespace-nowrap font-medium tabular-nums text-slate-900">{r.time}</p>
                        <p className="text-xs text-slate-500">{t("ngo.today")}</p>
                      </TableCell>
                      <TableCell className={cellPad}>
                        <Badge variant={statusVariant[r.status] || "gray"} dot>
                          {t(`ngo.status.${r.status.toLowerCase()}`)}
                        </Badge>
                      </TableCell>
                      <TableCell align="right" className={cellPad}>
                        <div className="flex items-center justify-end gap-2">
                          {r.status === "Pending" && (
                            <>
                              <Button size="sm" onClick={() => updateStatus(r.id, "Assigned")} className="gap-1.5 bg-emerald-600 shadow-sm shadow-emerald-600/20 hover:bg-emerald-700">
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                {t("ngo.accept")}
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => updateStatus(r.id, "Declined")} className="gap-1.5 hover:border-red-300 hover:bg-red-50 hover:text-red-700">
                                <X className="h-3.5 w-3.5" aria-hidden="true" />
                                {t("ngo.decline")}
                              </Button>
                            </>
                          )}
                          <Button size="sm" variant={r.status === "Pending" ? "ghost" : "outline"} onClick={() => setSelected(r)} className={cn("gap-1.5", r.status !== "Pending" && "hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700")}>
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            {t("ngo.view")}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Card>
        </div>
      </main>

      {/* View Details Modal */}
      <Modal open={Boolean(live)} onClose={() => setSelected(null)} title={t("ngo.donation_request")} description={live ? t("ngo.request_received_description", { id: live.id, time: live.time }) : undefined} size="md">
        {live && (
          <>
            <ModalBody>
              <div className="mb-5 flex items-center gap-3">
                <Avatar name={live.citizen} size="lg" />
                <div className="min-w-0">
                  <p className="truncate text-base font-semibold text-slate-900">{live.citizen}</p>
                  <Badge variant={statusVariant[live.status] || "gray"} dot className="mt-1">
                    {t(`ngo.status.${live.status.toLowerCase()}`)}
                  </Badge>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <DetailRow icon={Phone} label={t("ngo.phone")}><span className="tabular-nums">{live.phone}</span></DetailRow>
                <DetailRow icon={MapPin} label={t("dashboard.area")}>{live.area}</DetailRow>
                <DetailRow icon={Scale} label={t("ngo.meat")}><span className="tabular-nums">{t("ngo.kilograms", { count: live.kg })}</span> — {t(`ngo.meat_types.${live.meat.toLowerCase()}`)}</DetailRow>
                <DetailRow icon={User} label={t("ngo.request_id")}><span className="font-mono text-sm">{live.id}</span></DetailRow>
              </div>
            </ModalBody>
            <ModalFooter>
              <Button variant="outline" onClick={() => setSelected(null)}>{t("common.close")}</Button>
              {live.status === "Pending" && (
                <>
                  <Button variant="outline" onClick={() => updateStatus(live.id, "Declined")} className="gap-1.5 hover:border-red-300 hover:bg-red-50 hover:text-red-700">
                    <X className="h-4 w-4" aria-hidden="true" />{t("ngo.decline")}
                  </Button>
                  <Button onClick={() => updateStatus(live.id, "Assigned")} className="gap-1.5 bg-emerald-600 shadow-sm shadow-emerald-600/20 hover:bg-emerald-700">
                    <Check className="h-4 w-4" aria-hidden="true" />{t("ngo.accept")}
                  </Button>
                </>
              )}
            </ModalFooter>
          </>
        )}
      </Modal>
    </div>
  );
}
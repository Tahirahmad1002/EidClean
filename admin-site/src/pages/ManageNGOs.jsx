// src/pages/ManageNGOs.jsx

import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { collection, getDocs, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "../firebase";
import Sidebar from "../components/Sidebar";
import { Building2, Check, X, ShieldCheck, Mail, Phone, MapPin, Search, Clock } from "lucide-react";
import { Badge, Button, Card, CardHeader, Input, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui";
import { cn } from "../lib/utils";

const cellPad = "px-4 py-3 sm:px-5 2xl:px-6 2xl:py-4";
const headCell = "px-4 py-2.5 text-xs normal-case tracking-normal sm:px-5 2xl:px-6 2xl:py-3";

export default function ManageNGOs() {
  const { t } = useTranslation();
  const [ngos, setNgos] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Fetch NGOs
  const fetchNGOs = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "users"));
      const ngoList = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        if (data.role === "ngo") {
          ngoList.push({ id: doc.id, ...data });
        }
      });
      setNgos(ngoList);
    } catch (error) {
      console.error("Error fetching NGOs:", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchNGOs();
  }, []);

  // Approve NGO
  const handleApprove = async (id) => {
    if (!window.confirm("Are you sure you want to approve this NGO?")) return;
    try {
      await updateDoc(doc(db, "users", id), { verificationStatus: "approved" });
      fetchNGOs(); // Refresh list
    } catch (error) {
      console.error("Error approving NGO:", error);
    }
  };

  // Reject/Delete NGO
  const handleReject = async (id) => {
    if (!window.confirm("Are you sure you want to reject and delete this NGO registration?")) return;
    try {
      await deleteDoc(doc(db, "users", id));
      fetchNGOs(); // Refresh list
    } catch (error) {
      console.error("Error rejecting NGO:", error);
    }
  };

  const filteredNGOs = ngos.filter(
    (ngo) =>
      ngo.name?.toLowerCase().includes(search.toLowerCase()) ||
      ngo.orgName?.toLowerCase().includes(search.toLowerCase()) ||
      ngo.email?.toLowerCase().includes(search.toLowerCase())
  );

  const pendingCount = ngos.filter((n) => n.verificationStatus === "pending").length;
  const approvedCount = ngos.filter((n) => n.verificationStatus === "approved").length;

  return (
    <div className="flex">
      <Sidebar />
      <main className="min-h-screen min-w-0 flex-1 bg-slate-50 bg-[radial-gradient(70rem_26rem_at_50%_-10rem,rgba(16,185,129,0.14),transparent)] lg:ml-64 px-4 pb-5 pt-[4.75rem] sm:px-6 sm:pb-6 sm:pt-20 lg:pt-6 2xl:px-10 2xl:py-8">
        <div className="mx-auto max-w-7xl">
          
          {/* Header */}
          <div className="relative isolate overflow-hidden rounded-2xl bg-[linear-gradient(115deg,#064e3b_0%,#047857_52%,#0f766e_100%)] p-5 shadow-xl shadow-emerald-950/15 ring-1 ring-emerald-950/30 sm:p-6 2xl:p-8 mb-5 sm:mb-6">
            <div className="relative flex items-center gap-3 sm:gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-amber-200 ring-1 ring-white/20 backdrop-blur sm:h-11 sm:w-11">
                <Building2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">Manage NGOs</h2>
                <p className="mt-0.5 text-sm text-emerald-50/75">Review and approve NGO registrations for EidClean.</p>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card className="p-4 flex items-center gap-4">
              <div className="bg-amber-100 p-3 rounded-xl text-amber-600"><Clock /></div>
              <div><p className="text-sm text-slate-500">Pending Approval</p><p className="text-2xl font-bold">{pendingCount}</p></div>
            </Card>
            <Card className="p-4 flex items-center gap-4">
              <div className="bg-emerald-100 p-3 rounded-xl text-emerald-600"><ShieldCheck /></div>
              <div><p className="text-sm text-slate-500">Approved NGOs</p><p className="text-2xl font-bold">{approvedCount}</p></div>
            </Card>
            <Card className="p-4 flex items-center gap-4">
              <div className="bg-blue-100 p-3 rounded-xl text-blue-600"><Building2 /></div>
              <div><p className="text-sm text-slate-500">Total Registrations</p><p className="text-2xl font-bold">{ngos.length}</p></div>
            </Card>
          </div>

          {/* Search */}
          <div className="mb-6">
            <Input leftIcon={Search} placeholder="Search by NGO name or email..." value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-md" />
          </div>

          {/* Table */}
          <Card padding="none" className="overflow-hidden">
            <CardHeader className="px-4 py-3 border-b border-slate-100">
              <h3 className="font-semibold text-slate-900">Registered NGOs</h3>
            </CardHeader>
            <Table className="min-w-[800px]">
              <TableHeader className="bg-slate-50/80">
                <TableRow>
                  <TableHead className={headCell}>Organization</TableHead>
                  <TableHead className={headCell}>Contact Info</TableHead>
                  <TableHead className={headCell}>Details</TableHead>
                  <TableHead className={headCell}>Status</TableHead>
                  <TableHead align="right" className={headCell}>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-8">Loading...</TableCell></TableRow>
                ) : filteredNGOs.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-8 text-slate-500">No NGOs found.</TableCell></TableRow>
                ) : (
                  filteredNGOs.map((ngo) => (
                    <TableRow key={ngo.id} className="hover:bg-slate-50/50">
                      <TableCell className={cellPad}>
                        <p className="font-semibold text-slate-900">{ngo.orgName || ngo.name}</p>
                        <p className="text-xs text-slate-500">Contact: {ngo.name}</p>
                      </TableCell>
                      <TableCell className={cellPad}>
                        <div className="flex flex-col gap-1 text-sm text-slate-600">
                          <span className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> {ngo.email}</span>
                          <span className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> {ngo.phone || "N/A"}</span>
                        </div>
                      </TableCell>
                      <TableCell className={cellPad}>
                        <div className="flex flex-col gap-1 text-sm text-slate-600">
                          <span className="flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5" /> {ngo.license || "N/A"}</span>
                          <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {ngo.address || "N/A"}</span>
                        </div>
                      </TableCell>
                      <TableCell className={cellPad}>
                        <Badge variant={ngo.verificationStatus === "approved" ? "green" : "yellow"} dot>
                          {ngo.verificationStatus === "approved" ? "Approved" : "Pending"}
                        </Badge>
                      </TableCell>
                      <TableCell align="right" className={cellPad}>
                        {ngo.verificationStatus === "pending" && (
                          <div className="flex justify-end gap-2">
                            <Button size="sm" onClick={() => handleApprove(ngo.id)} className="bg-emerald-600 hover:bg-emerald-700"><Check className="h-3.5 w-3.5 mr-1" /> Approve</Button>
                            <Button size="sm" variant="outline" onClick={() => handleReject(ngo.id)} className="text-red-600 border-red-200 hover:bg-red-50"><X className="h-3.5 w-3.5 mr-1" /> Reject</Button>
                          </div>
                        )}
                        {ngo.verificationStatus === "approved" && (
                          <Button size="sm" variant="outline" onClick={() => handleReject(ngo.id)} className="text-red-600 border-red-200 hover:bg-red-50"><X className="h-3.5 w-3.5 mr-1" /> Revoke</Button>
                        )}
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
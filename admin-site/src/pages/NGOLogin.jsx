// src/pages/NGOLogin.jsx

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Building2, Check, HeartHandshake, Lock, Mail, Moon, Smartphone, User, XCircle, MapPin, FileText, Eye, EyeOff } from "lucide-react";
import { Button, Input } from "../components/ui";
import { cn } from "../lib/utils";

const features = [
  "login_features.manage_donations",
  "login_features.pickup_tracking",
  "login_features.family_distribution",
  "login_features.impact_reports",
];

export default function NGOLogin() {
  const { t } = useTranslation();
  const [isRegister, setIsRegister] = useState(false);
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [orgName, setOrgName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [license, setLicense] = useState("");
  const [address, setAddress] = useState("");
  
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (isRegister && password !== confirmPassword) {
      setError("Passwords do not match.");
      setLoading(false);
      return;
    }

    try {
      if (isRegister) {
        // REGISTER
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        await setDoc(doc(db, "users", user.uid), {
          uid: user.uid, name, orgName, email, phone, license, address, role: "ngo", verificationStatus: "pending", createdAt: new Date().toISOString(),
        });

        setError("Registration successful! Please wait for admin approval.");
        setLoading(false); // Stop loading, don't navigate
      } else {
        // LOGIN
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        
        const docSnap = await getDoc(doc(db, "users", userCredential.user.uid));
        if (docSnap.exists()) {
          if (docSnap.data().role !== "ngo") {
            throw new Error("Not an NGO account");
          }
          if (docSnap.data().verificationStatus === "pending") {
            setError("Your account is pending approval. Please wait for the admin.");
            setLoading(false);
            return;
          }
        }
        
        // THE FIX: Wait 1 second for AuthContext to sync, then navigate
        setTimeout(() => {
          navigate("/ngo-dashboard", { replace: true });
        }, 1000);
      }
    } catch (err) {
      if (err.code === "auth/email-already-in-use") setError("Email is already registered.");
      else if (err.code === "auth/wrong-password" || err.code === "auth/user-not-found") setError("Invalid email or password.");
      else setError(err.message || "Failed to login.");
      setLoading(false);
    }
  }

  return (
    // ... YOUR EXACT SAME UI (Keep the return statement exactly as it is in your file) ...
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-950 to-slate-950 p-4 sm:p-5 lg:p-6">
      {/* ... ALL YOUR JSX UI ... */}
      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-pop ring-1 ring-white/10 md:grid-cols-2">
        <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-emerald-700 via-emerald-700 to-teal-700 p-5 sm:p-6 lg:p-10 md:min-h-[560px]">
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.07)_1px,transparent_1px)] bg-[size:28px_28px]" aria-hidden="true" />
          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-24 left-10 h-56 w-56 rounded-full bg-amber-300/30 blur-3xl" aria-hidden="true" />
          <Moon className="pointer-events-none absolute right-6 top-6 h-24 w-24 text-white/10 sm:h-28 sm:w-28" aria-hidden="true" />

          <div className="relative">
            <div className="mb-5 flex items-center gap-3 sm:mb-6">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25 backdrop-blur">
                <HeartHandshake className="h-5 w-5 text-white" aria-hidden="true" />
                <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-amber-400 ring-2 ring-emerald-700" aria-hidden="true" />
              </div>
              <span className="text-base font-semibold tracking-tight text-white">EidClean NGO</span>
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">{t("ngo.donation_portal")}</h2>
            <h3 className="mt-1.5 text-base font-medium text-emerald-50/90 sm:text-lg">{t("ngo.abbottabad")}</h3>
            <p className="mt-3 text-sm font-medium text-amber-200">{t("ngo.meat_donation_network")}</p>
            <p className="mt-2 text-sm leading-relaxed text-emerald-50/75">{t("ngo.login_description")}</p>
          </div>

          <div className="relative mt-6 hidden space-y-2.5 md:block">
            {features.map((feature) => (
              <div key={feature} className="flex items-center gap-3 text-sm text-emerald-50/90">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25"><Check className="h-3 w-3 text-emerald-100" aria-hidden="true" /></span>
                {t(`ngo.login_features.${feature.split(".").pop()}`)}
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-center bg-white p-5 sm:p-8 lg:p-12">
          <div className="mb-5 sm:mb-6">
            <div className="mb-4 inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 ring-1 ring-slate-200">
              <button type="button" onClick={() => { setIsRegister(false); setError(""); }} className={cn("rounded-md px-4 py-1.5 text-sm font-medium transition-all duration-150", !isRegister ? "bg-white text-emerald-700 shadow-sm ring-1 ring-slate-200" : "text-slate-500 hover:text-slate-700")}>{t("ngo.sign_in")}</button>
              <button type="button" onClick={() => { setIsRegister(true); setError(""); }} className={cn("rounded-md px-4 py-1.5 text-sm font-medium transition-all duration-150", isRegister ? "bg-white text-emerald-700 shadow-sm ring-1 ring-slate-200" : "text-slate-500 hover:text-slate-700")}>{t("ngo.register_ngo")}</button>
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900">{isRegister ? t("ngo.register_ngo") : t("ngo.welcome_back")}</h2>
            <p className="mt-1 text-sm text-slate-500">{isRegister ? t("ngo.create_organization_account") : t("ngo.sign_in_to_ngo_account")}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && <Input label={t("ngo.your_name")} type="text" leftIcon={User} placeholder={t("ngo.name_placeholder")} value={name} onChange={(e) => setName(e.target.value)} required />}
            {isRegister && <Input label="Organization Name" type="text" leftIcon={Building2} placeholder="e.g. Edhi Foundation" value={orgName} onChange={(e) => setOrgName(e.target.value)} required />}
            <Input label={t("common.email")} type="email" leftIcon={Mail} value={email} onChange={(e) => setEmail(e.target.value)} placeholder={isRegister ? "contact@ngo.org" : "memona@edngo.org.pk"} required />
            {isRegister && <Input label={t("ngo.phone")} type="text" leftIcon={Smartphone} placeholder="+92 300 0000000" value={phone} onChange={(e) => setPhone(e.target.value)} required />}
            {isRegister && <Input label="Registration Number" type="text" leftIcon={FileText} placeholder="e.g., NGO-ABT-0142" value={license} onChange={(e) => setLicense(e.target.value)} required />}
            {isRegister && <Input label="Office Address" type="text" leftIcon={MapPin} placeholder="e.g., Mansehra Road, Abbottabad" value={address} onChange={(e) => setAddress(e.target.value)} required />}

            <div className="relative">
              <Input label={t("common.password")} type={showPassword ? "text" : "password"} leftIcon={Lock} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t("ngo.enter_password")} required />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-[34px] text-slate-400 hover:text-slate-600">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
            </div>

            {isRegister && <Input label="Confirm Password" type={showPassword ? "text" : "password"} leftIcon={Lock} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm your password" required />}

            {error && <div className="flex items-start gap-2.5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-100"><XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" aria-hidden="true" /><span>{error}</span></div>}

            <Button type="submit" size="lg" fullWidth loading={loading} rightIcon={ArrowRight} className="shadow-lg shadow-emerald-500/20">
              {loading ? (isRegister ? t("ngo.registering") : t("ngo.signing_in")) : (isRegister ? t("ngo.register_ngo") : t("ngo.sign_in"))}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useLang } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { BrandLogo } from "@/components/BrandLogo";
import { API_BASE } from "../lib/api";

import { Button } from "@/components/ui/button";
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  MapPin,
  LogOut,
  CheckCircle2,
  Sprout,
  Store,
  Package,
  Wheat,
  Edit3,
  Save,
  X,
  RotateCcw,
  KeyRound,
  ShieldAlert,
  Calculator,
  ArrowLeft,
  Star,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

type PortalType = "user" | "broker" | "accountant";

export const Route = createFileRoute("/account")({
  validateSearch: (search: Record<string, unknown>): { portal?: PortalType } => {
    const p = String(search["portal"] || "").toLowerCase();
    if (p === "broker" || p === "accountant") return { portal: p };
    return {};
  },
  component: Account,
});

type MyListing = {
  id: string;
  crop: string;
  title?: { en: string; my: string };
  price: number;
  qty: number;
  unit: string;
  location: { en: string; my: string };
  phone: string;
  status: "active" | "sold";
  date: string;
};

function Account() {
  const { lang } = useLang();
  const { user, loginUser, logoutUser } = useAuth();
  const navigate = useNavigate();
  const search = Route.useSearch();

  // URL ?portal=broker | ?portal=accountant | default: user (တစ်ခုချင်းစီ သီးသန့်)
  const portal: PortalType =
    search.portal === "broker" ? "broker" : search.portal === "accountant" ? "accountant" : "user";

  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");

  // User Form States
  const [username, setUsername] = useState("");
  const [contactMethod, setContactMethod] = useState<"phone" | "email">("phone");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [rePassword, setRePassword] = useState("");
  const [address, setAddress] = useState("");
  // Self-Service Password Reset States
  const [forgotOpen, setForgotOpen] = useState(false);
  const [showResetPass, setShowResetPass] = useState(false);
  const [resetIdentifier, setResetIdentifier] = useState("");
  const [resetFullName, setResetFullName] = useState("");
  const [resetPasswordVal, setResetPasswordVal] = useState("");
  const [resetMsg, setResetMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [resetLoading, setResetLoading] = useState(false);

  const handleSelfPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetMsg(null);
    if (resetPasswordVal.trim().length < 6) {
      setResetMsg({
        ok: false,
        text:
          lang === "my"
            ? "လုံခြုံရေးအတွက် Password အနည်းဆုံး ၆ လုံး ထည့်သွင်းပါ။"
            : "Password must be at least 6 characters.",
      });
      return;
    }

    setResetLoading(true);
    try {
      const apiBase =
        window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
          ? "http://localhost:5000"
          : "https://leyar-market-api.onrender.com";

      const res = await fetch(`${apiBase}/api/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: resetIdentifier.trim(),
          fullName: resetFullName.trim(),
          newPassword: resetPasswordVal.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setResetMsg({
          ok: true,
          text:
            lang === "my"
              ? "✅ Password အသစ် ပြန်လည်သတ်မှတ်ပြီးပါပြီ! ယခု ပြန်လည်ဝင်ရောက်နိုင်ပါပြီ။"
              : "✅ Password reset successful! You can now sign in.",
        });
        setTimeout(() => {
          setForgotOpen(false);
          setResetIdentifier("");
          setResetFullName("");
          setResetPasswordVal("");
          setResetMsg(null);
        }, 1800);
      } else {
        setResetMsg({
          ok: false,
          text:
            data.message ||
            (lang === "my"
              ? "❌ အကောင့်(ဖုန်း/Gmail) သို့မဟုတ် အမည် မကိုက်ညီပါ။"
              : "❌ Account or registered name does not match."),
        });
      }
    } catch {
      setResetMsg({
        ok: false,
        text: lang === "my" ? "⚠️ Server ချိတ်ဆက်မှု ပြတ်တောက်နေပါသည်။" : "⚠️ Server connection error.",
      });
    }
    setResetLoading(false);
  };

  const [showPassword, setShowPassword] = useState(false);

  // Staff (Broker / Accountant) Form States
  const [staffEmail, setStaffEmail] = useState("");
  const [staffPassword, setStaffPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [infoMsg, setInfoMsg] = useState("");

  // Dashboard States
  const [activeTab, setActiveTab] = useState<"listings" | "orders">("orders");
  const [myOrders, setMyOrders] = useState<any[]>([]);
  const [reviewOrderId, setReviewOrderId] = useState<number | null>(null);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>("");
  const [submittingReview, setSubmittingReview] = useState<boolean>(false);

  const [myListings, setMyListings] = useState<MyListing[]>([]);

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    setMode("login");
    setError("");
    setInfoMsg("");
  }, [portal]);

  const fetchUserData = async () => {
    if (!user) return;
    const u = user as any;
    const phoneStr = String(u.phone || u.username || "").trim();
    const nameStr = String(u.fullName || u.name || "").trim();

    try {
      const orderRes = await fetch(
        `${API_BASE}/api/orders/my?phone=${encodeURIComponent(phoneStr)}&name=${encodeURIComponent(nameStr)}`,
      );
      const orderData = await orderRes.json();
      if (Array.isArray(orderData)) setMyOrders(orderData);
    } catch {}

    try {
      const identifier = u.phone || u.email || u.username || "";
      const listRes = await fetch(`${API_BASE}/api/listings?all=1`);
      const listData = await listRes.json();
      if (Array.isArray(listData)) {
        setMyListings(listData.filter((item: MyListing) => item.phone === identifier));
      }
    } catch {}
  };

  useEffect(() => {
    if (user) {
      fetchUserData();
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      setEditName(user.fullName);
      setEditAddress(user.address || "");
      setActiveTab(user.role === "broker" ? "listings" : "orders");
      fetchUserData();
    }
  }, [user]);

  // Farmer / Buyer Submit
  const handleUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfoMsg("");

    const rawDigits = username.replace(/\D/g, "");
    const cleanIdentifier =
      contactMethod === "phone"
        ? rawDigits.startsWith("959")
          ? `0${rawDigits.slice(2)}`
          : rawDigits.startsWith("95")
            ? `0${rawDigits.slice(2)}`
            : rawDigits.startsWith("09")
              ? rawDigits
              : rawDigits.startsWith("9")
                ? `0${rawDigits}`
                : rawDigits
        : username.trim().toLowerCase();

    if (contactMethod === "phone" && !/^09\d{7,9}$/.test(cleanIdentifier)) {
      setError(
        lang === "my" ? "မှန်ကန်သော မြန်မာဖုန်းနံပါတ်ကို ဖြည့်ပါ" : "Enter a valid Myanmar phone number",
      );
      return;
    }

    if (mode === "register" && password !== rePassword) {
      setError(lang === "my" ? "Password နှစ်ခု တူညီမှု မရှိပါ" : "Passwords do not match");
      return;
    }

    if (mode === "register") {
      const cleanCheck = cleanIdentifier.trim().toLowerCase();
      if (contactMethod === "email") {
        if (!/^[a-z0-9._%+-]{3,}@gmail\.com$/.test(cleanCheck)) {
          setError(
            lang === "my"
              ? "တရားဝင် @gmail.com အကောင့်အမှန်ကိုသာ အသုံးပြုပါ"
              : "Please enter a valid @gmail.com address",
          );
          return;
        }
      } else {
        const normalized = cleanCheck.startsWith("09") ? "+959" + cleanCheck.slice(2) : cleanCheck;
        const phoneMatch = normalized.replace(/\s+/g, "").match(/^\+959([23456789]\d{6,8})$/);
        const bodyDigits = phoneMatch?.[1] ?? "";
        if (!phoneMatch || /^(\d)\1+$/.test(bodyDigits)) {
          setError(
            lang === "my"
              ? "မြန်မာဖုန်းနံပါတ် အမှန် (MPT / ATOM / Ooredoo / Mytel) ကိုသာ ထည့်သွင်းပါ"
              : "Please enter a valid Myanmar mobile number (+959...)",
          );
          return;
        }
      }
    }

    setLoading(true);
    try {
      if (mode === "forgot") {
        const apiBase =
          window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
            ? "http://localhost:5000"
            : "https://leyar-market-api.onrender.com";

        const res = await fetch(`${apiBase}/api/auth/reset-password`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            identifier: cleanIdentifier,
            fullName: fullName.trim(),
            newPassword: password.trim(),
          }),
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setInfoMsg(
            lang === "my"
              ? "စကားဝှက် အသစ်ပြောင်းလဲပြီးပါပြီ။ ယခု ပြန်လည်ဝင်ရောက်နိုင်ပါပြီ။"
              : "Password updated successfully. You can now sign in.",
          );
          setPassword("");
          setTimeout(() => setMode("login"), 1500);
        } else {
          setError(
            data.message ||
              (lang === "my"
                ? "ဖုန်းနံပါတ်/အီးမေးလ် သို့မဟုတ် မှတ်ပုံတင်ထားသည့် အမည် မကိုက်ညီပါ"
                : "Phone/email or registered name does not match"),
          );
        }
        setLoading(false);
        return;
      }

      const url =
        mode === "login"
          ? "https://leyar-market-api.onrender.com/api/users/login"
          : "https://leyar-market-api.onrender.com/api/users/register";

      const payload =
        mode === "login"
          ? { username: cleanIdentifier, password }
          : { fullName: fullName || cleanIdentifier, username: cleanIdentifier, password, address };

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        loginUser(
          contactMethod === "email"
            ? { ...data.user, email: cleanIdentifier }
            : { ...data.user, phone: cleanIdentifier },
        );
        setPassword("");
        setRePassword("");
      } else {
        setError(data.message || "အချက်အလက် မှားယွင်းနေပါသည်");
      }
    } catch {
      setError("Server ချိတ်ဆက်မှု ပြတ်တောက်နေပါသည်");
    }
    setLoading(false);
  };

  // Broker or Accountant Dedicated Submit
  const handleStaffSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const baseEndpoint =
        portal === "accountant"
          ? "https://leyar-market-api.onrender.com/api/accountants"
          : "https://leyar-market-api.onrender.com/api/brokers";
      const url = mode === "register" ? `${baseEndpoint}/register` : `${baseEndpoint}/login`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: staffEmail.trim().toLowerCase(),
          password: staffPassword,
          fullName: fullName || staffEmail.split("@")[0],
          address,
        }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        loginUser(data.user);
        setStaffPassword("");
      } else {
        setError(
          data.message ||
            (portal === "accountant"
              ? "Admin မှ ခွင့်ပြုထားသော စာရင်းကိုင် Gmail မဟုတ်ပါ"
              : "Admin မှ ခွင့်ပြုထားသော ပွဲရုံ Gmail မဟုတ်ပါ"),
        );
      }
    } catch {
      setError("Server ချိတ်ဆက်မှု ပြတ်တောက်နေပါသည်");
    }
    setLoading(false);
  };

  const handleSaveProfile = () => {
    if (!user || !editName.trim()) return;
    loginUser({ ...user, fullName: editName.trim(), address: editAddress.trim() });
    setIsEditing(false);
    setStatusMsg("ကိုယ်ရေးအချက်အလက် ပြင်ဆင်ပြီးပါပြီ");
    setTimeout(() => setStatusMsg(""), 3000);
  };

  const handleToggleMyListing = async (item: MyListing) => {
    const nextStatus = item.status === "sold" ? "active" : "sold";
    try {
      const res = await fetch("https://leyar-market-api.onrender.com/api/listings/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: item.id,
          status: nextStatus,
          phone: user?.phone || user?.email,
        }),
      });
      if (res.ok) {
        setMyListings((prev) =>
          prev.map((l) => (l.id === item.id ? { ...l, status: nextStatus } : l)),
        );
      }
    } catch {}
  };
  // ================= LOGGED IN PROFILE VIEW =================
  if (user) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-10">
        <div className="rounded-3xl border bg-card p-6 shadow-xl sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-5">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                {user.role === "broker" ? (
                  <Store className="h-7 w-7" />
                ) : user.role === "accountant" ? (
                  <Calculator className="h-7 w-7" />
                ) : (
                  <Sprout className="h-7 w-7" />
                )}
              </div>
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {user.role === "broker"
                    ? "ပွဲရုံကိုယ်စားလှယ် အကောင့်"
                    : user.role === "accountant"
                      ? "စာရင်းကိုင် အကောင့်"
                      : "အသုံးပြုသူ အကောင့်"}
                </span>
                <h1 className="mt-1 text-xl font-bold">{user.fullName}</h1>
              </div>
            </div>

            {!isEditing && (
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditing(true)}
                  className="rounded-xl text-xs"
                >
                  <Edit3 className="mr-1.5 h-3.5 w-3.5" />
                  ပြင်ဆင်ရန်
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => navigate({ to: "/market" })}
                  className="h-8 w-8 rounded-full text-muted-foreground hover:bg-secondary"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>

          {statusMsg && (
            <div className="mt-4 rounded-xl bg-emerald-500/15 px-3.5 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              {statusMsg}
            </div>
          )}

          {isEditing ? (
            <div className="mt-5 space-y-3 rounded-2xl border bg-secondary/20 p-4 text-sm">
              <div>
                <label className="mb-1 block text-xs font-medium">အမည်အပြည့်အစုံ</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full rounded-xl border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">လိပ်စာ</label>
                <input
                  type="text"
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  className="w-full rounded-xl border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <Button variant="ghost" size="sm" onClick={() => setIsEditing(false)}>
                  <X className="mr-1 h-3.5 w-3.5" /> မလုပ်တော့ပါ
                </Button>
                <Button size="sm" onClick={handleSaveProfile}>
                  <Save className="mr-1 h-3.5 w-3.5" /> သိမ်းမည်
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-5 grid gap-3 rounded-2xl bg-secondary/40 p-4 text-sm sm:grid-cols-2">
              <div className="flex items-center gap-3">
                {user.email ? (
                  <Mail className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <User className="h-4 w-4 text-muted-foreground" />
                )}
                <span>{user.email || user.username || user.phone}</span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span>{user.address || "လိပ်စာ မထည့်ရသေးပါ"}</span>
              </div>
            </div>
          )}

          {user.role === "broker" ? (
            <div className="mt-6 grid grid-cols-2 rounded-xl bg-secondary/70 p-1">
              <button
                type="button"
                onClick={() => setActiveTab("listings")}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition-all ${
                  activeTab === "listings"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground"
                }`}
              >
                <Wheat className="h-3.5 w-3.5 text-primary" />
                ဝယ်လိုအားစာရင်း ({myListings.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("orders")}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition-all ${
                  activeTab === "orders"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground"
                }`}
              >
                <Package className="h-3.5 w-3.5 text-primary" />
                အော်ဒါ ({myOrders.length})
              </button>
            </div>
          ) : (
            <h2 className="mt-6 flex items-center gap-2 text-sm font-bold">
              <Package className="h-4 w-4 text-primary" />
              ကျွန်ုပ်၏ အော်ဒါမှတ်တမ်းများ ({myOrders.length})
            </h2>
          )}

          <div className="mt-4">
            {user.role === "broker" && activeTab === "listings" && (
              <>
                {myListings.length === 0 ? (
                  <p className="rounded-2xl border border-dashed p-5 text-center text-xs text-muted-foreground">
                    ဝယ်လိုအားစာရင်း တင်ထားခြင်း မရှိသေးပါ
                  </p>
                ) : (
                  <div className="max-h-64 space-y-2.5 overflow-y-auto pr-1">
                    {myListings.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-background/60 p-3.5 text-xs"
                      >
                        <div>
                          <div className="flex items-center gap-2 font-bold">
                            <span>{item.title?.my ?? item.crop}</span>
                            <span
                              className={
                                item.status === "sold"
                                  ? "rounded-full bg-amber-500/15 px-2 py-0.5 text-amber-600"
                                  : "rounded-full bg-emerald-500/15 px-2 py-0.5 text-emerald-600"
                              }
                            >
                              {item.status === "sold" ? "ပိတ်ထား" : "ဝယ်ယူနေဆဲ"}
                            </span>
                          </div>
                          <p className="mt-1 text-muted-foreground">
                            {item.price.toLocaleString()} Ks / {item.unit} • {item.qty} {item.unit}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 rounded-lg text-[11px]"
                          onClick={() => handleToggleMyListing(item)}
                        >
                          {item.status === "sold" ? (
                            <>
                              <RotateCcw className="mr-1 h-3 w-3" /> ပြန်ဖွင့်မည်
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="mr-1 h-3 w-3" /> ဝယ်ပြီးပါပြီ
                            </>
                          )}
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {(user.role !== "broker" || activeTab === "orders") && (
              <>
                {myOrders.length === 0 ? (
                  <p className="rounded-2xl border border-dashed p-5 text-center text-xs text-muted-foreground">
                    မှာယူထားသော အော်ဒါ မရှိသေးပါ
                  </p>
                ) : (
                  <div className="max-h-64 space-y-2.5 overflow-y-auto pr-1">
                    {myOrders.map((o) => (
                      <div key={o.id} className="rounded-2xl border bg-background/60 p-4 text-xs">
                        <div className="flex items-center justify-between font-bold">
                          <span className="text-sm font-extrabold">
                            #{o.id} · {Number(o.totalAmount).toLocaleString()} Ks
                          </span>
                          <span
                            className={
                              o.paymentStatus === "verified" || o.status === "completed"
                                ? "rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-emerald-500"
                                : "rounded-full bg-amber-500/15 px-2.5 py-0.5 text-amber-500"
                            }
                          >
                            {o.paymentStatus === "verified" || o.status === "completed"
                              ? lang === "my"
                                ? "ငွေရှင်းပြီး / ပို့ပြီး"
                                : "Completed"
                              : lang === "my"
                                ? "စောင့်ဆိုင်းဆဲ"
                                : "Pending"}
                          </span>
                        </div>

                        <p className="mt-1.5 text-muted-foreground">
                          {(o.items || [])
                            .map(
                              (i: any) =>
                                `${lang === "my" ? i.nameMy || i.name : i.nameEn || i.name} ×${i.qty}`,
                            )
                            .join(", ")}
                        </p>

                        {/* Customer Feedback အပိုင်း */}
                        <div className="mt-3 border-t border-dashed pt-2.5">
                          {o.feedback ? (
                            <div className="rounded-xl bg-emerald-500/10 p-2.5">
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-emerald-500">
                                  {lang === "my" ? "သင်ပေးထားသော သုံးသပ်ချက်" : "Your Feedback"}
                                </span>
                                <span className="font-mono font-extrabold text-amber-500">
                                  {"⭐".repeat(o.feedback.rating)} ({o.feedback.rating}/5)
                                </span>
                              </div>
                              {o.feedback.comment && (
                                <p className="mt-1 text-foreground/90">"{o.feedback.comment}"</p>
                              )}
                            </div>
                          ) : reviewOrderId === o.id ? (
                            <div className="space-y-2.5 rounded-xl border bg-card p-3">
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-foreground">
                                  {lang === "my" ? "ဝန်ဆောင်မှု အဆင့်သတ်မှတ်ပါ:" : "Rate Order:"}
                                </span>
                                <div className="flex items-center gap-1">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                      key={star}
                                      type="button"
                                      onClick={() => setReviewRating(star)}
                                      className="cursor-pointer p-0.5 transition hover:scale-110"
                                    >
                                      <Star
                                        className={`size-5 ${
                                          reviewRating >= star
                                            ? "fill-amber-400 text-amber-400"
                                            : "text-muted-foreground"
                                        }`}
                                      />
                                    </button>
                                  ))}
                                </div>
                              </div>

                              <textarea
                                rows={2}
                                value={reviewComment}
                                onChange={(e) => setReviewComment(e.target.value)}
                                placeholder={
                                  lang === "my"
                                    ? "ပစ္စည်းအရည်အသွေးနှင့် ပို့ဆောင်မှုအပေါ် မှတ်ချက်ရေးပါ..."
                                    : "Write your feedback..."
                                }
                                className="w-full rounded-xl border bg-background p-2.5 text-xs outline-none focus:border-emerald-500"
                              />

                              <div className="flex justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setReviewOrderId(null);
                                    setReviewComment("");
                                  }}
                                  className="cursor-pointer rounded-lg border px-3 py-1.5 font-bold hover:bg-secondary"
                                >
                                  {lang === "my" ? "ပိတ်မည်" : "Cancel"}
                                </button>
                                <button
                                  type="button"
                                  disabled={submittingReview}
                                  onClick={async () => {
                                    setSubmittingReview(true);
                                    try {
                                      const res = await fetch(`${API_BASE}/api/orders/feedback`, {
                                        method: "POST",
                                        headers: { "Content-Type": "application/json" },
                                        body: JSON.stringify({
                                          id: o.id,
                                          rating: reviewRating,
                                          comment: reviewComment,
                                        }),
                                      });
                                      const data = await res.json();
                                      if (res.ok && data.success) {
                                        setMyOrders((prev) =>
                                          prev.map((item) =>
                                            item.id === o.id ? data.order : item,
                                          ),
                                        );
                                        setReviewOrderId(null);
                                        setReviewComment("");
                                      }
                                    } catch {}
                                    setSubmittingReview(false);
                                  }}
                                  className="cursor-pointer rounded-lg bg-emerald-500 px-3.5 py-1.5 font-extrabold text-zinc-950 hover:bg-emerald-400 disabled:opacity-50"
                                >
                                  {submittingReview
                                    ? "..."
                                    : lang === "my"
                                      ? "သုံးသပ်ချက် ပို့မည်"
                                      : "Submit"}
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setReviewOrderId(o.id);
                                setReviewRating(5);
                                setReviewComment("");
                              }}
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-1.5 font-bold text-amber-500 transition hover:bg-amber-500 hover:text-zinc-950"
                            >
                              <Star className="size-3.5 fill-amber-400 text-amber-400" />
                              <span>
                                {lang === "my" ? "သုံးသပ်ချက် ပေးမည် (Rate & Review)" : "Rate & Review"}
                              </span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

          <Button
            onClick={logoutUser}
            variant="outline"
            className="mt-6 w-full rounded-xl border-destructive/40 text-destructive hover:bg-destructive hover:text-destructive-foreground"
          >
            <LogOut className="mr-2 h-4 w-4" />
            အကောင့်မှ ထွက်မည်
          </Button>
        </div>
      </main>
    );
  }

  // ================= FULL-SCREEN DEDICATED PORTAL LOGIN (3 SEPARATE PORTALS) =================
  const portalConfig = {
    user: {
      badgeMy: "",
      badgeEn: "Farmer & Buyer Portal",
      titleMy: "တောင်သူဦးကြီးများအတွက် စိုက်ပျိုးရေး ဈေးကွက်",
      titleEn: "Agricultural Supply & Crop Marketplace",

      subEn: "Access daily crop prices and order farm supplies directly.",
      icon: BrandLogo,
      accentBtn: "bg-emerald-600 hover:bg-emerald-500 text-white",
    },
    broker: {
      badgeMy: "ပွဲရုံကိုယ်စားလှယ် သီးသန့်",
      badgeEn: "Authorized Broker Portal",
      titleMy: "ပွဲရုံနှင့် ကုန်စည်ဒိုင် ဝယ်လိုအား စီမံခန့်ခွဲမှု",
      titleEn: "Commodity Exchange & Broker Operations",
      subMy: "Admin မှ ခွင့်ပြုထားသော ပွဲရုံကိုယ်စားလှယ် Gmail ဖြင့်သာ ဝင်ရောက်နိုင်ပါသည်။",
      subEn: "Restricted to whitelisted commodity exchange brokers.",
      icon: Store,
      accentBtn: "bg-teal-600 hover:bg-teal-500 text-white",
    },
    accountant: {
      badgeMy: "",
      badgeEn: "Accountant & POS Portal",
      titleMy: "အရောင်းစာရင်းနှင့် ဆိုင်တွင်း POS စနစ်",
      titleEn: "In-Store POS & Order Verification System",
      subMy: "ဆိုင်မှ ခွင့်ပြုထားသော စာရင်းကိုင် Gmail ဖြင့်သာ ဝင်ရောက်နိုင်ပါသည်။",
      subEn: "Restricted to authorized store accountants.",
      icon: Calculator,
      accentBtn: "bg-amber-500 hover:bg-amber-400 text-zinc-950",
    },
  }[portal];

  const PortalIcon = portalConfig.icon;

  return (
    <main className="grid min-h-screen w-full grid-cols-1 bg-background lg:grid-cols-12">
      {/* ဘယ်ဘက်အခြမ်း: Clean Full-Height Brand Panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-emerald-950 via-[#092419] to-teal-950 p-12 text-white lg:col-span-5 lg:flex">
        <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-teal-400/15 blur-3xl" />

        {/* Top Brand + Back to Home */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <BrandLogo className="size-11" />
            <div>
              <p className="font-display text-xl font-extrabold tracking-tight text-white">
                Lèyar <span className="text-emerald-400">Market</span>
              </p>
              <p className="text-xs text-emerald-200/75">
                {lang === "my" ? "လယ်ယာ ဈေး" : "Agri Marketplace"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate({ to: "/" })}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white/85 transition hover:bg-white/15 hover:text-white"
          >
            <ArrowLeft className="size-3.5" />
            <span>{lang === "my" ? "ပင်မစာမျက်နှာ" : "Home"}</span>
          </button>
        </div>

        {/* Center Clean Hero Typography */}
        {/* Center Clean Hero Typography */}
        <div className="relative z-10 my-auto max-w-md space-y-5">
          <span className="inline-flex items-center gap-2.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-4 py-1.5 text-xs font-bold text-emerald-300 shadow-sm backdrop-blur-sm">
            <span className="size-2 animate-pulse rounded-full bg-emerald-400" />
            <span>{lang === "my" ? portalConfig.badgeMy || "Online" : portalConfig.badgeEn}</span>
          </span>

          <h2 className="font-display text-3xl leading-snug font-extrabold text-white xl:text-4xl">
            {lang === "my" ? portalConfig.titleMy : portalConfig.titleEn}
          </h2>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-emerald-200/60">
          <span>© {new Date().getFullYear()} Lèyar Market</span>
          <span>Meiktila, Myanmar</span>
        </div>
      </div>

      {/* ညာဘက်အခြမ်း: Full-Height Real-World Clean Form */}
      <div className="flex flex-col justify-start px-5 pt-4 pb-10 sm:px-12 lg:col-span-7 lg:justify-center lg:px-20 lg:py-10">
        <div className="mx-auto w-full max-w-md">
          {/* Mobile Back Button (အပေါ်ကပ်ပြီး နှိပ်ရလွယ်သော ခလုတ်ပုံစံ) */}
          <div className="mb-5 flex items-center justify-between gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => navigate({ to: "/" })}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-secondary/70 px-3.5 text-xs font-extrabold text-foreground shadow-sm transition hover:bg-secondary active:scale-95"
            >
              <ArrowLeft className="size-4 text-primary" />
              <span>{lang === "my" ? "ပင်မစာမျက်နှာသို့" : "Back to Home"}</span>
            </button>
            <span className="rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-[11px] font-bold text-primary">
              {lang === "my" ? portalConfig.badgeMy : portalConfig.badgeEn}
            </span>
          </div>

          {/* Form Header (Role Switcher မပါဘဲ သီးသန့်စီ) */}
          <div className="mb-8 flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-primary">
              <PortalIcon className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                {mode === "forgot"
                  ? lang === "my"
                    ? "စကားဝှက် ပြန်လည်ရယူရန်"
                    : "Reset Password"
                  : mode === "register"
                    ? lang === "my"
                      ? "အကောင့်အသစ် ဖွင့်ရန်"
                      : "Create Account"
                    : lang === "my"
                      ? "အကောင့်သို့ ဝင်ရောက်ရန်"
                      : "Sign In"}
              </h1>
              <p className="mt-1 text-xs font-medium text-muted-foreground">
                {lang === "my" ? portalConfig.badgeMy : portalConfig.badgeEn}
              </p>
            </div>
          </div>

          {error && (
            <div className="mb-5 flex items-center gap-2.5 rounded-2xl border border-red-600 bg-red-600 px-4 py-3 text-xs font-bold text-white shadow-sm">
              <ShieldAlert className="size-4 shrink-0" />
              <span>{error.replaceAll("❌", "").trim()}</span>
            </div>
          )}

          {infoMsg && (
            <div className="mb-5 rounded-2xl border border-emerald-600 bg-emerald-600 px-4 py-3 text-xs font-bold text-white shadow-sm">
              {infoMsg}
            </div>
          )}

          {/* ================= ၁။ တောင်သူ / ဝယ်သူ FORM ================= */}
          {portal === "user" ? (
            <form onSubmit={handleUserSubmit} className="space-y-4">
              {mode === "register" && (
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold">
                    <User className="size-3.5 text-primary" />
                    <span>{lang === "my" ? "အမည်အပြည့်အစုံ" : "Full Name"}</span>
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="h-12 w-full rounded-2xl border border-input bg-background pr-4 pl-11 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>
              )}

              {/* Sign-in Method Selector */}
              <div className="grid grid-cols-2 gap-2 rounded-2xl bg-secondary/70 p-1.5 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => {
                    setContactMethod("phone");
                    setUsername("");
                  }}
                  className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl py-2.5 transition-all ${
                    contactMethod === "phone"
                      ? "bg-card text-primary shadow-sm ring-1 ring-border"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Phone className="size-3.5" />
                  <span>{lang === "my" ? "ဖုန်းနံပါတ်" : "Phone"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setContactMethod("email");
                    setUsername("");
                  }}
                  className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl py-2.5 transition-all ${
                    contactMethod === "email"
                      ? "bg-card text-primary shadow-sm ring-1 ring-border"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Mail className="size-3.5" />
                  <span>{lang === "my" ? "အီးမေးလ်" : "Email"}</span>
                </button>
              </div>

              {/* Phone or Email Input */}
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold">
                  {contactMethod === "phone" ? (
                    <>
                      <Phone className="size-3.5 text-primary" />
                      <span>{lang === "my" ? "ဖုန်းနံပါတ်" : "Phone Number"}</span>
                    </>
                  ) : (
                    <>
                      <Mail className="size-3.5 text-primary" />
                      <span>{lang === "my" ? "အီးမေးလ် လိပ်စာ" : "Email Address"}</span>
                    </>
                  )}
                </label>
                {contactMethod === "phone" ? (
                  <div>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          const clean = username.trim();
                          if (!clean.startsWith("+95")) {
                            const stripped = clean.replace(/^0+/, "");
                            setUsername(stripped ? `+95${stripped}` : "+95");
                          }
                          const el = document.getElementById(
                            "leyar-phone-input",
                          ) as HTMLInputElement | null;
                          el?.focus();
                        }}
                        className="flex h-12 shrink-0 cursor-pointer items-center rounded-2xl border border-input bg-secondary/60 px-4 text-xs font-bold text-primary transition hover:border-primary hover:bg-primary/15 active:scale-95"
                      >
                        MM +95
                      </button>
                      <div className="relative flex-1">
                        <Phone className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                          id="leyar-phone-input"
                          type="tel"
                          required
                          value={username}
                          onChange={(e) => {
                            let val = e.target.value;
                            if (val.startsWith("09")) {
                              val = "+959" + val.slice(2);
                            }
                            setUsername(val);
                          }}
                          className="h-12 w-full rounded-2xl border border-input bg-background pr-4 pl-11 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                      </div>
                    </div>

                    {/* ဖုန်းနံပါတ် လမ်းညွှန်စာသား */}
                    <p className="mt-1.5 text-[11px] font-medium text-muted-foreground">
                      {lang === "my"
                        ? "* +95 သည် 09 အစား ဖြစ်ပါသည် (ဥပမာ - +95979xxxxxxx)"
                        : "* +95 replaces leading 0 (e.g., +95979xxxxxxx)"}
                    </p>
                  </div>
                ) : (
                  <div className="relative">
                    <Mail className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="email"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="h-12 w-full rounded-2xl border border-input bg-background pr-4 pl-11 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                )}
              </div>

              {/* Password */}
              {mode !== "forgot" && (
                <div className={mode === "register" ? "grid gap-4 sm:grid-cols-2" : ""}>
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold">
                      <Lock className="size-3.5 text-primary" />
                      <span>{lang === "my" ? "လျှို့ဝှက်နံပါတ်" : "Password"}</span>
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="h-12 w-full rounded-2xl border border-input bg-background pr-11 pl-11 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute top-1/2 right-3.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                      </button>
                    </div>
                  </div>

                  {mode === "register" && (
                    <div>
                      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold">
                        <KeyRound className="size-3.5 text-primary" />
                        <span>{lang === "my" ? "လျှို့ဝှက်နံပါတ် ထပ်မံရိုက်ပါ" : "Confirm Password"}</span>
                      </label>
                      <div className="relative">
                        <KeyRound className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                          type={showPassword ? "text" : "password"}
                          required
                          value={rePassword}
                          onChange={(e) => setRePassword(e.target.value)}
                          className="h-12 w-full rounded-2xl border border-input bg-background pr-4 pl-11 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Forgot Password Fields (မူလ Design အတိုင်း မှတ်ပုံတင်အမည်နှင့် စကားဝှက်အသစ် ဖြည့်ရန်) */}
              {mode === "forgot" && (
                <>
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold">
                      <User className="size-3.5 text-primary" />
                      <span>{lang === "my" ? "မှတ်ပုံတင်ထားသည့် အမည်" : "Registered Name"}</span>
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="h-12 w-full rounded-2xl border border-input bg-background pr-4 pl-11 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold">
                      <Lock className="size-3.5 text-primary" />
                      <span>{lang === "my" ? "စကားဝှက် အသစ်" : "New Password"}</span>
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
                      <input
                        type={showResetPass ? "text" : "password"}
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="h-12 w-full rounded-2xl border border-input bg-background pr-11 pl-11 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                      />
                      <button
                        type="button"
                        onClick={() => setShowResetPass(!showResetPass)}
                        className="absolute top-1/2 right-3.5 -translate-y-1/2 cursor-pointer text-muted-foreground transition hover:text-foreground"
                      >
                        {showResetPass ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                      </button>
                    </div>
                    {password.trim().length > 0 && password.trim().length < 6 && (
                      <p className="mt-1.5 text-xs font-medium text-emerald-400">
                        {lang === "my"
                          ? `အနည်းဆုံး ၆ လုံးအထက် ထည့်သွင်းပါ (${password.trim().length}/6)`
                          : `Use at least 6 characters (${password.trim().length}/6)`}
                      </p>
                    )}
                  </div>
                </>
              )}

              {/* Address for Register */}
              {mode === "register" && (
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold">
                    <MapPin className="size-3.5 text-primary" />
                    <span>
                      {lang === "my" ? "မြို့နယ် / ကျေးရွာ လိပ်စာ" : "Township / Village Address"}
                    </span>
                  </label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="h-12 w-full rounded-2xl border border-input bg-background pr-4 pl-11 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>
              )}

              <Button
                type="submit"
                disabled={loading}
                className={`mt-2 h-12 w-full cursor-pointer rounded-2xl text-sm font-extrabold shadow-md ${portalConfig.accentBtn}`}
              >
                {loading
                  ? "..."
                  : mode === "forgot"
                    ? lang === "my"
                      ? "စကားဝှက် အသစ်ပြောင်းမည်"
                      : "Update Password"
                    : mode === "register"
                      ? lang === "my"
                        ? "အကောင့်ဖွင့်မည်"
                        : "Create Account"
                      : lang === "my"
                        ? "အကောင့်သို့ ဝင်မည်"
                        : "Sign In"}
              </Button>
            </form>
          ) : (
            /* ================= ၂။ ပွဲရုံကိုယ်စားလှယ် (သို့) စာရင်းကိုင် သီးသန့် FORM ================= */
            <form onSubmit={handleStaffSubmit} className="space-y-4">
              {mode === "register" && (
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold">
                    <PortalIcon className="size-3.5 text-primary" />
                    <span>
                      {portal === "accountant"
                        ? lang === "my"
                          ? "စာရင်းကိုင် အမည်"
                          : "Accountant Name"
                        : lang === "my"
                          ? "ပွဲရုံ / ကိုယ်စားလှယ် အမည်"
                          : "Broker / Shop Name"}
                    </span>
                  </label>
                  <div className="relative">
                    <PortalIcon className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="h-12 w-full rounded-2xl border border-input bg-background pr-4 pl-11 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold">
                  <Mail className="size-3.5 text-primary" />
                  <span>Gmail Address</span>
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="email"
                    required
                    value={staffEmail}
                    onChange={(e) => setStaffEmail(e.target.value)}
                    className="h-12 w-full rounded-2xl border border-input bg-background pr-4 pl-11 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold">
                  <Lock className="size-3.5 text-primary" />
                  <span>Password</span>
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={staffPassword}
                    onChange={(e) => setStaffPassword(e.target.value)}
                    className="h-12 w-full rounded-2xl border border-input bg-background pr-11 pl-11 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute top-1/2 right-3.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              {mode === "register" && portal === "broker" && (
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold">
                    <MapPin className="size-3.5 text-primary" />
                    <span>{lang === "my" ? "ပွဲရုံ တည်နေရာ လိပ်စာ" : "Broker Office Address"}</span>
                  </label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="h-12 w-full rounded-2xl border border-input bg-background pr-4 pl-11 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>
              )}

              <Button
                type="submit"
                disabled={loading}
                className={`mt-2 h-12 w-full cursor-pointer rounded-2xl text-sm font-extrabold shadow-md ${portalConfig.accentBtn}`}
              >
                {loading
                  ? "..."
                  : mode === "register"
                    ? lang === "my"
                      ? "အကောင့် ဖွင့်မည်"
                      : "Register Account"
                    : lang === "my"
                      ? "အကောင့်ဖြင့် ဝင်မည်"
                      : "Sign In"}
              </Button>
            </form>
          )}

          {/* Mode Switch Links */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-5 text-xs">
            {mode === "login" ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setError("");
                    setInfoMsg("");
                  }}
                  className="cursor-pointer font-bold text-primary hover:underline"
                >
                  {lang === "my" ? "အကောင့်မရှိသေးပါက အသစ်ဖွင့်ရန် →" : "Create new account →"}
                </button>
                {portal === "user" && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode("forgot");
                      setError("");
                      setInfoMsg("");
                    }}
                    className="cursor-pointer font-semibold text-primary hover:underline"
                  >
                    {lang === "my" ? "Password မေ့နေပါသလား?" : "Forgot password?"}
                  </button>
                )}
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError("");
                  setInfoMsg("");
                }}
                className="cursor-pointer font-bold text-primary hover:underline"
              >
                {lang === "my" ? "← အကောင့်ရှိပြီးသားဖြစ်ပါက ပြန်ဝင်ရန်" : "← Back to Sign In"}
              </button>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

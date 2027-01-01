import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import { useLang } from "@/lib/i18n";
import { API_BASE } from "../lib/api";

import { useAuth } from "@/lib/auth";
import {
  CheckCircle2,
  Lock,
  LogOut,
  PackageCheck,
  Printer,
  RotateCcw,
  Trash2,
  ShieldCheck,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  MapPinned,
  Palette,
  ImagePlus,
  Sparkles,
  Save,
  TrendingUp,
  Sprout,
  ShoppingBag,
  ClipboardList,
  PlusCircle,
  SlidersHorizontal,
  Tag,
  Globe,
  Layers,
  Scale,
  Banknote,
  Phone,
  MapPin,
  Hash,
  User,
  Star,
} from "lucide-react";

import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/admin")({
  component: AdminDashboard,
});

type TickerItem = {
  id: number;
  name: { en: string; my: string };
  buyPrice: number;
  buyChange: number;
  sellPrice: number;
  sellChange: number;
  unit: string;
};

type AdminListing = {
  id: string;
  crop: string;
  title?: { en: string; my: string };
  price: number;
  qty: number;
  unit: string;
  location: { en: string; my: string };
  seller: { en: string; my: string };
  phone: string;
  status: "active" | "sold";
  date: string;
};

type AdminProduct = {
  dbId: number;
  id: string;
  name: { en: string; my: string };
  category: string;
  price: number;
  change: number;
  unit: { en: string; my: string };
  inStock: boolean;
};

type OrderItem = {
  id: string;
  nameMy: string;
  nameEn: string;
  qty: number;
  price: number;
};

type AdminOrder = {
  id: number;
  customerName: string;
  phone: string;
  address: string;
  orderChannel?: string | undefined;
  paymentMethod?: string | undefined;
  transactionId?: string | undefined;
  paymentSlipUrl?: string | undefined;
  paymentStatus?: string | undefined;
  items: OrderItem[];
  totalAmount: number;
  status: "pending" | "completed";
  createdAt: string;
  soldBy?: string;
  discount?: number;
};

type AdminUserRecord = {
  id: number;
  fullName: string;
  account: string;
  address: string;
  role: "user" | "broker" | "accountant" | string;
  createdAt?: string | null;
};

function AdminDashboard() {
  const { isAdmin, adminPassword, isAuthReady, loginAdmin, logoutAdmin } = useAuth();
  // Browser Tab အသစ်ဖွင့်တိုင်း Admin Password မဖြစ်မနေ ပြန်တောင်းရန်
  useEffect(() => {
    if (isAuthReady && isAdmin && !sessionStorage.getItem("leyar_admin_tab_verified")) {
      logoutAdmin();
    }
  }, [isAuthReady, isAdmin, logoutAdmin]);

  const { lang } = useLang();

  const [usernameInput, setUsernameInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");

  const [settingsSubTab, setSettingsSubTab] = useState<
    "locations" | "appearance" | "brokers" | "payments" | "discount"
  >("locations");

  const [allowedBrokers, setAllowedBrokers] = useState<string[]>(["broker@gmail.com"]);
  const [newBrokerEmail, setNewBrokerEmail] = useState("");
  const [allowedAccountants, setAllowedAccountants] = useState<string[]>([]);
  const [newAccountantEmail, setNewAccountantEmail] = useState("");
  const [maxStaffDiscountPct, setMaxStaffDiscountPct] = useState<string>("10");
  const [autoMinAmount, setAutoMinAmount] = useState<string>("500000");
  const [autoDiscountPct, setAutoDiscountPct] = useState<string>("5");

  const [paymentAccounts, setPaymentAccounts] = useState<any[]>([
    {
      id: "KPAY",
      label: "KBZPay",
      accountName: "Lèyar Market",
      accountPhone: "09 790 001 111",
      qrImage: "",
      logoImage: "/payments/kpay.png",
      color: "bg-[#0054A6] text-white border-[#0054A6]",
      badgeText: "KBZ",
      badgeBg: "bg-[#0054A6] text-white",
    },
    {
      id: "WAVEPAY",
      label: "WavePay",
      accountName: "Lèyar Market",
      accountPhone: "09 790 001 111",
      qrImage: "",
      logoImage: "/payments/wavepay.png",
      color: "bg-[#FFD200] text-zinc-950 border-[#FFD200]",
      badgeText: "Wave",
      badgeBg: "bg-[#FFD200] text-zinc-950",
    },
    {
      id: "AYAPAY",
      label: "AYA Pay",
      accountName: "Lèyar Market",
      accountPhone: "09 790 001 111",
      qrImage: "",
      logoImage: "/payments/ayapay.png",
      color: "bg-[#D9232E] text-white border-[#D9232E]",
      badgeText: "AYA",
      badgeBg: "bg-[#D9232E] text-white",
    },
    {
      id: "CBPAY",
      label: "CB Pay",
      accountName: "Lèyar Market",
      accountPhone: "09 790 001 111",
      qrImage: "",
      logoImage: "/payments/cbpay.png",
      color: "bg-[#007A33] text-white border-[#007A33]",
      badgeText: "CB",
      badgeBg: "bg-[#007A33] text-white",
    },
  ]);

  const [loginBg, setLoginBg] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("leyar_admin_login_bg") || "";
    }
    return "";
  });

  const [loginLogo, setLoginLogo] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("leyar_admin_login_logo") || "";
    }
    return "";
  });
  const [bgFile, setBgFile] = useState<File | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);

  useEffect(() => {
    fetch(`${API_BASE}/api/shop-info?t=${Date.now()}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        const bg = d.loginBg || "/crop/seasame-black.jpg";
        setLoginBg(bg);
        localStorage.setItem("leyar_admin_login_bg", bg);

        const logo = d.loginLogo || "";
        setLoginLogo(logo);
        localStorage.setItem("leyar_admin_login_logo", logo);

        if (Array.isArray(d.allowedBrokers)) {
          setAllowedBrokers(d.allowedBrokers);
        }
        if (Array.isArray(d.allowedAccountants)) {
          setAllowedAccountants(d.allowedAccountants);
        }
        if (Array.isArray(d.paymentAccounts) && d.paymentAccounts.length > 0) {
          setPaymentAccounts(d.paymentAccounts);
        }
        if (d.maxStaffDiscountPct !== undefined) {
          setMaxStaffDiscountPct(String(d.maxStaffDiscountPct));
        }
        if (d.autoMinAmount !== undefined) {
          setAutoMinAmount(String(d.autoMinAmount));
        }
        if (d.autoDiscountPct !== undefined) {
          setAutoDiscountPct(String(d.autoDiscountPct));
        }
      })
      .catch(() => {
        setLoginBg((prev) => prev || "/crop/seasame-black.jpg");
      });
  }, []);

  const handleSaveLoginTheme = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg("");
    try {
      let finalBg = loginBg;
      let finalLogo = loginLogo;

      if (bgFile) {
        const fd = new FormData();
        fd.append("image", bgFile);
        const up = await fetch("https://leyar-market-api.onrender.com/api/upload", {
          method: "POST",
          body: fd,
        });
        const d = await up.json();
        if (up.ok && d.success) finalBg = d.imagePath;
      }

      if (logoFile) {
        const fd = new FormData();
        fd.append("image", logoFile);
        const up = await fetch("https://leyar-market-api.onrender.com/api/upload", {
          method: "POST",
          body: fd,
        });
        const d = await up.json();
        if (up.ok && d.success) finalLogo = d.imagePath;
      }

      const res = await fetch("https://leyar-market-api.onrender.com/api/shop-info/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ loginBg: finalBg, loginLogo: finalLogo, password: adminPassword }),
      });

      if (res.ok) {
        setLoginBg(finalBg);
        setLoginLogo(finalLogo);
        localStorage.setItem("leyar_admin_login_bg", finalBg);
        localStorage.setItem("leyar_admin_login_logo", finalLogo);
        setBgFile(null);
        setLogoFile(null);
        setMsg("✨ Login နောက်ခံပုံနှင့် Logo အသစ် သိမ်းဆည်းပြီးပါပြီ!");
      }
    } catch {
      setMsg("⚠️ သိမ်းဆည်း၍ မရပါ");
    }
    setLoading(false);
  };
  const [tab, setTab] = useState<
    | "prices"
    | "listings"
    | "add-listing"
    | "products"
    | "add-product"
    | "orders"
    | "daily-report"
    | "users"
    | "settings"
    | "feedback"
  >("prices");

  const [reportDate, setReportDate] = useState<string>(() => {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - offset).toISOString().split("T")[0] ?? "";
  });

  const [reportSearch, setReportSearch] = useState("");

  const [registeredUsers, setRegisteredUsers] = useState<AdminUserRecord[]>([]);
  const [userRoleFilter, setUserRoleFilter] = useState<"all" | "user" | "broker" | "accountant">(
    "all",
  );
  const [userSearch, setUserSearch] = useState("");

  const [items, setItems] = useState<TickerItem[]>([]);
  const [buyPrices, setBuyPrices] = useState<Record<number, string>>({});
  const [sellPrices, setSellPrices] = useState<Record<number, string>>({});

  const [listings, setListings] = useState<AdminListing[]>([]);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [productPrices, setProductPrices] = useState<Record<number, string>>({});
  const [productStock, setProductStock] = useState<Record<number, boolean>>({});
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [brokerReviews, setBrokerReviews] = useState<any[]>([]);

  type BranchItem = {
    id: string;
    cityMy: string;
    cityEn: string;
    addressMy: string;
    addressEn: string;
    phone: string;
    hoursMy: string;
    hoursEn: string;
    mapQuery: string;
  };

  const [branches, setBranches] = useState<BranchItem[]>([]);
  const [editingIdx, setEditingIdx] = useState(0);

  const fetchShopInfo = async () => {
    const res = await fetch("https://leyar-market-api.onrender.com/api/shop-info");
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.branches)) {
        setBranches(data.branches);
        setEditingIdx(0);
      }
      if (Array.isArray(data.allowedAccountants)) {
        setAllowedAccountants(data.allowedAccountants);
      }
      if (Array.isArray(data.paymentAccounts) && data.paymentAccounts.length > 0) {
        setPaymentAccounts(data.paymentAccounts);
      }
    }
  };

  // <--- ဒီနေရာမှာ ကပ်ထည့်ပါ --->
  const handleAddBrokerEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newBrokerEmail.trim().toLowerCase();
    if (!clean.endsWith("@gmail.com")) {
      setMsg("⚠️ @gmail.com လိပ်စာ အမှန်သာ ထည့်သွင်းပါ");
      return;
    }
    if (allowedBrokers.includes(clean)) {
      setMsg("⚠️ ဤ Gmail စာရင်းထဲတွင် ရှိပြီးသား ဖြစ်ပါသည်");
      return;
    }
    const updatedList = [...allowedBrokers, clean];
    setLoading(true);
    try {
      const res = await fetch("https://leyar-market-api.onrender.com/api/shop-info/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ allowedBrokers: updatedList, password: adminPassword }),
      });
      if (res.ok) {
        setAllowedBrokers(updatedList);
        setNewBrokerEmail("");
        setMsg("✅ ပွဲရုံကိုယ်စားလှယ် Gmail အသစ် ခွင့်ပြုလိုက်ပါပြီ");
      }
    } catch {}
    setLoading(false);
  };

  const handleRemoveBrokerEmail = async (emailToRemove: string) => {
    const updatedList = allowedBrokers.filter((e) => e !== emailToRemove);
    setLoading(true);
    try {
      const res = await fetch("https://leyar-market-api.onrender.com/api/shop-info/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ allowedBrokers: updatedList, password: adminPassword }),
      });
      if (res.ok) {
        setAllowedBrokers(updatedList);
        setMsg("🗑️ ပွဲရုံကိုယ်စားလှယ် Gmail ခွင့်ပြုချက်ကို ဖယ်ရှားလိုက်ပါပြီ");
      }
    } catch {}
    setLoading(false);
  };
  const handleAddAccountantEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newAccountantEmail.trim().toLowerCase();
    if (!clean.endsWith("@gmail.com")) {
      setMsg("⚠️ @gmail.com လိပ်စာ အမှန်သာ ထည့်သွင်းပါ");
      return;
    }
    if (allowedAccountants.includes(clean)) {
      setMsg("⚠️ ဤ Gmail စာရင်းထဲတွင် ရှိပြီးသား ဖြစ်ပါသည်");
      return;
    }
    const updatedList = [...allowedAccountants, clean];
    setLoading(true);
    try {
      const res = await fetch("https://leyar-market-api.onrender.com/api/shop-info/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ allowedAccountants: updatedList, password: adminPassword }),
      });
      if (res.ok) {
        setAllowedAccountants(updatedList);
        setNewAccountantEmail("");
        setMsg("✅ စာရင်းကိုင် (Accountant) Gmail အသစ် ခွင့်ပြုလိုက်ပါပြီ");
      }
    } catch {}
    setLoading(false);
  };

  const handleRemoveAccountantEmail = async (emailToRemove: string) => {
    const updatedList = allowedAccountants.filter((e) => e !== emailToRemove);
    setLoading(true);
    try {
      const res = await fetch("https://leyar-market-api.onrender.com/api/shop-info/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ allowedAccountants: updatedList, password: adminPassword }),
      });
      if (res.ok) {
        setAllowedAccountants(updatedList);
        setMsg("✅ စာရင်းကိုင် Gmail ကို စာရင်းမှ ဖယ်ရှားပြီးပါပြီ");
      }
    } catch {}
    setLoading(false);
  };

  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const handleUploadQrImage = async (payId: string, file?: File) => {
    if (!file) return;
    setLoading(true);
    setMsg("");
    try {
      const compressedBase64: string = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement("canvas");
            const maxSize = 320;
            let width = img.width;
            let height = img.height;
            if (width > height && width > maxSize) {
              height = Math.round((height * maxSize) / width);
              width = maxSize;
            } else if (height > maxSize) {
              width = Math.round((width * maxSize) / height);
              height = maxSize;
            }
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext("2d");
            ctx?.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL("image/jpeg", 0.8));
          };
          img.onerror = () => reject(new Error("ပုံဖတ်၍ မရပါ"));
          img.src = String(e.target?.result || "");
        };
        reader.onerror = () => reject(new Error("ဖိုင်ဖတ်၍ မရပါ"));
        reader.readAsDataURL(file);
      });

      const nextAccounts = paymentAccounts.map((p) =>
        p.id === payId ? { ...p, qrImage: compressedBase64 } : p,
      );
      setPaymentAccounts(nextAccounts);

      const res = await fetch(`${API_BASE}/api/shop-info/update`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentAccounts: nextAccounts, password: adminPassword }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success !== false) {
        setMsg(`✅ ${payId} QR Code ပုံ သိမ်းဆည်းပြီးပါပြီ`);
      } else {
        setMsg(`❌ ${data.message || `Error (${res.status}): သိမ်းဆည်း၍ မရပါ`}`);
      }
    } catch {
      setMsg("❌ Server နှင့် ချိတ်ဆက်၍ မရပါ");
    }
    setLoading(false);
  };

  const handleSavePaymentAccounts = async () => {
    setLoading(true);
    setMsg("");
    try {
      const res = await fetch(`${API_BASE}/api/shop-info/update`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentAccounts, password: adminPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success !== false) {
        setMsg("✅ ငွေပေးချေမှု အကောင့်အချက်အလက်များ သိမ်းဆည်းပြီးပါပြီ");
      } else {
        setMsg(`❌ ${data.message || `Error (${res.status}): သိမ်းဆည်း၍ မရပါ`}`);
      }
    } catch {
      setMsg("❌ Server နှင့် ချိတ်ဆက်၍ မရပါ (Internet သို့မဟုတ် Server စစ်ဆေးပါ)");
    }
    setLoading(false);
  };

  const handleSaveShopInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg("");
    try {
      const normalizedBranches = branches.map((branch) => ({
        ...branch,
        cityMy: branch.cityMy.trim(),
        cityEn: branch.cityEn.trim(),
        addressMy: branch.addressMy.trim(),
        addressEn: branch.addressEn.trim(),
        phone: branch.phone.trim(),
        hoursMy: branch.hoursMy.trim(),
        hoursEn: branch.hoursEn.trim(),
        mapQuery: branch.mapQuery.trim(),
      }));
      const invalidBranch = normalizedBranches.find(
        (branch) => !branch.cityMy || !branch.addressMy || !branch.phone || !branch.hoursMy,
      );

      if (invalidBranch) {
        setMsg("❌ မြို့အမည်၊ လိပ်စာ၊ ဖုန်းနံပါတ်၊ ဖွင့်ချိန်နှင့် Google Map နေရာ ဖြည့်ပါ");
        setLoading(false);
        return;
      }

      const res = await fetch(`${API_BASE}/api/shop-info/update`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ branches: normalizedBranches, password: adminPassword }),
      });
      if (res.ok) {
        setBranches(normalizedBranches);
        setMsg("✅ ဆိုင်ခွဲများနှင့် Google Map တည်နေရာများ သိမ်းဆည်းပြီးပါပြီ!");
      } else {
        setMsg("❌ သိမ်းဆည်း၍ မရပါ");
      }
    } catch {
      setMsg("⚠️ Backend Server ချိတ်ဆက်မှု ပြတ်တောက်နေပါသည်");
    }
    setLoading(false);
  };

  const updateBranchField = (idx: number, field: keyof BranchItem, val: string) => {
    setBranches((prev) => prev.map((b, i) => (i === idx ? { ...b, [field]: val } : b)));
  };

  const addNewBranch = () => {
    setBranches((prev) => [
      ...prev,
      {
        id: "branch-" + Date.now(),
        cityMy: "",
        cityEn: "",
        addressMy: "",
        addressEn: "",
        phone: "09 ",
        hoursMy: "နေ့စဉ် နံနက် ၈:၀၀ မှ ညနေ ၆:၀၀ ထိ",
        hoursEn: "Daily 8:00 AM – 6:00 PM",
        mapQuery: "",
      },
    ]);
  };

  const editingBranch = branches[editingIdx];
  const editingMapQuery =
    editingBranch?.mapQuery?.trim() ||
    editingBranch?.addressEn?.trim() ||
    editingBranch?.addressMy?.trim() ||
    "Myanmar";
  const editingMapEmbedUrl =
    "https://" +
    "https://google.com" +
    encodeURIComponent(editingMapQuery) +
    "&t=&z=15&ie=UTF8&iwloc=&output=embed";

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");

    if (usernameInput.trim() !== "admin") {
      setAuthError("🚫 Admin Username မှားယွင်းနေပါသည်!");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: usernameInput.trim(),
          password: passwordInput,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        loginAdmin(passwordInput);
        if (res.ok && data.success) {
          sessionStorage.setItem("leyar_admin_tab_verified", "1");
          loginAdmin(passwordInput);
          setUsernameInput("");
          setPasswordInput("");
        }

        setUsernameInput("");
        setPasswordInput("");
      } else {
        setAuthError(data.message || "🚫 Password မှားယွင်းနေပါသည်!");
      }
    } catch {
      setAuthError("⚡ Backend Server ပိတ်နေပါသည်။ node server.js ကို အရင်ဖွင့်ပါ။");
    }
    setLoading(false);
  };

  const handleLogout = () => {
    sessionStorage.removeItem("leyar_admin_tab_verified");
    logoutAdmin(); // AuthContext မှ ရှင်းထုတ်မည်

    setPasswordInput("");
  };

  const fetchPrices = async () => {
    const res = await fetch("https://leyar-market-api.onrender.com/api/ticker");
    const data = await res.json();
    setItems(data);
    const bMap: Record<number, string> = {};
    const sMap: Record<number, string> = {};
    data.forEach((item: TickerItem) => {
      bMap[item.id] = String(item.buyPrice);
      sMap[item.id] = String(item.sellPrice);
    });
    setBuyPrices(bMap);
    setSellPrices(sMap);
  };

  const fetchListings = async () => {
    const res = await fetch("https://leyar-market-api.onrender.com/api/listings?all=1");
    const data = await res.json();
    setListings(data);
  };

  const fetchProducts = async () => {
    const apiBase =
      window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
        ? "http://localhost:5000"
        : "https://leyar-market-api.onrender.com";
    const res = await fetch(`${apiBase}/api/products`);
    const data = await res.json();
    setProducts(data);
    const priceMap: Record<number, string> = {};
    const stockMap: Record<number, boolean> = {};
    data.forEach((p: AdminProduct) => {
      priceMap[p.dbId] = String(p.price);
      stockMap[p.dbId] = p.inStock;
    });
    setProductPrices(priceMap);
    setProductStock(stockMap);
  };

  const fetchOrders = async (pass = adminPassword) => {
    const res = await fetch(`${API_BASE}/api/orders/list`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: pass }),
    });
    if (res.ok) {
      const data = await res.json();
      setOrders(data);
    }
  };

  const fetchUsers = async (pass = adminPassword) => {
    const apiBase =
      window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
        ? "http://localhost:5000"
        : "https://leyar-market-api.onrender.com";
    const res = await fetch(`${apiBase}/api/admin/users/list`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: pass }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success && Array.isArray(data.users)) {
        setRegisteredUsers(data.users);
      }
    }
  };

  const handleDeleteUser = async (userItem: AdminUserRecord) => {
    if (!window.confirm(`"${userItem.fullName}" (${userItem.account}) အကောင့်ကို ဖျက်ရန် သေချာပါသလား?`))
      return;
    setLoading(true);
    setMsg("");
    try {
      const res = await fetch("https://leyar-market-api.onrender.com/api/admin/users/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: userItem.id, password: adminPassword }),
      });
      if (res.ok) {
        setMsg("🗑️ အသုံးပြုသူ အကောင့်စာရင်းမှ ဖယ်ရှားပြီးပါပြီ!");
        await fetchUsers();
      } else {
        setMsg("❌ ခွင့်ပြုချက် မရှိပါ။");
      }
    } catch {
      setMsg("⚠️ Backend Server ချိတ်ဆက်မှု ပြတ်တောက်နေပါသည်။");
    }
    setLoading(false);
  };

  const [resetTargetUser, setResetTargetUser] = useState<AdminUserRecord | null>(null);
  const [resetNewPass, setResetNewPass] = useState("");

  const handleAdminResetUserPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTargetUser) return;
    if (resetNewPass.trim().length < 6) {
      setMsg("❌ လုံခြုံရေးအတွက် Password အနည်းဆုံး ၆ လုံး ထည့်သွင်းပါ။");
      return;
    }
    setLoading(true);
    setMsg("");
    try {
      const apiBase =
        window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
          ? "http://localhost:5000"
          : "https://leyar-market-api.onrender.com";

      const res = await fetch(`${apiBase}/api/admin/users/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: resetTargetUser.id,
          newPassword: resetNewPass.trim(),
          password: adminPassword,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMsg(`🔑 "${resetTargetUser.fullName}" အတွက် Password အသစ် ပြောင်းလဲပြီးပါပြီ!`);
        setResetTargetUser(null);
        setResetNewPass("");
      } else {
        setMsg(`❌ ${data.message || "Password ပြောင်းလဲ၍ မရပါ။"}`);
      }
    } catch {
      setMsg("⚠️ Backend Server ချိတ်ဆက်မှု ပြတ်တောက်နေပါသည်။");
    }
    setLoading(false);
  };

  useEffect(() => {
    if (!isAdmin || !adminPassword) return;
    Promise.all([
      fetchPrices(),
      fetchListings(),
      fetchProducts(),
      fetchOrders(adminPassword),
      fetchUsers(adminPassword),
    ]).catch(() => {
      setMsg("⚠️ Backend Server ပိတ်နေပါသည်။");
    });
  }, [isAdmin, adminPassword]);

  const handleUpdatePrice = async (id: number) => {
    setLoading(true);
    setMsg("");
    try {
      const res = await fetch("https://leyar-market-api.onrender.com/api/ticker/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          newBuyPrice: Number(buyPrices[id]),
          newSellPrice: Number(sellPrices[id]),
          password: adminPassword,
        }),
      });
      if (res.ok) {
        setMsg("✅ ဝယ်ဈေးနှင့် ရောင်းဈေး အောင်မြင်စွာ ပြောင်းလဲပြီးပါပြီ!");
        await fetchPrices();
      } else {
        setMsg("❌ ခွင့်ပြုချက် မရှိပါ။ ပြန်လည် Login ဝင်ပေးပါ။");
      }
    } catch {
      setMsg("⚠️ Backend Server ချိတ်ဆက်မှု ပြတ်တောက်နေပါသည်။");
    }
    setLoading(false);
  };

  const handleToggleListingStatus = async (item: AdminListing) => {
    setLoading(true);
    setMsg("");
    const nextStatus = item.status === "sold" ? "active" : "sold";
    try {
      const res = await fetch("https://leyar-market-api.onrender.com/api/listings/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: item.id,
          status: nextStatus,
          password: adminPassword,
        }),
      });
      if (res.ok) {
        setMsg(
          nextStatus === "sold"
            ? "✅ ရောင်းပြီး (sold) အဖြစ် ပြောင်းလဲပြီးပါပြီ (/market မှ ဖယ်ရှားပြီး)!"
            : "✅ ပြန်လည် ရောင်းချရန် (active) ဖွင့်ပေးပြီးပါပြီ!",
        );
        await fetchListings();
      } else {
        setMsg("❌ ခွင့်ပြုချက် မရှိပါ။ ပြန်လည် Login ဝင်ပေးပါ။");
      }
    } catch {
      setMsg("⚠️ Backend Server ချိတ်ဆက်မှု ပြတ်တောက်နေပါသည်။");
    }
    setLoading(false);
  };

  const handleDeleteListing = async (id: string) => {
    setLoading(true);
    setMsg("");
    try {
      const res = await fetch("https://leyar-market-api.onrender.com/api/listings/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, password: adminPassword }),
      });
      if (res.ok) {
        setMsg("🗑️ စာရင်းကို SQL Server မှ အပြီးတိုင် ဖျက်ပြီးပါပြီ!");
        await fetchListings();
      } else {
        setMsg("❌ ခွင့်ပြုချက် မရှိပါ။ ပြန်လည် Login ဝင်ပေးပါ။");
      }
    } catch {
      setMsg("⚠️ Backend Server ချိတ်ဆက်မှု ပြတ်တောက်နေပါသည်။");
    }
    setLoading(false);
  };

  const handleAddListing = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg("");
    try {
      let imageUrl = "";
      if (listingImageFile) {
        const fd = new FormData();
        fd.append("image", listingImageFile);
        const upRes = await fetch("https://leyar-market-api.onrender.com/api/upload", {
          method: "POST",
          body: fd,
        });
        const upData = await upRes.json();
        if (
          !upRes.ok ||
          !upData.success ||
          typeof upData.imagePath !== "string" ||
          !upData.imagePath.trim()
        ) {
          setMsg(
            upData.message ||
              (lang === "my" ? "❌ သီးနှံပုံ တင်မရပါ။ ထပ်မံကြိုးစားပါ။" : "Could not upload the crop image."),
          );
          return;
        }
        imageUrl = upData.imagePath;
      }

      const cropSlug =
        newListing.titleEn.trim().toLowerCase().replace(/\s+/g, "-") || `crop-${Date.now()}`;

      const res = await fetch("https://leyar-market-api.onrender.com/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          crop: cropSlug,
          title: {
            my: newListing.titleMy.trim(),
            en: newListing.titleEn.trim() || newListing.titleMy.trim(),
          },
          price: Number(newListing.price),
          qty: Number(newListing.qty),
          unit: newListing.unit,
          location: { en: newListing.location.trim(), my: newListing.location.trim() },
          seller: { en: newListing.seller.trim(), my: newListing.seller.trim() },
          phone: newListing.phone.trim(),
          image: imageUrl,
        }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setMsg(
          lang === "my"
            ? "✅ သီးနှံအသစ်ကို Crop Market ထဲသို့ အောင်မြင်စွာ တင်ပြီးပါပြီ!"
            : "✅ New crop listing published to Crop Market!",
        );
        setNewListing({
          titleMy: "",
          titleEn: "",
          price: "",
          qty: "",
          unit: "viss",
          location: "မိတ္ထီလာ",
          seller: "Admin",
          phone: "",
        });
        setListingImageFile(null);
        if (listingImageInputRef.current) listingImageInputRef.current.value = "";
        await fetchListings();
      } else {
        setMsg(
          data.message ||
            data.error ||
            (lang === "my"
              ? "❌ သီးနှံအသစ် တင်မရပါ။ အချက်အလက်များကို စစ်ဆေးပါ။"
              : "Could not publish the crop listing."),
        );
      }
    } catch {
      setMsg("⚠️ Backend Server ချိတ်ဆက်မှု ပြတ်တောက်နေပါသည်။");
    } finally {
      setLoading(false);
    }
  };

  const unitPresets = [
    { my: "၅၀ ကီလို တစ်အိတ်", en: "50kg bag" },
    { my: "၂၅ ကီလို တစ်အိတ်", en: "25kg bag" },
    { my: "တစ်တင်း", en: "basket" },
    { my: "တစ်ပိဿာ", en: "viss" },
    { my: "တစ်ပုလင်း (၁ လီတာ)", en: "1L bottle" },
    { my: "၅၀၀ ဂရမ် တစ်ထုပ်", en: "500g pack" },
    { my: "တစ်ခု / တစ်လုံး", en: "piece" },
  ];

  const [newProd, setNewProd] = useState({
    nameMy: "",
    nameEn: "",
    category: "fertilizer",
    price: "",
    unitMy: "",
    unitEn: "",
    imagePath: "",
    barcode: "",
    stock: "50",
    description: "",
    usageGuide: "",
  });

  // Excel / CSV Bulk Upload အတွက် State များ
  const [bulkItems, setBulkItems] = useState<any[]>([]);
  const [bulkModalOpen, setBulkModalOpen] = useState(false);

  const [newListing, setNewListing] = useState({
    titleMy: "",
    titleEn: "",
    price: "",
    qty: "",
    unit: "viss",
    location: "မိတ္ထီလာ",
    seller: "Admin",
    phone: "",
  });
  const [listingImageFile, setListingImageFile] = useState<File | null>(null);
  const listingImageInputRef = useRef<HTMLInputElement>(null);

  const [imageFile, setImageFile] = useState<File | null>(null);

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg("");
    try {
      let uploadedPath = newProd.imagePath || "/crop_medicine/urea.jpg";

      if (imageFile) {
        const formData = new FormData();
        formData.append("image", imageFile);
        const upRes = await fetch("https://leyar-market-api.onrender.com/api/upload", {
          method: "POST",
          body: formData,
        });
        const upData = await upRes.json();
        if (upRes.ok && upData.success) {
          uploadedPath = upData.imagePath;
        }
      }

      const apiBase =
        window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
          ? "http://localhost:5000"
          : "https://leyar-market-api.onrender.com";

      const res = await fetch(`${apiBase}/api/products/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...newProd, imagePath: uploadedPath, password: adminPassword }),
      });
      if (res.ok) {
        setMsg("✅ ပစ္စည်းအသစ်နှင့် အသေးစိတ်အညွှန်းကို အောင်မြင်စွာ သိမ်းပြီးပါပြီ!");
        setNewProd({
          nameMy: "",
          nameEn: "",
          category: "fertilizer",
          price: "",
          unitMy: "",
          unitEn: "",
          imagePath: "",
          barcode: "",
          stock: "50",
          description: "",
          usageGuide: "",
        });
        setImageFile(null);
        await fetchProducts();
      } else {
        setMsg("❌ ပစ္စည်းအသစ် ထည့်သွင်း၍ မရပါ။");
      }
    } catch {
      setMsg("⚠️ Backend Server ချိတ်ဆက်မှု ပြတ်တောက်နေပါသည်။");
    }
    setLoading(false);
  };

  // 1. နမူနာ Excel/CSV Template ဒေါင်းလုဒ်ဆွဲရန်
  const handleDownloadCSVTemplate = () => {
    const headers = [
      "nameMy",
      "nameEn",
      "category",
      "price",
      "stock",
      "unitMy",
      "unitEn",
      "barcode",
      "description",
      "usageGuide",
    ];
    const sampleRows = [
      [
        "ဆိုက်ပါမီသရင် ၁၀% (၅၀၀ စီစီ)",
        "Cypermethrin 10% 500cc",
        "insecticide",
        "18500",
        "50",
        "ဘူး",
        "bottle",
        "",
        "ပင်စည်ထိုးပိုးနှင့် ရွက်စားပိုးများကို အမြန်ဆုံး နှိမ်နင်းနိုင်သော ပိုးသတ်ဆေး",
        "ရေ ၂၀ လီတာပုံး တစ်ပုံးလျှင် ဆေး ၃၀-၄၀ စီစီ နှုန်းဖြင့် ဖျန်းပါ",
      ],
      [
        "ယူရီးယား ပုလဲမြေဩဇာ (၅၀ ကီလို)",
        "Urea 46% 50kg",
        "fertilizer",
        "115000",
        "100",
        "အိတ်",
        "bag",
        "8850001001",
        "နိုက်ထရိုဂျင် (46%) အပြည့်အဝ ပါဝင်သော ပုလဲဓာတ်မြေဩဇာ",
        "တစ်ဧကလျှင် ၁ အိတ်မှ ၁.၅ အိတ်နှုန်း ကြဲပက်အသုံးပြုပါ",
      ],
    ];

    const csvContent =
      "\uFEFF" +
      [headers.join(","), ...sampleRows.map((r) => r.map((v) => `"${v}"`).join(","))].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "leyar_market_products_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  // 2. Excel (CSV) ဖိုင် ရွေးချယ်ဖတ်ရှုရန် (Header မည်သို့ပင်ရှိစေကာမူ အမြဲဖတ်နိုင်ရန် ပြင်ဆင်ပြီး)
  const handleCSVFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = String(event.target?.result || "");
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((line) => line !== "");

      if (lines.length === 0) {
        setMsg("❌ CSV ဖိုင်ထဲတွင် စာသား မပါဝင်ပါ။");
        return;
      }

      const parseCSVLine = (line: string) => {
        const result: string[] = [];
        let cur = "";
        let inQuotes = false;
        for (let i = 0; i < line.length; i++) {
          const ch = line[i];
          if (ch === '"') {
            inQuotes = !inQuotes;
          } else if (ch === "," && !inQuotes) {
            result.push(cur.trim());
            cur = "";
          } else {
            cur += ch;
          }
        }
        result.push(cur.trim());
        return result;
      };

      const firstCols = parseCSVLine(lines[0] || "").map((h) => h.replace(/^\uFEFF/, "").trim());

      // ပထမစာကြောင်းသည် Header ဟုတ်/မဟုတ် စစ်ဆေးခြင်း
      const isHeader =
        firstCols[0]?.toLowerCase().includes("name") || firstCols[2]?.toLowerCase().includes("cat");

      const dataLines = isHeader ? lines.slice(1) : lines;
      const headers = isHeader
        ? firstCols
        : [
            "nameMy",
            "nameEn",
            "category",
            "price",
            "stock",
            "unitMy",
            "unitEn",
            "barcode",
            "description",
            "usageGuide",
          ];

      const parsed = dataLines
        .map((line) => {
          const cols = parseCSVLine(line);
          const obj: any = {};
          headers.forEach((h, idx) => {
            const key = h.trim();
            if (key) obj[key] = cols[idx] || "";
          });
          // Fallback: Column Index အတိုင်း တိုက်ရိုက် ဖြည့်သွင်းခြင်း
          if (!obj.nameMy && cols[0]) obj.nameMy = cols[0];
          if (!obj.nameEn && cols[1]) obj.nameEn = cols[1];
          if (!obj.category && cols[2]) obj.category = cols[2];
          if (!obj.price && cols[3]) obj.price = cols[3];
          if (!obj.stock && cols[4]) obj.stock = cols[4];
          if (!obj.unitMy && cols[5]) obj.unitMy = cols[5];
          if (!obj.unitEn && cols[6]) obj.unitEn = cols[6];
          if (!obj.barcode && cols[7]) obj.barcode = cols[7];
          if (!obj.description && cols[8]) obj.description = cols[8];
          if (!obj.usageGuide && cols[9]) obj.usageGuide = cols[9];
          return obj;
        })
        .filter((item) => String(item.nameMy || item.name || "").trim() !== "");

      if (parsed.length === 0) {
        setMsg("❌ ပစ္စည်းအမည် ပါဝင်သော လိုင်း မတွေ့ရှိပါ။");
        return;
      }

      setBulkItems(parsed);
      setBulkModalOpen(true);
    };
    reader.readAsText(file, "UTF-8");
    e.target.value = "";
  };

  // 3. ပစ္စည်း ၁၀၀-၂၀၀ ကို Backend သို့ တစ်ပြိုင်နက် ပို့ရန်
  const handleConfirmBulkUpload = async () => {
    if (bulkItems.length === 0) return;
    setLoading(true);
    try {
      const apiBase =
        window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
          ? "http://localhost:5000"
          : "https://leyar-market-api.onrender.com";

      const res = await fetch(`${apiBase}/api/products/bulk-upload`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: bulkItems, password: adminPassword }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMsg(`✅ ${data.message}`);
        setBulkItems([]);
        setBulkModalOpen(false);
        await fetchProducts();
      } else {
        setMsg(`❌ ${data.message || "အစုလိုက် တင်သွင်း၍ မရပါ။"}`);
      }
    } catch {
      setMsg("⚠️ Backend Server ချိတ်ဆက်မှု ပြတ်တောက်နေပါသည်။");
    }
    setLoading(false);
  };

  const handleUpdateProduct = async (dbId: number) => {
    setLoading(true);
    setMsg("");
    try {
      const res = await fetch("https://leyar-market-api.onrender.com/api/products/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dbId,
          newPrice: Number(productPrices[dbId]),
          inStock: Boolean(productStock[dbId]),
          password: adminPassword,
        }),
      });
      if (res.ok) {
        setMsg("✅ ဆေး/ကိရိယာ ဈေးနှုန်းနှင့် လက်ကျန်အခြေအနေ ပြင်ဆင်ပြီးပါပြီ!");
        await fetchProducts();
      } else {
        setMsg("❌ ခွင့်ပြုချက် မရှိပါ။ ပြန်လည် Login ဝင်ပေးပါ။");
      }
    } catch {
      setMsg("⚠️ Backend Server ချိတ်ဆက်မှု ပြတ်တောက်နေပါသည်။");
    }
    setLoading(false);
  };

  const handleToggleOrderStatus = async (order: AdminOrder) => {
    setLoading(true);
    setMsg("");
    const nextStatus = order.status === "completed" ? "pending" : "completed";
    try {
      const res = await fetch("https://leyar-market-api.onrender.com/api/orders/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: order.id,
          status: nextStatus,
          password: adminPassword,
        }),
      });
      if (res.ok) {
        setMsg(
          nextStatus === "completed"
            ? `✅ အော်ဒါ #${order.id} ကို ပို့ပြီး (Completed) အဖြစ် မှတ်သားပြီးပါပြီ!`
            : `🔄 အော်ဒါ #${order.id} ကို စောင့်ဆိုင်းဆဲ (Pending) သို့ ပြန်ပြောင်းပြီးပါပြီ!`,
        );
        await fetchOrders();
      } else {
        setMsg("❌ ခွင့်ပြုချက် မရှိပါ။ ပြန်လည် Login ဝင်ပေးပါ။");
      }
    } catch {
      setMsg("⚠️ Backend Server ချိတ်ဆက်မှု ပြတ်တောက်နေပါသည်။");
    }
    setLoading(false);
  };

  const handleVerifyPayment = async (orderId: number) => {
    setLoading(true);
    try {
      const res = await fetch("https://leyar-market-api.onrender.com/api/orders/verify-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: orderId, paymentStatus: "verified", password: adminPassword }),
      });
      if (res.ok) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, paymentStatus: "verified" } : o)),
        );
        setMsg(`✅ ORD-${String(orderId).padStart(4, "0")} ငွေပေးချေမှု အတည်ပြုပြီးပါပြီ`);
      }
    } catch {}
    setLoading(false);
  };

  const handlePrintOrderSlip = (order: any) => {
    const orderCode = `ORD-${String(order.id).padStart(4, "0")}`;
    const win = window.open("", "_blank", "width=900,height=750");
    if (!win) return;
    win.document.write(`
      <html>
        <head>
          <title>Slip ${orderCode}</title>
          <style>
            @page { size: portrait; margin: 12mm; }
            body { font-family: 'Segoe UI', sans-serif; padding: 20px; color: #111; max-width: 380px; margin: auto; background: #fff; }
            h2 { text-align: center; margin: 0 0 4px; font-size: 20px; font-weight: 800; }
            p.sub { text-align: center; margin: 0 0 12px; font-size: 12px; color: #555; }
            .line { border-top: 1px dashed #888; margin: 10px 0; }
            .row { display: flex; justify-content: space-between; font-size: 13px; margin: 5px 0; gap: 10px; }
            .bold { font-weight: 700; }
            table { width: 100%; border-collapse: collapse; font-size: 13px; margin-top: 8px; }
            th, td { text-align: left; padding: 6px 0; border-bottom: 1px solid #eee; }
            th.r, td.r { text-align: right; }
            .total { font-size: 16px; font-weight: 800; margin-top: 8px; }
          </style>
        </head>
        <body>
          <h2>Lèyar Market (လယ်ယာဈေး)</h2>
          <p class="sub">စိုက်ပျိုးရေးဆေးနှင့် ကိရိယာ အရောင်းပြေစာ</p>
          <div class="line"></div>
          <div class="row"><span>Slip No:</span><span class="bold">${orderCode}</span></div>
          <div class="row"><span>ရက်စွဲ:</span><span>${new Date(order.createdAt || Date.now()).toLocaleString("en-GB")}</span></div>
          <div class="row"><span>ငွေပေးချေမှု:</span><span class="bold">${order.paymentMethod || (order.orderChannel === "POS" ? "CASH (POS)" : "COD")}</span></div>
          ${order.transactionId ? `<div class="row"><span>Transaction ID:</span><span class="bold">${order.transactionId}</span></div>` : ""}
          <div class="row"><span>ဝယ်သူအမည်:</span><span class="bold">${order.customerName}</span></div>
          <div class="row"><span>ဖုန်းနံပါတ်:</span><span>${order.phone}</span></div>
          <div class="row"><span>လိပ်စာ:</span><span>${order.address}</span></div>
          <div class="line"></div>
          <table>
            <thead><tr><th>ပစ္စည်းအမည်</th><th class="r">ဦးရေ</th><th class="r">သင့်ငွေ</th></tr></thead>
            <tbody>
              ${(order.items || [])
                .map(
                  (it: any) =>
                    `<tr><td>${it.nameMy || it.name || it.nameEn}</td><td class="r">${it.qty}</td><td class="r">${Number(it.price * it.qty).toLocaleString()} Ks</td></tr>`,
                )
                .join("")}
            </tbody>
          </table>
          <div class="line"></div>
          <div class="row total"><span>စုစုပေါင်း ကျသင့်ငွေ:</span><span>${Number(order.totalAmount).toLocaleString()} ကျပ်</span></div>
          <div class="line"></div>
          <p class="sub">ဝယ်ယူအားပေးမှုကို ကျေးဇူးတင်ပါသည်</p>
          <script>window.onload = function() { setTimeout(function() { window.print(); }, 250); }</script>
        </body>
      </html>
    `);
    win.document.close();
  };
  if (!isAuthReady) {
    return <div className="fixed inset-0 z-50 h-screen w-screen bg-[#071912]" />;
  }
  if (!isAdmin || !adminPassword) {
    return (
      <div className="fixed inset-0 z-50 grid h-screen w-screen grid-cols-1 overflow-y-auto bg-gradient-to-br from-[#0c271c] via-[#071912] to-[#040f0a] text-white lg:grid-cols-12">
        {/* ================= ဘယ်ဘက်အခြမ်း: Full-Height Login Form ================= */}
        <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-6 lg:px-14 lg:py-10">
          {/* Top Bar: Large Logo & Back Link */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {loginLogo ? (
                <img
                  src={loginLogo}
                  alt="Lèyar Market"
                  className="h-16 w-16 rounded-2xl border-2 border-emerald-400/50 bg-white object-cover shadow-xl sm:h-20 sm:w-20"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-400 text-zinc-950 shadow-xl shadow-emerald-500/25 sm:h-20 sm:w-20">
                  <Sprout className="h-9 w-9 stroke-[2.4]" />
                </div>
              )}
              <div>
                <p className="font-display text-2xl leading-none font-extrabold tracking-tight text-white sm:text-3xl">
                  Lèyar <span className="text-emerald-400">Market</span>
                </p>
                <p className="mt-1.5 text-xs font-semibold text-emerald-300 sm:text-sm">
                  လယ်ယာ ဈေး · ဗဟိုစီမံခန့်ခွဲမှု စနစ်
                </p>
              </div>
            </div>

            <a
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-4 py-2 text-xs font-bold text-emerald-200 transition hover:bg-emerald-500/25 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              ပင်မစာမျက်နှာသို့
            </a>
          </div>

          {/* Center Form */}
          <div className="mx-auto my-auto w-full max-w-md py-8">
            <h1 className="font-display bg-gradient-to-r from-white via-emerald-200 to-teal-300 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-4xl">
              Admin ဝင်ရောက်ရန်
            </h1>
            <p className="mt-2.5 text-xs font-medium text-emerald-100/85 sm:text-sm">
              စီမံခန့်ခွဲမှု စနစ်အတွင်း ဝင်ရောက်ရန် အချက်အလက်များ ဖြည့်သွင်းပါ
            </p>

            <form onSubmit={handleLogin} className="mt-7 space-y-5">
              {/* Username Box */}
              <div>
                <label className="mb-2 block pl-4 text-xs font-bold tracking-wide text-emerald-300">
                  Username
                </label>
                <input
                  type="text"
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  placeholder="Username"
                  required
                  className="h-12 w-full rounded-full border border-emerald-400/35 bg-[#030b08] px-5 text-sm font-medium text-white placeholder:text-emerald-200/40 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/25 focus:outline-none"
                />
              </div>

              {/* Password Box */}
              <div>
                <label className="mb-2 block pl-4 text-xs font-bold tracking-wide text-emerald-300">
                  Password
                </label>
                <div className="relative flex items-center">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Password"
                    required
                    className="h-12 w-full rounded-full border border-emerald-400/35 bg-[#030b08] py-2.5 pr-12 pl-5 text-sm font-medium text-white placeholder:text-emerald-200/40 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/25 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 text-emerald-300/75 transition hover:text-emerald-300"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Error Message */}
              {authError && (
                <div className="rounded-2xl border border-red-600 bg-red-600 px-4 py-3 text-xs font-bold text-white shadow-md">
                  {authError.replaceAll("🚫", "").trim()}
                </div>
              )}

              {/* Pill Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-300 px-6 text-sm font-extrabold text-zinc-950 shadow-lg shadow-emerald-500/25 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span>{loading ? "စစ်ဆေးနေပါသည်..." : "စနစ်သို့ ဝင်မည်"}</span>
                  <ArrowRight className="h-4 w-4 stroke-[2.5]" />
                </button>
              </div>
            </form>
          </div>

          {/* Bottom Footer */}
          <div className="flex items-center justify-between text-xs font-medium text-emerald-200/65">
            <span>© 2026 Lèyar Market · Meiktila</span>
            <span className="flex items-center gap-2 font-semibold text-emerald-400">
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400" />
              System Online
            </span>
          </div>
        </div>

        {/* ================= ညာဘက်အခြမ်း: Full-Screen Visual Showcase ================= */}
        <div className="relative hidden h-full overflow-hidden border-l border-emerald-400/20 bg-gradient-to-br from-[#0e3223] via-[#082016] to-[#05140e] lg:col-span-6 lg:flex lg:flex-col lg:justify-between lg:p-12">
          {/* Top-Right Badge */}
          <div className="relative z-20 flex justify-end">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/45 bg-zinc-950/70 px-4 py-1.5 text-xs font-extrabold tracking-wider text-emerald-300 shadow-lg backdrop-blur-md">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              ADMIN PORTAL
            </span>
          </div>

          {/* Full-Bleed Background Image */}
          {loginBg && (
            <img
              src={loginBg}
              alt="Lèyar Market Background"
              onLoad={(e) => e.currentTarget.classList.remove("opacity-0")}
              className="absolute inset-0 h-full w-full object-cover opacity-0 brightness-95 transition-opacity duration-500"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#04120c]/95 via-[#061e14]/35 to-transparent" />

          {/* Center Hero Copy */}
          <div className="relative z-10 my-auto space-y-4">
            <h2 className="font-display text-3xl leading-[1.4] font-extrabold text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)] xl:text-4xl">
              တောင်သူနှင့် ဈေးကွက်ကို ချိတ်ဆက်ပေးသော{" "}
              <span className="bg-gradient-to-r from-amber-200 via-emerald-300 to-teal-200 bg-clip-text text-transparent">
                ဗဟိုထိန်းချုပ်ခန်း
              </span>
            </h2>

            <p className="max-w-lg text-sm leading-relaxed font-semibold text-emerald-50 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] xl:text-base">
              သီးနှံပေါက်ဈေး၊ စိုက်ပျိုးရေးပစ္စည်းနှင့် အော်ဒါစာရင်းများကို တစ်နေရာတည်းမှ တိကျစွာ စီမံခန့်ခွဲပါ။
            </p>
          </div>

          {/* Bottom 3 Mini Cards */}
          <div className="relative z-10 grid grid-cols-3 gap-4 border-t border-white/20 pt-6">
            <div className="flex flex-col justify-between rounded-2xl border border-emerald-400/35 bg-zinc-950/75 p-4 backdrop-blur-md">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-400">
                <TrendingUp className="h-4 w-4" />
                <span>Live Prices</span>
              </div>
              <p className="mt-2.5 text-sm font-extrabold text-white">နေ့စဉ်ပေါက်ဈေး</p>
              <p className="mt-0.5 text-xs font-medium text-emerald-200/80">တိုက်ရိုက်ပြင်ဆင်</p>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-amber-400/35 bg-zinc-950/75 p-4 backdrop-blur-md">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-400">
                <ShoppingBag className="h-4 w-4" />
                <span>Agri-Store</span>
              </div>
              <p className="mt-2.5 text-sm font-extrabold text-white">ဆေးနှင့် ကိရိယာ</p>
              <p className="mt-0.5 text-xs font-medium text-amber-200/80">ပစ္စည်းစာရင်းထိန်း</p>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-sky-400/35 bg-zinc-950/75 p-4 backdrop-blur-md">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-sky-400">
                <MapPinned className="h-4 w-4" />
                <span>Branches</span>
              </div>
              <p className="mt-2.5 text-sm font-extrabold text-white">မြို့နယ်ဆိုင်ခွဲများ</p>
              <p className="mt-0.5 text-xs font-medium text-sky-200/80">တည်နေရာစီမံရန်</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const pendingOrdersCount = orders.filter((o) => o.status !== "completed").length;

  return (
    <main className=" mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">
              {lang === "my" ? "Admin စီမံခန့်ခွဲမှု စာမျက်နှာ" : "Admin Management Dashboard"}
            </h1>
          </div>

          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="mr-1.5 size-4" />
            {lang === "my" ? "ထွက်မည် (Logout)" : "Logout"}
          </Button>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          <Button
            variant={tab === "prices" ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setTab("prices");
              setMsg("");
            }}
          >
            <TrendingUp className="mr-1.5 size-4" />
            {lang === "my" ? `သီးနှံပေါက်ဈေး (${items.length})` : `Crop Prices (${items.length})`}
          </Button>

          <Button
            variant={tab === "listings" ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setTab("listings");
              setMsg("");
            }}
          >
            <Sprout className="mr-1.5 size-4" />
            Listings ({listings.length})
          </Button>
          <Button
            variant={tab === "add-listing" ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setTab("add-listing");
              setMsg("");
            }}
          >
            <PlusCircle className="mr-1.5 size-4" />
            {lang === "my" ? "သီးနှံအသစ်တင်ရန်" : "Add Listing"}
          </Button>

          <Button
            variant={tab === "products" ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setTab("products");
              setMsg("");
            }}
          >
            <ShoppingBag className="mr-1.5 size-4" />
            Products ({products.length})
          </Button>

          <Button
            variant={tab === "add-product" ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setTab("add-product");
              setMsg("");
            }}
          >
            <PlusCircle className="mr-1.5 size-4" />
            {lang === "my" ? "ပစ္စည်းအသစ်ထည့်ရန်" : "Add Product"}
          </Button>

          <Button
            variant={tab === "orders" ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setTab("orders");
              setMsg("");
              fetchOrders();
            }}
          >
            <ClipboardList className="mr-1.5 size-4" />
            {lang === "my" ? `အော်ဒါများ (${orders.length})` : `Orders (${orders.length})`}
            {pendingOrdersCount > 0 && (
              <span className="ml-1.5 rounded-full bg-amber-500 px-1.5 py-0.2 text-xs text-white">
                {pendingOrdersCount}
              </span>
            )}
          </Button>
          <Button
            variant={tab === "daily-report" ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setTab("daily-report");
              setMsg("");
              fetchOrders();
            }}
          >
            <Banknote className="mr-1.5 size-4" />
            {lang === "my" ? "နေ့စဉ်စာရင်းချုပ်" : "Daily Ledger"}
          </Button>

          <Button
            variant={tab === "users" ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setTab("users");
              setMsg("");
              fetchUsers();
            }}
          >
            <User className="mr-1.5 size-4" />
            {lang === "my"
              ? `အကောင့်စာရင်း (${registeredUsers.length})`
              : `Users (${registeredUsers.length})`}
          </Button>

          <Button
            variant={tab === "settings" ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setTab("settings");
              setMsg("");
              fetchShopInfo();
            }}
          >
            <SlidersHorizontal className="mr-1.5 size-4" />
            Settings
          </Button>

          <Button
            variant={tab === "feedback" ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setTab("feedback");
              setMsg("");
              fetchOrders();
              fetch(`${API_BASE}/api/broker-reviews`)
                .then((r) => r.json())
                .then((d) => {
                  if (Array.isArray(d)) setBrokerReviews(d);
                })
                .catch(() => {});
            }}
          >
            <Star className="mr-1.5 size-4 text-amber-500" />
            {lang === "my"
              ? `သုံးသပ်ချက်များ (${orders.filter((o: any) => o.feedback).length + brokerReviews.length})`
              : `Feedback (${orders.filter((o: any) => o.feedback).length + brokerReviews.length})`}
          </Button>
        </div>
      </div>

      {msg && (
        <div
          className={`mb-5 flex items-center gap-3 rounded-2xl border px-4 py-3 text-xs font-semibold tracking-wide shadow-lg backdrop-blur-md transition-all sm:text-sm ${
            msg.includes("❌") || msg.includes("🚫") || msg.includes("🗑️")
              ? "border-rose-500/35 bg-rose-950/60 text-rose-200 shadow-rose-950/30"
              : msg.includes("⚠️") || msg.includes("⚡")
                ? "border-amber-500/35 bg-amber-950/60 text-amber-200 shadow-amber-950/30"
                : "border-emerald-500/35 bg-emerald-950/60 text-emerald-200 shadow-emerald-950/30"
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              msg.includes("❌") || msg.includes("🚫") || msg.includes("🗑️")
                ? "bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.8)]"
                : msg.includes("⚠️") || msg.includes("⚡")
                  ? "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]"
                  : "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]"
            }`}
          />
          <span>
            {msg
              .replaceAll("❌", "")
              .replaceAll("🚫", "")
              .replaceAll("🗑️", "")
              .replaceAll("⚠️", "")
              .replaceAll("⚡", "")
              .replaceAll("✅", "")
              .replaceAll("✨", "")
              .trim()}
          </span>
        </div>
      )}

      {tab === "feedback" &&
        (() => {
          const reviewedOrders = orders.filter((o: any) => o.feedback);
          const avgRating =
            reviewedOrders.length > 0
              ? (
                  reviewedOrders.reduce(
                    (sum: number, o: any) => sum + Number(o.feedback?.rating || 5),
                    0,
                  ) / reviewedOrders.length
                ).toFixed(1)
              : "0.0";

          return (
            <section className="space-y-5">
              {/* Summary Header Card */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-amber-500/30 bg-amber-500/10 p-6">
                <div>
                  <h2 className="text-xl font-extrabold text-foreground">
                    {lang === "my"
                      ? "ဝယ်သူများ၏ စိတ်ကျေနပ်မှုနှင့် သုံးသပ်ချက်များ (Customer Feedback)"
                      : "Customer Satisfaction & Order Reviews"}
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {lang === "my"
                      ? `သုံးသပ်ချက် ပေးထားသော အော်ဒါ စုစုပေါင်း (${reviewedOrders.length}) ခု`
                      : `Total ${reviewedOrders.length} verified order review(s)`}
                  </p>
                </div>

                <div className="flex items-center gap-3 rounded-2xl border border-amber-500/30 bg-card px-5 py-3 shadow-sm">
                  <Star className="size-8 fill-amber-400 text-amber-400" />
                  <div>
                    <p className="font-mono text-2xl font-black text-amber-500">
                      {avgRating} / 5.0
                    </p>
                    <p className="text-[11px] font-bold text-muted-foreground">
                      {lang === "my" ? "ပျမ်းမျှ စိတ်ကျေနပ်မှု" : "Average Rating"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Feedback List */}
              {reviewedOrders.length === 0 ? (
                <div className="rounded-3xl border border-dashed p-12 text-center text-sm text-muted-foreground">
                  {lang === "my"
                    ? "ဝယ်သူများ ပေးထားသော သုံးသပ်ချက် မရှိသေးပါ။"
                    : "No customer feedback submitted yet."}
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {reviewedOrders.map((o: any) => (
                    <article
                      key={o.id}
                      className="rounded-2xl border bg-card p-5 shadow-sm transition hover:border-amber-500/40"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-foreground">{o.customerName}</p>
                          <p className="font-mono text-xs text-muted-foreground">
                            ORD-{String(o.id).padStart(4, "0")} · {o.phone}
                          </p>
                        </div>
                        <span className="rounded-xl bg-amber-500/15 px-3 py-1 font-mono text-xs font-extrabold text-amber-500">
                          {"⭐".repeat(o.feedback.rating)} ({o.feedback.rating}/5)
                        </span>
                      </div>

                      <p className="mt-3 rounded-xl bg-secondary/40 p-3 text-sm text-foreground">
                        {o.feedback.comment
                          ? `"${o.feedback.comment}"`
                          : lang === "my"
                            ? "(မှတ်ချက်စာသား မရေးထားပါ — ကြယ်ပွင့်သာ ပေးထားပါသည်)"
                            : "(Star rating only)"}
                      </p>

                      <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
                        <span>
                          {lang === "my" ? "မှာယူမှု:" : "Items:"}{" "}
                          {(o.items || [])
                            .map((it: any) => `${it.nameMy || it.name} ×${it.qty}`)
                            .join(", ")}
                        </span>
                        <span>
                          {o.feedback.createdAt
                            ? new Date(o.feedback.createdAt).toLocaleDateString("en-GB")
                            : ""}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
              {/* ပွဲရုံကိုယ်စားလှယ် (Broker) များအပေါ် သုံးသပ်ချက်နှင့် အကြောင်းကြားချက်များ */}
              <div className="mt-8 space-y-4 border-t pt-6">
                <h3 className="text-lg font-extrabold text-foreground">
                  {lang === "my"
                    ? `ပွဲရုံကိုယ်စားလှယ် (Broker) များအပေါ် သုံးသပ်ချက်များ (${brokerReviews.length})`
                    : `Broker Ratings & Reports (${brokerReviews.length})`}
                </h3>

                {brokerReviews.length === 0 ? (
                  <div className="rounded-2xl border border-dashed p-8 text-center text-xs text-muted-foreground">
                    {lang === "my"
                      ? "ပွဲရုံကိုယ်စားလှယ်များအပေါ် သုံးသပ်ချက် မရှိသေးပါ။"
                      : "No broker reviews submitted yet."}
                  </div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    {brokerReviews.map((br: any) => (
                      <article
                        key={br.id}
                        className={`rounded-2xl border p-5 shadow-sm ${
                          br.isReport ? "border-amber-500/50 bg-amber-500/10" : "bg-card"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-bold text-foreground">{br.brokerName}</p>
                              {br.isReport && (
                                <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-400">
                                  ⚑ Admin ထံ အကြောင်းကြားထားသည်
                                </span>
                              )}
                            </div>
                            <p className="font-mono text-xs text-muted-foreground">
                              {br.brokerPhone} · {br.reviewerName}
                            </p>
                          </div>
                          <span className="rounded-xl bg-amber-500/15 px-3 py-1 font-mono text-xs font-extrabold text-amber-500">
                            {"⭐".repeat(br.rating)} ({br.rating}/5)
                          </span>
                        </div>

                        <p className="mt-3 rounded-xl bg-background/60 p-3 text-sm text-foreground">
                          {br.comment ? `"${br.comment}"` : "(ကြယ်ပွင့်သာ ပေးထားပါသည်)"}
                        </p>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </section>
          );
        })()}

      {tab === "prices" && (
        <section className="space-y-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card p-4 shadow-sm"
            >
              <header>
                <p className="font-bold">
                  {item.name.my} ({item.name.en})
                </p>
                <p className="text-xs text-muted-foreground">
                  ဝယ်: {item.buyPrice.toLocaleString()} Ks (
                  <span
                    className={
                      item.buyChange >= 0
                        ? "font-semibold text-green-600"
                        : "font-semibold text-red-600"
                    }
                  >
                    {item.buyChange >= 0 ? `+${item.buyChange}%` : `${item.buyChange}%`}
                  </span>
                  ) • ရောင်း: {item.sellPrice.toLocaleString()} Ks (
                  <span
                    className={
                      item.sellChange >= 0
                        ? "font-semibold text-green-600"
                        : "font-semibold text-red-600"
                    }
                  >
                    {item.sellChange >= 0 ? `+${item.sellChange}%` : `${item.sellChange}%`}
                  </span>
                  ) / {item.unit}
                </p>
              </header>
              <span className="flex flex-wrap items-center gap-2">
                <label className="flex items-center gap-1 text-xs">
                  ဝယ်
                  <input
                    type="number"
                    value={buyPrices[item.id] ?? ""}
                    onChange={(e) => setBuyPrices({ ...buyPrices, [item.id]: e.target.value })}
                    className="w-28 rounded-md border bg-background px-2.5 py-1.5 text-right font-semibold"
                  />
                </label>
                <label className="flex items-center gap-1 text-xs">
                  ရောင်း
                  <input
                    type="number"
                    value={sellPrices[item.id] ?? ""}
                    onChange={(e) =>
                      setSellPrices({
                        ...sellPrices,
                        [item.id]: e.target.value,
                      })
                    }
                    className="w-28 rounded-md border bg-background px-2.5 py-1.5 text-right font-semibold"
                  />
                </label>
                <Button size="sm" disabled={loading} onClick={() => handleUpdatePrice(item.id)}>
                  Save
                </Button>
              </span>
            </article>
          ))}
        </section>
      )}

      {tab === "listings" && (
        <section className="space-y-3">
          {listings.length === 0 ? (
            <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
              {lang === "my" ? "သီးနှံစာရင်း မရှိသေးပါ" : "No crop listings found."}
            </p>
          ) : (
            listings.map((item) => {
              const titleText =
                lang === "my" ? item.title?.my || item.crop : item.title?.en || item.crop;
              const locText = lang === "my" ? item.location?.my : item.location?.en;
              const sellerText = lang === "my" ? item.seller?.my : item.seller?.en;

              return (
                <article
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card p-4 shadow-sm sm:flex-nowrap"
                >
                  <header className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold">{titleText}</p>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          item.status === "sold"
                            ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                            : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        }`}
                      >
                        {item.status === "sold"
                          ? lang === "my"
                            ? "ရောင်းပြီး (Sold)"
                            : "Sold"
                          : lang === "my"
                            ? "ရောင်းရန်ရှိ (Active)"
                            : "Active"}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      <span className="font-semibold text-primary">
                        {item.price.toLocaleString()} Ks
                      </span>{" "}
                      / {item.unit} • {lang === "my" ? "ပမာဏ:" : "Qty:"} {item.qty.toLocaleString()}{" "}
                      • {sellerText} ({locText}) • {item.phone}
                    </p>
                  </header>

                  <div className="ml-auto flex shrink-0 items-center gap-2">
                    <Button
                      size="sm"
                      variant={item.status === "sold" ? "outline" : "secondary"}
                      disabled={loading}
                      onClick={() => handleToggleListingStatus(item)}
                    >
                      {item.status === "sold" ? (
                        <>
                          <RotateCcw className="mr-1.5 size-3.5" />
                          {lang === "my" ? "ပြန်ဖွင့်မည်" : "Re-activate"}
                        </>
                      ) : (
                        <>
                          <PackageCheck className="mr-1.5 size-3.5" />
                          {lang === "my" ? "ရောင်းပြီး" : "Mark Sold"}
                        </>
                      )}
                    </Button>

                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={loading}
                      onClick={() => handleDeleteListing(item.id)}
                    >
                      <Trash2 className="mr-1.5 size-3.5" />
                      {lang === "my" ? "ဖျက်မည်" : "Delete"}
                    </Button>
                  </div>
                </article>
              );
            })
          )}
        </section>
      )}

      {tab === "add-listing" && (
        <section className="mx-auto max-w-3xl">
          <form
            onSubmit={handleAddListing}
            className="space-y-6 rounded-3xl border border-emerald-500/25 bg-card p-6 shadow-xl shadow-emerald-950/10 sm:p-8"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-border/70 pb-5">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold tracking-wider text-emerald-600 uppercase dark:text-emerald-400">
                  <svg className="size-3.5" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 21V11M12 11C12 7.5 9.2 5 5.5 5C5.5 8.5 8.2 11 12 11ZM12 13C12 9.5 14.8 7 18.5 7C18.5 10.5 15.8 13 12 13Z"
                      stroke="currentColor"
                      strokeWidth="2.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  NEW CROP LISTING
                </span>
                <h2 className="mt-2.5 font-display text-xl font-bold tracking-tight sm:text-2xl">
                  {lang === "my" ? "သီးနှံအသစ် စိတ်ကြိုက်တင်ရန်" : "Add Custom Crop Listing"}
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  {lang === "my"
                    ? "သီးနှံအမည်၊ ဈေးနှုန်း၊ ကုန်ချိန်နှင့် ပုံကို ဖြည့်သွင်းပြီး ဈေးကွက်သို့ တိုက်ရိုက်တင်ပါ။"
                    : "Enter crop details, pricing, quantity, and photo to publish directly."}
                </p>
              </div>
            </div>

            {/* အပိုင်း (၁) - သီးနှံအမည် ၂ ဘာသာ (Placeholder မပါ၊ Emerald Border နှင့် Duotone Icons) */}
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2.5 flex items-center gap-2 text-xs font-bold text-foreground">
                  <svg className="size-4 text-emerald-500" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 21V11M12 11C12 7.5 9.2 5 5.5 5C5.5 8.5 8.2 11 12 11ZM12 13C12 9.5 14.8 7 18.5 7C18.5 10.5 15.8 13 12 13Z"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>{lang === "my" ? "သီးနှံအမည် (မြန်မာ)" : "Crop Name (Myanmar)"}</span>
                </label>
                <div className="relative">
                  <svg
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-emerald-500/80"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <path
                      d="M4 7H20M4 12H15M4 17H11"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </svg>
                  <input
                    required
                    type="text"
                    value={newListing.titleMy}
                    onChange={(e) => setNewListing({ ...newListing, titleMy: e.target.value })}
                    className="h-11 w-full rounded-xl border border-emerald-500/35 bg-background pr-3.5 pl-10 text-sm font-medium outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2.5 flex items-center gap-2 text-xs font-bold text-foreground">
                  <svg className="size-4 text-sky-500" viewBox="0 0 24 24" fill="none">
                    <circle
                      cx="12"
                      cy="12"
                      r="9"
                      fill="currentColor"
                      fillOpacity="0.15"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <path
                      d="M3.5 12H20.5M12 3C14.5 5.5 15.8 8.7 15.8 12C15.8 15.3 14.5 18.5 12 21C9.5 18.5 8.2 15.3 8.2 12C8.2 8.7 9.5 5.5 12 3Z"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    />
                  </svg>
                  <span>{lang === "my" ? "သီးနှံအမည် (English)" : "Crop Name (English)"}</span>
                </label>
                <div className="relative">
                  <svg
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-sky-500/80"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <path
                      d="M5 19L12 5L19 19M7.5 14.5H16.5"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <input
                    required
                    type="text"
                    value={newListing.titleEn}
                    onChange={(e) => setNewListing({ ...newListing, titleEn: e.target.value })}
                    className="h-11 w-full rounded-xl border border-emerald-500/35 bg-background pr-3.5 pl-10 text-sm font-medium outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
              </div>
            </div>

            {/* အပိုင်း (၂) - ဈေးနှုန်း၊ ယူနစ် နှင့် ကုန်ချိန်ပမာဏ */}
            <div className="space-y-5 rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.03] p-4 sm:p-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2.5 flex items-center gap-2 text-xs font-bold text-foreground">
                    <svg className="size-4 text-amber-500" viewBox="0 0 24 24" fill="none">
                      <rect
                        x="2.5"
                        y="5.5"
                        width="19"
                        height="13"
                        rx="2.5"
                        fill="currentColor"
                        fillOpacity="0.18"
                        stroke="currentColor"
                        strokeWidth="2"
                      />
                      <circle cx="12" cy="12" r="2.5" fill="currentColor" />
                    </svg>
                    <span>{lang === "my" ? "တစ်ယူနစ် ဈေးနှုန်း (ကျပ်)" : "Unit Price (MMK)"}</span>
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-xs font-extrabold text-amber-500">
                      Ks
                    </span>
                    <input
                      required
                      type="number"
                      min="1"
                      value={newListing.price}
                      onChange={(e) => setNewListing({ ...newListing, price: e.target.value })}
                      className="h-11 w-full rounded-xl border border-emerald-500/35 bg-background pr-3.5 pl-10 text-sm font-bold text-emerald-600 outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:text-emerald-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2.5 flex items-center gap-2 text-xs font-bold text-foreground">
                    <svg className="size-4 text-teal-500" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M12 3V21M6 7L12 5L18 7M4 13L6 7L8 13C8 14.1 7.1 15 6 15C4.9 15 4 14.1 4 13ZM16 13L18 7L20 13C20 14.1 19.1 15 18 15C16.9 15 16 14.1 16 13Z"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span>{lang === "my" ? "ရေတွက်ပုံ ယူနစ် (Unit)" : "Measurement Unit"}</span>
                  </label>
                  <select
                    value={newListing.unit}
                    onChange={(e) => setNewListing({ ...newListing, unit: e.target.value })}
                    className="h-11 w-full rounded-xl border border-emerald-500/35 bg-background px-3.5 text-sm font-medium outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  >
                    <option value="viss">{lang === "my" ? "တစ်ပိဿာ (ကုန်ချိန်)" : "Per Viss"}</option>
                    <option value="basket">
                      {lang === "my" ? "တစ်တင်း (ပဲ/နှမ်း/စပါး)" : "Per Basket"}
                    </option>
                    <option value="bag">{lang === "my" ? "တစ်အိတ်" : "Per Bag"}</option>
                    <option value="ton">{lang === "my" ? "တစ်တန်" : "Per Ton"}</option>
                    <option value="piece">
                      {lang === "my" ? "တစ်လုံး (ဖရဲသီး/အုန်းသီး)" : "Per Piece"}
                    </option>
                    <option value="crate">{lang === "my" ? "တစ်ဖာ / တစ်သေတ္တာ" : "Per Crate"}</option>
                  </select>
                </div>
              </div>

              {/* ကုန်ချိန် / အရေအတွက် ပမာဏ */}
              <div>
                <label className="mb-2.5 flex items-center gap-2 text-xs font-bold text-foreground">
                  <svg className="size-4 text-emerald-500" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 3L20 7.5L12 12L4 7.5L12 3Z"
                      fill="currentColor"
                      fillOpacity="0.2"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M4 12L12 16.5L20 12M4 16.5L12 21L20 16.5"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>{lang === "my" ? "ကုန်ချိန် / အရေအတွက် ပမာဏ" : "Available Quantity"}</span>
                </label>

                <div className="flex flex-wrap items-center gap-2.5">
                  <input
                    required
                    type="number"
                    min="1"
                    value={newListing.qty}
                    onChange={(e) => setNewListing({ ...newListing, qty: e.target.value })}
                    className="h-11 w-40 rounded-xl border border-emerald-500/35 bg-background px-3.5 text-sm font-bold outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  />

                  {[50, 100, 500, 1000, 5000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setNewListing({ ...newListing, qty: String(preset) })}
                      className={`h-9 cursor-pointer rounded-xl border px-3 text-xs font-bold transition-all ${
                        newListing.qty === String(preset)
                          ? "border-emerald-500 bg-emerald-500 text-zinc-950 shadow-sm"
                          : "border-emerald-500/25 bg-background text-muted-foreground hover:border-emerald-500/60 hover:text-foreground"
                      }`}
                    >
                      {preset.toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* အပိုင်း (၃) - ပွဲရုံ/ကိုယ်စားလှယ်၊ တည်နေရာ မြို့နယ် နှင့် ဖုန်းနံပါတ် */}
            <div className="grid gap-5 sm:grid-cols-3">
              <div>
                <label className="mb-2.5 flex items-center gap-2 text-xs font-bold text-foreground">
                  <svg className="size-4 text-amber-500" viewBox="0 0 24 24" fill="none">
                    <circle
                      cx="12"
                      cy="8"
                      r="4"
                      fill="currentColor"
                      fillOpacity="0.2"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <path
                      d="M5 20C5 16.5 8.1 14 12 14C15.9 14 19 16.5 19 20"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span>{lang === "my" ? "ပွဲရုံ / ကိုယ်စားလှယ် အမည်" : "Seller / Broker"}</span>
                </label>
                <input
                  required
                  type="text"
                  value={newListing.seller}
                  onChange={(e) => setNewListing({ ...newListing, seller: e.target.value })}
                  className="h-11 w-full rounded-xl border border-emerald-500/35 bg-background px-3.5 text-sm font-medium outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div>
                <label className="mb-2.5 flex items-center gap-2 text-xs font-bold text-foreground">
                  <svg className="size-4 text-sky-500" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 21C16 17 19 13.4183 19 9.5C19 5.35786 15.866 2 12 2C8.13401 2 5 5.35786 5 9.5C5 13.4183 8 17 12 21Z"
                      fill="currentColor"
                      fillOpacity="0.2"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <circle cx="12" cy="9.5" r="2.2" fill="currentColor" />
                  </svg>
                  <span>{lang === "my" ? "တည်နေရာ မြို့နယ်" : "Township / Location"}</span>
                </label>
                <input
                  required
                  type="text"
                  value={newListing.location}
                  onChange={(e) => setNewListing({ ...newListing, location: e.target.value })}
                  className="h-11 w-full rounded-xl border border-emerald-500/35 bg-background px-3.5 text-sm font-medium outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div>
                <label className="mb-2.5 flex items-center gap-2 text-xs font-bold text-foreground">
                  <svg className="size-4 text-emerald-500" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M5 4H9L11 9L8.5 10.5C9.57 12.67 11.33 14.43 13.5 15.5L15 13L20 15V19C20 20.1 19.1 21 18 21C10.27 21 4 14.73 4 7C4 5.9 4.9 5 6 5"
                      fill="currentColor"
                      fillOpacity="0.18"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>{lang === "my" ? "ဖုန်းနံပါတ်" : "Phone Number"}</span>
                </label>
                <input
                  required
                  type="tel"
                  value={newListing.phone}
                  onChange={(e) => setNewListing({ ...newListing, phone: e.target.value })}
                  className="h-11 w-full rounded-xl border border-emerald-500/35 bg-background px-3.5 text-sm font-mono font-medium outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            {/* အပိုင်း (၄) - သီးနှံပုံ ရွေးချယ်ရန် */}
            <div className="rounded-2xl border border-dashed border-emerald-500/40 bg-emerald-500/[0.03] p-4">
              <label className="mb-2.5 flex items-center gap-2 text-xs font-bold text-foreground">
                <svg className="size-4 text-emerald-500" viewBox="0 0 24 24" fill="none">
                  <rect
                    x="3"
                    y="4"
                    width="18"
                    height="16"
                    rx="3"
                    fill="currentColor"
                    fillOpacity="0.15"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <circle cx="8.5" cy="9.5" r="1.5" fill="currentColor" />
                  <path
                    d="M4 17L9.5 12L13.5 15.5L16.5 13L20 17"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>{lang === "my" ? "သီးနှံပုံ ရွေးချယ်ရန်" : "Select Crop Image"}</span>
              </label>
              <input
                ref={listingImageInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => setListingImageFile(e.target.files?.[0] || null)}
                className="block w-full cursor-pointer text-xs text-muted-foreground file:mr-3 file:cursor-pointer file:rounded-xl file:border-0 file:bg-emerald-500 file:px-4 file:py-2 file:text-xs file:font-bold file:text-zinc-950 file:transition hover:file:bg-emerald-400"
              />
            </div>

            {/* Submit Button */}
            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 px-6 text-sm font-extrabold text-zinc-950 shadow-lg shadow-emerald-500/25 transition-all hover:brightness-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <svg className="size-4" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.2" />
                  <path
                    d="M12 8V16M8 12H16"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </svg>
                <span>
                  {loading
                    ? lang === "my"
                      ? "တင်နေပါသည်..."
                      : "Publishing..."
                    : lang === "my"
                      ? "ဈေးကွက်သို့ တင်မည်"
                      : "Publish Listing"}
                </span>
              </button>
            </div>
          </form>
        </section>
      )}

      {tab === "products" && (
        <section className="space-y-3">
          {products.map((p) => (
            <article
              key={p.dbId}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card p-4 shadow-sm"
            >
              <header>
                <p className="font-semibold">{lang === "my" ? p.name.my : p.name.en}</p>
                <p className="text-xs text-muted-foreground">
                  {p.category} • {lang === "my" ? p.unit.my : p.unit.en} •{" "}
                  {lang === "my" ? "လက်ရှိ:" : "Current:"} {p.price.toLocaleString()} Ks •{" "}
                  <span
                    className={
                      p.change >= 0 ? "font-semibold text-green-600" : "font-semibold text-red-600"
                    }
                  >
                    {p.change >= 0 ? `+${p.change}%` : `${p.change}%`}
                  </span>
                </p>
              </header>
              <span className="flex flex-wrap items-center gap-2">
                <label className="flex items-center gap-1.5 text-sm">
                  <input
                    type="checkbox"
                    checked={Boolean(productStock[p.dbId])}
                    onChange={(e) =>
                      setProductStock({
                        ...productStock,
                        [p.dbId]: e.target.checked,
                      })
                    }
                  />
                  {lang === "my" ? "ပစ္စည်းရှိ" : "In Stock"}
                </label>

                <input
                  type="number"
                  value={productPrices[p.dbId] ?? ""}
                  onChange={(e) =>
                    setProductPrices({
                      ...productPrices,
                      [p.dbId]: e.target.value,
                    })
                  }
                  className="w-32 rounded-md border bg-background px-3 py-1.5 text-right font-semibold"
                />
                <Button size="sm" disabled={loading} onClick={() => handleUpdateProduct(p.dbId)}>
                  Save
                </Button>
              </span>
            </article>
          ))}
        </section>
      )}
      {tab === "add-product" && (
        <section className="mx-auto max-w-3xl">
          <form
            onSubmit={handleAddProduct}
            className="space-y-6 rounded-3xl border border-emerald-500/25 bg-card p-6 shadow-xl shadow-emerald-950/10 sm:p-8"
          >
            {/* Clean & Balanced Header */}
            <div className="flex flex-col gap-4 border-b border-border/70 pb-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold tracking-wider text-emerald-500 uppercase">
                  <svg className="size-3.5" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 3L20 7.5V16.5L12 21L4 16.5V7.5L12 3Z"
                      fill="currentColor"
                      fillOpacity="0.2"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M12 12V21M12 12L20 7.5M12 12L4 7.5"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                  </svg>
                  Inventory Management
                </span>
                <h2 className="mt-2 font-display text-lg font-bold tracking-tight text-foreground sm:text-xl">
                  {lang === "my" ? "ဆေး၊ မျိုးစေ့၊ သီးနှံနှင့် ကိရိယာ အသစ်ထည့်ရန်" : "Add New Agri-Supply Product"}
                </h2>
              </div>

              {/* Sleek Excel / CSV Action Pills */}
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadCSVTemplate}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 text-xs font-bold text-emerald-400 transition hover:bg-emerald-500/20"
                >
                  <span>📥 {lang === "my" ? "နမူနာ CSV" : "Template"}</span>
                </button>

                <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 px-3.5 text-xs font-extrabold text-zinc-950 shadow-md shadow-emerald-500/20 transition hover:brightness-105">
                  <span>📊 {lang === "my" ? "Excel/CSV အစုလိုက်တင်မည်" : "Bulk CSV Upload"}</span>
                  <input
                    type="file"
                    accept=".csv,.txt,text/csv"
                    onChange={handleCSVFileSelect}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* 2-Column Structured Inputs with Icons */}
            <div className="grid gap-5 sm:grid-cols-2">
              {/* Myanmar Name */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-xs font-bold text-foreground">
                  <span className="size-2 rounded-full bg-emerald-500" />
                  <span>{lang === "my" ? "ပစ္စည်းအမည် (မြန်မာ)" : "Product Name (MY)"}</span>
                </label>
                <div className="relative">
                  <svg
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-emerald-500/80"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <path
                      d="M4 7H20M4 12H15M4 17H11"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </svg>
                  <input
                    required
                    type="text"
                    placeholder="ဥပမာ - ဆိုက်ပါမီသရင် ၁၀%"
                    value={newProd.nameMy}
                    onChange={(e) => setNewProd({ ...newProd, nameMy: e.target.value })}
                    className="h-11 w-full rounded-xl border border-emerald-500/35 bg-background pr-3.5 pl-10 text-sm font-medium outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
              </div>

              {/* English Name */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-xs font-bold text-foreground">
                  <span className="size-2 rounded-full bg-sky-500" />
                  <span>English Name</span>
                </label>
                <div className="relative">
                  <svg
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-sky-500/80"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <path
                      d="M5 19L12 5L19 19M7.5 14.5H16.5"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Cypermethrin 10%"
                    value={newProd.nameEn}
                    onChange={(e) => setNewProd({ ...newProd, nameEn: e.target.value })}
                    className="h-11 w-full rounded-xl border border-emerald-500/35 bg-background pr-3.5 pl-10 text-sm font-medium outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
              </div>

              {/* Category Group */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-xs font-bold text-foreground">
                  <span className="size-2 rounded-full bg-amber-500" />
                  <span>{lang === "my" ? "အုပ်စု / အမျိုးအစား (Group)" : "Product Group"}</span>
                </label>
                <select
                  value={newProd.category}
                  onChange={(e) => setNewProd({ ...newProd, category: e.target.value })}
                  className="h-11 w-full rounded-xl border border-emerald-500/35 bg-background px-3.5 text-sm font-medium outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                >
                  <option value="insecticide">
                    {lang === "my" ? "ပိုးသတ်ဆေး (Insecticide)" : "Insecticide"}
                  </option>
                  <option value="fungicide">
                    {lang === "my" ? "မှိုသတ်ဆေး (Fungicide)" : "Fungicide"}
                  </option>
                  <option value="herbicide">
                    {lang === "my" ? "ပေါင်းသတ်ဆေး (Herbicide)" : "Herbicide"}
                  </option>
                  <option value="foliar">
                    {lang === "my" ? "အားတိုးဆေး / ရွက်ဖျန်းဆေး" : "Foliar & Growth"}
                  </option>
                  <option value="fertilizer">
                    {lang === "my" ? "ဓာတ်မြေဩဇာ (Fertilizer)" : "Chemical Fertilizer"}
                  </option>
                  <option value="organic">
                    {lang === "my" ? "သဘာဝမြေဩဇာ (Organic)" : "Organic Fertilizer"}
                  </option>
                  <option value="seed">{lang === "my" ? "မျိုးစေ့များ (Seed)" : "Seed"}</option>
                  <option value="tool">
                    {lang === "my" ? "စိုက်ပျိုးရေးကိရိယာ (Tool)" : "Tool & Sprayer"}
                  </option>
                  <option value="crop">
                    {lang === "my" ? "သီးနှံ / အခြား (Crop/Other)" : "Crop / Other"}
                  </option>
                </select>
              </div>

              {/* Unit */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-xs font-bold text-foreground">
                  <span className="size-2 rounded-full bg-teal-500" />
                  <span>{lang === "my" ? "ယူနစ် (Unit)" : "Unit"}</span>
                </label>
                <select
                  required
                  value={newProd.unitMy}
                  onChange={(e) => {
                    const found = unitPresets.find((u) => u.my === e.target.value);
                    setNewProd({
                      ...newProd,
                      unitMy: e.target.value,
                      unitEn: found ? found.en : e.target.value,
                    });
                  }}
                  className="h-11 w-full rounded-xl border border-emerald-500/35 bg-background px-3.5 text-sm font-medium outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                >
                  <option value="">{lang === "my" ? "ယူနစ် ရွေးချယ်ပါ" : "Select Unit"}</option>
                  {unitPresets.map((u) => (
                    <option key={u.my} value={u.my}>
                      {lang === "my" ? u.my : u.en}
                    </option>
                  ))}
                </select>
              </div>

              {/* Barcode */}
              <div>
                <label className="mb-2 flex items-center justify-between text-xs font-bold text-foreground">
                  <span className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-indigo-500" />
                    <span>{lang === "my" ? "ဘားကုတ် (Barcode)" : "Barcode"}</span>
                  </span>
                  <span className="text-[11px] font-normal text-muted-foreground">
                    {lang === "my" ? "အလွတ်ထားပါက Auto ထုတ်ပေးမည်" : "Auto if blank"}
                  </span>
                </label>
                <input
                  type="text"
                  placeholder="Scan ဖတ်ပါ (သို့) အလွတ်ထားပါ"
                  value={newProd.barcode}
                  onChange={(e) => setNewProd({ ...newProd, barcode: e.target.value })}
                  className="h-11 w-full rounded-xl border border-emerald-500/35 bg-background px-3.5 font-mono text-sm font-medium outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              {/* Stock */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-xs font-bold text-foreground">
                  <span className="size-2 rounded-full bg-rose-500" />
                  <span>{lang === "my" ? "လက်ကျန်အရေအတွက် (Stock)" : "Initial Stock Qty"}</span>
                </label>
                <input
                  required
                  type="number"
                  min="0"
                  value={newProd.stock}
                  onChange={(e) => setNewProd({ ...newProd, stock: e.target.value })}
                  className="h-11 w-full rounded-xl border border-emerald-500/35 bg-background px-3.5 text-sm font-bold outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            {/* Price Card */}
            <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.03] p-4 sm:p-5">
              <label className="mb-3 flex items-center gap-2 text-xs font-bold text-foreground">
                <span className="size-2 rounded-full bg-amber-400" />
                <span>
                  {lang === "my"
                    ? "ဈေးနှုန်း (ကျပ်) — အမြန်ရွေးရန် သို့မဟုတ် ရိုက်ထည့်ပါ"
                    : "Price (MMK) — Quick Select or Enter"}
                </span>
              </label>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-xs font-extrabold text-amber-500">
                    Ks
                  </span>
                  <input
                    required
                    type="number"
                    value={newProd.price}
                    onChange={(e) => setNewProd({ ...newProd, price: e.target.value })}
                    className="h-11 w-44 rounded-xl border border-emerald-500/35 bg-background pr-3.5 pl-10 text-base font-bold text-emerald-400 outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>

                {[10000, 25000, 50000, 100000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setNewProd({ ...newProd, price: String(amt) })}
                    className={`h-9 cursor-pointer rounded-xl border px-3 text-xs font-bold transition-all ${
                      newProd.price === String(amt)
                        ? "border-emerald-500 bg-emerald-500 text-zinc-950 shadow-sm"
                        : "border-emerald-500/25 bg-background text-muted-foreground hover:border-emerald-500/60 hover:text-foreground"
                    }`}
                  >
                    {amt.toLocaleString()} Ks
                  </button>
                ))}
              </div>
            </div>

            {/* Description & Usage Guide */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 flex items-center gap-1.5 text-xs font-bold text-foreground">
                  <span>
                    📝 {lang === "my" ? "ပစ္စည်းအကြောင်း အသေးစိတ် (Description)" : "Description"}
                  </span>
                </label>
                <textarea
                  rows={3}
                  placeholder="ပါဝင်ပစ္စည်း၊ အာနိသင်နှင့် ကာကွယ်နှိမ်နင်းနိုင်သော ပိုး/ရောဂါများ..."
                  value={newProd.description}
                  onChange={(e) => setNewProd({ ...newProd, description: e.target.value })}
                  className="w-full rounded-xl border border-emerald-500/35 bg-background p-3 text-xs leading-relaxed font-medium outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div>
                <label className="mb-2 flex items-center gap-1.5 text-xs font-bold text-foreground">
                  <span>📋 {lang === "my" ? "အသုံးပြုပုံ အညွှန်း (Usage Guide)" : "Usage Guide"}</span>
                </label>
                <textarea
                  rows={3}
                  placeholder="ရေ ၂၀ လီတာပုံး တစ်ပုံးလျှင် ဆေးစီစီ/ဂရမ် မည်မျှဖျော်ဖျန်းရမည်..."
                  value={newProd.usageGuide}
                  onChange={(e) => setNewProd({ ...newProd, usageGuide: e.target.value })}
                  className="w-full rounded-xl border border-emerald-500/35 bg-background p-3 text-xs leading-relaxed font-medium outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            {/* Product Image */}
            <div className="rounded-2xl border border-dashed border-emerald-500/40 bg-emerald-500/[0.03] p-4">
              <label className="mb-2.5 flex items-center gap-2 text-xs font-bold text-foreground">
                <span>🖼️ {lang === "my" ? "ပစ္စည်းပုံ ရွေးချယ်ရန်" : "Select Product Image"}</span>
              </label>

              <div className="flex flex-wrap items-center gap-4">
                {imageFile && (
                  <img
                    src={URL.createObjectURL(imageFile)}
                    alt="Preview"
                    className="h-16 w-16 rounded-xl border border-emerald-500/35 bg-background object-contain p-1 shadow-sm"
                  />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  className="block w-full cursor-pointer text-xs text-muted-foreground file:mr-3 file:cursor-pointer file:rounded-xl file:border-0 file:bg-emerald-500 file:px-4 file:py-2 file:text-xs file:font-bold file:text-zinc-950 file:transition hover:file:bg-emerald-400"
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 px-8 text-sm font-extrabold text-zinc-950 shadow-lg shadow-emerald-500/25 transition-all hover:brightness-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                <span>
                  {loading
                    ? lang === "my"
                      ? "သိမ်းဆည်းနေပါသည်..."
                      : "Saving..."
                    : lang === "my"
                      ? "➕ ပစ္စည်းအသစ် သိမ်းမည်"
                      : "Save New Product"}
                </span>
              </button>
            </div>
          </form>
        </section>
      )}

      {tab === "orders" && (
        <section className="space-y-3">
          {orders.length === 0 && (
            <p className="rounded-xl border bg-card p-6 text-center text-sm text-muted-foreground">
              လက်ရှိ အော်ဒါမှာယူထားသူ မရှိသေးပါ။
            </p>
          )}
          {orders.map((order) => {
            const orderCode = `ORD-${String(order.id).padStart(4, "0")}`;
            return (
              <article
                key={order.id}
                className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm transition hover:border-primary/40"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="inline-flex items-center gap-1 rounded-lg border border-primary/30 bg-primary/10 px-2.5 py-1 font-mono text-xs font-extrabold tracking-wider text-primary">
                        <Hash className="size-3" />
                        {orderCode}
                      </span>

                      <span
                        className={
                          order.orderChannel === "POS"
                            ? "rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-bold text-emerald-500"
                            : "rounded-md border border-blue-500/30 bg-blue-500/10 px-2 py-0.5 text-[11px] font-bold text-blue-500"
                        }
                      >
                        {order.orderChannel === "POS" ? "ဆိုင်တွင်း POS" : "Online"}
                      </span>

                      <span className="inline-flex items-center gap-1.5 text-base font-bold">
                        <User className="size-4 text-muted-foreground" />
                        {order.customerName}
                      </span>

                      <span
                        className={
                          order.status === "completed"
                            ? "rounded-full bg-emerald-500/15 px-3 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400"
                            : "rounded-full bg-amber-500/15 px-3 py-0.5 text-xs font-semibold text-amber-600 dark:text-amber-400"
                        }
                      >
                        {order.status === "completed"
                          ? lang === "my"
                            ? "ပို့ဆောင်ပြီး"
                            : "Delivered"
                          : lang === "my"
                            ? "စောင့်ဆိုင်းဆဲ"
                            : "Pending"}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="size-3.5 text-primary/80" />
                        {order.phone}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="size-3.5 text-primary/80" />
                        {order.address}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="mr-1 text-right">
                      <p className="text-[11px] text-muted-foreground">
                        {lang === "my" ? "စုစုပေါင်း" : "Total"}
                      </p>
                      <p className="text-lg font-extrabold text-primary">
                        {order.totalAmount.toLocaleString()} Ks
                      </p>
                    </div>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handlePrintOrderSlip(order)}
                      className="h-9 cursor-pointer rounded-xl px-3 text-xs font-bold"
                    >
                      <Printer className="mr-1.5 size-3.5" />
                      {lang === "my" ? "Slip ထုတ်မည်" : "Print Slip"}
                    </Button>

                    <Button
                      size="sm"
                      variant={order.status === "completed" ? "outline" : "default"}
                      disabled={loading}
                      onClick={() => handleToggleOrderStatus(order)}
                      className="h-9 cursor-pointer rounded-xl px-4 text-xs font-bold"
                    >
                      {order.status === "completed" ? (
                        <>
                          <RotateCcw className="mr-1.5 size-3.5" />
                          {lang === "my" ? "ပြန်ပြင်မည်" : "Reopen"}
                        </>
                      ) : (
                        <>
                          <PackageCheck className="mr-1.5 size-3.5" />
                          {lang === "my" ? "ပို့ပြီးမှတ်မည်" : "Mark Delivered"}
                        </>
                      )}
                    </Button>
                  </div>
                </div>
                {/* ငွေပေးချေမှု အချက်အလက်နှင့် ပြေစာပုံ (KBZPay / WavePay / COD) */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/60 bg-secondary/25 px-3.5 py-2.5 text-xs">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded-md bg-primary/15 px-2 py-0.5 font-extrabold text-primary">
                      {order.paymentMethod || (order.orderChannel === "POS" ? "CASH" : "COD")}
                    </span>

                    {order.transactionId && (
                      <span className="font-mono text-muted-foreground">
                        Txn ID: <strong className="text-foreground">{order.transactionId}</strong>
                      </span>
                    )}

                    <span
                      className={
                        order.paymentStatus === "verified"
                          ? "rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-bold text-emerald-500"
                          : order.paymentStatus === "pending_verify"
                            ? "rounded-full bg-amber-500/15 px-2.5 py-0.5 font-bold text-amber-500"
                            : "rounded-full bg-zinc-500/15 px-2.5 py-0.5 font-semibold text-muted-foreground"
                      }
                    >
                      {order.paymentStatus === "verified"
                        ? "✅ ငွေလက်ခံရရှိပြီး"
                        : order.paymentStatus === "pending_verify"
                          ? "⏳ ငွေလွှဲစစ်ဆေးရန်"
                          : "💵 အိမ်ရောက်ငွေချေ (COD)"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {order.paymentSlipUrl && (
                      <a
                        href={order.paymentSlipUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border bg-background px-2.5 py-1 font-bold text-primary hover:bg-primary hover:text-primary-foreground"
                      >
                        🖼️ ပြေစာပုံ ကြည့်ရန်
                      </a>
                    )}

                    {order.paymentStatus === "pending_verify" && (
                      <Button
                        type="button"
                        size="sm"
                        disabled={loading}
                        onClick={() => handleVerifyPayment(order.id)}
                        className="h-7 cursor-pointer rounded-lg bg-emerald-600 px-3 text-[11px] font-bold text-white hover:bg-emerald-500"
                      >
                        ✓ ငွေဝင်ပြီး အတည်ပြုမည်
                      </Button>
                    )}
                  </div>
                </div>

                <ul className="mt-4 space-y-1.5 rounded-xl border bg-background/50 p-3.5 text-xs">
                  {order.items.map((item, idx) => (
                    <li key={idx} className="flex items-center justify-between">
                      <span className="font-medium text-foreground/90">
                        {lang === "my" ? item.nameMy : item.nameEn}{" "}
                        <span className="font-bold text-primary">× {item.qty}</span>
                      </span>
                      <span className="font-semibold text-muted-foreground">
                        {(item.price * item.qty).toLocaleString()} Ks
                      </span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </section>
      )}

      {tab === "daily-report" &&
        (() => {
          const toLocalYMD = (dateStr?: string) => {
            if (!dateStr) return "";
            const d = new Date(dateStr);
            if (Number.isNaN(d.getTime())) return "";
            const offset = d.getTimezoneOffset() * 60000;
            return new Date(d.getTime() - offset).toISOString().split("T")[0] ?? "";
          };

          const now = new Date();
          const todayStr =
            new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().split("T")[0] ??
            "";
          const yesterday = new Date(now.getTime() - 86400000);
          const yesterdayStr =
            new Date(yesterday.getTime() - yesterday.getTimezoneOffset() * 60000)
              .toISOString()
              .split("T")[0] ?? "";

          // ၁။ ရက်စွဲနှင့် ရှာဖွေမှုအလိုက် စစ်ထုတ်ခြင်း
          const dailyOrders = orders.filter((o) => {
            const matchDate = !reportDate || toLocalYMD(o.createdAt) === reportDate;
            const q = reportSearch.trim().toLowerCase();
            const matchQuery =
              !q ||
              o.customerName.toLowerCase().includes(q) ||
              o.phone.toLowerCase().includes(q) ||
              `ord-${String(o.id).padStart(4, "0")}`.includes(q) ||
              String(o.soldBy || "")
                .toLowerCase()
                .includes(q) ||
              (o.items || []).some((it: any) =>
                String(it.nameMy || it.name || it.nameEn || "")
                  .toLowerCase()
                  .includes(q),
              );
            return matchDate && matchQuery;
          });

          // ၂။ ပယ်ဖျက်ထားသော (Rejected) အော်ဒါများကို ရောင်းရငွေစာရင်းမှ ဖယ်ထုတ်ခြင်း
          const validOrders = dailyOrders.filter((o) => o.paymentStatus !== "rejected");
          const rejectedCount = dailyOrders.length - validOrders.length;

          // ၃။ ငွေသား (Cash) / Mobile Pay / အကြွေး (Credit) ခွဲခြမ်းတွက်ချက်ခြင်း
          const totalRevenue = validOrders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

          const isOrderPaid = (o: any) =>
            o.paymentStatus === "verified" ||
            (o.orderChannel === "POS" &&
              o.paymentMethod !== "CREDIT" &&
              o.paymentStatus !== "credit_unpaid");

          const cashRevenue = validOrders
            .filter(
              (o) => isOrderPaid(o) && String(o.paymentMethod || "CASH").toUpperCase() === "CASH",
            )
            .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

          const digitalRevenue = validOrders
            .filter(
              (o) =>
                isOrderPaid(o) &&
                ["KPAY", "WAVEPAY", "AYAPAY", "CBPAY"].includes(
                  String(o.paymentMethod || "").toUpperCase(),
                ),
            )
            .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

          const creditUnpaidRevenue = validOrders
            .filter(
              (o) =>
                !isOrderPaid(o) &&
                (String(o.paymentMethod || "").toUpperCase() === "CREDIT" ||
                  o.paymentStatus === "credit_unpaid"),
            )
            .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

          const pendingOnlineRevenue = Math.max(
            0,
            totalRevenue - cashRevenue - digitalRevenue - creditUnpaidRevenue,
          );

          const totalDiscountGiven = validOrders.reduce(
            (sum, o) => sum + Number(o.discount || 0),
            0,
          );

          // ၄။ ပစ္စည်းကုဒ်အလိုက် ပေါင်းစည်းခြင်း
          const itemSummaryMap: Record<
            string,
            { code: string; name: string; qty: number; amount: number }
          > = {};
          validOrders.forEach((o) => {
            (o.items || []).forEach((it: any) => {
              const itemName =
                (lang === "my" ? it.nameMy || it.name : it.nameEn || it.name) || "Unknown";
              const itemKey = String(it.id || itemName).trim();
              if (!itemSummaryMap[itemKey]) {
                itemSummaryMap[itemKey] = { code: itemKey, name: itemName, qty: 0, amount: 0 };
              }
              itemSummaryMap[itemKey].name = itemName;
              itemSummaryMap[itemKey].qty += Number(it.qty || 0);
              itemSummaryMap[itemKey].amount += Number(it.price || 0) * Number(it.qty || 0);
            });
          });
          const itemSummaryList = Object.values(itemSummaryMap).sort((a, b) => b.amount - a.amount);

          // Admin မှ အကြွေးဆပ်ပြီးကြောင်း အတည်ပြုပေးခြင်း
          const handleMarkCreditPaid = async (orderId: number) => {
            try {
              const res = await fetch("https://leyar-market-api.onrender.com", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: orderId, paymentStatus: "verified" }),
              });
              if (res.ok) {
                setMsg(
                  lang === "my"
                    ? "✅ အကြွေးငွေ လက်ခံရရှိပြီးကြောင်း မှတ်တမ်းတင်ပြီးပါပြီ"
                    : "✅ Credit marked as paid!",
                );
                fetchOrders();
              }
            } catch {
              setMsg("❌ Server ချိတ်ဆက်မှု မရပါ");
            }
          };

          return (
            <section className="space-y-6">
              {/* ရက်စွဲရွေးချယ်ရန် နှင့် ရှာဖွေရန် Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/25 bg-card p-4 shadow-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setReportDate(todayStr)}
                    className={`h-9 cursor-pointer rounded-xl px-3.5 text-xs font-bold transition-all ${
                      reportDate === todayStr
                        ? "bg-emerald-500 text-zinc-950 shadow-sm"
                        : "border border-border bg-secondary/50 text-foreground hover:bg-secondary"
                    }`}
                  >
                    {lang === "my" ? "ယနေ့ (Today)" : "Today"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setReportDate(yesterdayStr)}
                    className={`h-9 cursor-pointer rounded-xl px-3.5 text-xs font-bold transition-all ${
                      reportDate === yesterdayStr
                        ? "bg-emerald-500 text-zinc-950 shadow-sm"
                        : "border border-border bg-secondary/50 text-foreground hover:bg-secondary"
                    }`}
                  >
                    {lang === "my" ? "မနေ့က (Yesterday)" : "Yesterday"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setReportDate("")}
                    className={`h-9 cursor-pointer rounded-xl px-3.5 text-xs font-bold transition-all ${
                      reportDate === ""
                        ? "bg-amber-400 text-zinc-950 shadow-sm"
                        : "border border-border bg-secondary/50 text-foreground hover:bg-secondary"
                    }`}
                  >
                    {lang === "my" ? "ရက်စွဲအားလုံး (All)" : "All Dates"}
                  </button>

                  <input
                    type="date"
                    value={reportDate}
                    onChange={(e) => setReportDate(e.target.value)}
                    className="h-9 rounded-xl border border-emerald-500/35 bg-background px-3 text-xs font-bold outline-none focus:border-emerald-500"
                  />
                </div>

                <input
                  type="text"
                  value={reportSearch}
                  onChange={(e) => setReportSearch(e.target.value)}
                  placeholder={
                    lang === "my"
                      ? "ဝယ်သူ၊ ဖုန်း၊ စာရင်းကိုင်အမည် ရှာရန်..."
                      : "Search customer, phone, staff..."
                  }
                  className="h-9 w-full rounded-xl border border-emerald-500/35 bg-background px-3.5 text-xs outline-none focus:border-emerald-500 sm:w-64"
                />
              </div>

              {/* ငွေသား / Pay / အကြွေး အနှစ်ချုပ် ကတ်ပြားများ (Admin ငွေစာရင်း စစ်ဆေးရန်) */}
              <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-4 shadow-sm">
                  <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    {lang === "my" ? "လက်ငင်း ငွေသား (Cash)" : "Cash in Drawer"}
                  </p>
                  <p className="mt-2 font-mono text-2xl font-black tracking-tight tabular-nums sm:text-3xl text-emerald-600 dark:text-emerald-400 sm:text-xl">
                    {cashRevenue.toLocaleString()} <span className="text-xs font-bold">Ks</span>
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {lang === "my" ? "အံဆွဲထဲ ရှိရမည့် ငွေသား" : "Physical cash expected"}
                  </p>
                </div>

                <div className="rounded-2xl border border-sky-500/30 bg-sky-500/10 p-4 shadow-sm">
                  <p className="text-xs font-bold text-sky-700 dark:text-sky-300">
                    {lang === "my" ? "Pay ဝင်ငွေ (KBZ / Wave)" : "Mobile Pay (Verified)"}
                  </p>
                  <p className="mt-2 font-mono text-2xl font-black tracking-tight tabular-nums sm:text-3xl text-sky-600 dark:text-sky-400 sm:text-xl">
                    {digitalRevenue.toLocaleString()} <span className="text-xs font-bold">Ks</span>
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {lang === "my" ? "Pay အကောင့်ထဲ ဝင်ရမည့်ငွေ" : "Digital wallet transfers"}
                  </p>
                </div>

                <div className="rounded-2xl border border-amber-500/35 bg-amber-500/10 p-4 shadow-sm">
                  <p className="text-xs font-bold text-amber-700 dark:text-amber-300">
                    {lang === "my" ? "အကြွေးကျန်ငွေ (Credit)" : "Credit Unpaid"}
                  </p>
                  <p className="mt-2 font-mono text-2xl font-black tracking-tight tabular-nums sm:text-3xl text-amber-600 dark:text-amber-400 sm:text-xl">
                    {creditUnpaidRevenue.toLocaleString()}{" "}
                    <span className="text-xs font-bold">Ks</span>
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {lang === "my" ? "ဖောက်သည်များထံမှ ရရန်ကျန်" : "Owed by customers"}
                  </p>
                </div>

                <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                  <p className="text-xs font-semibold text-muted-foreground">
                    {lang === "my"
                      ? `စုစုပေါင်း (${validOrders.length} ခု)`
                      : `Total Sales (${validOrders.length})`}
                  </p>
                  <p className="mt-2 font-mono text-2xl font-black tracking-tight tabular-nums sm:text-3xl text-foreground sm:text-xl">
                    {totalRevenue.toLocaleString()} <span className="text-xs font-bold">Ks</span>
                  </p>
                  <div className="mt-1 flex flex-wrap gap-2 text-[11px]">
                    {totalDiscountGiven > 0 && (
                      <span className="font-semibold text-amber-500">
                        Discount: -{totalDiscountGiven.toLocaleString()} Ks
                      </span>
                    )}
                    {pendingOnlineRevenue > 0 && (
                      <span className="text-muted-foreground">
                        COD/Pending: {pendingOnlineRevenue.toLocaleString()} Ks
                      </span>
                    )}
                    {rejectedCount > 0 && (
                      <span className="font-semibold text-rose-500">
                        ({rejectedCount} Rejected)
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* ပစ္စည်းကုဒ်အလိုက် တိကျစွာ ပေါင်းစည်းထားသော ရောင်းရမှု စာရင်းချုပ် */}
              {itemSummaryList.length > 0 && (
                <div className="rounded-2xl border border-emerald-500/25 bg-card p-5 shadow-sm">
                  <h3 className="mb-3 text-sm font-bold text-foreground">
                    {lang === "my"
                      ? `ပစ္စည်းအမျိုးအစားအလိုက် ရောင်းရမှု စာရင်းချုပ် (${reportDate || "အားလုံး"})`
                      : `Item-wise Sales Summary (${reportDate || "All Dates"})`}
                  </h3>
                  <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {itemSummaryList.map((item) => (
                      <div
                        key={item.code}
                        className="flex items-center justify-between gap-2 rounded-xl border bg-muted/30 px-3.5 py-2.5 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-bold text-foreground">{item.name}</p>
                          <p className="mt-0.5 text-muted-foreground">
                            {lang === "my" ? "ထွက်ရှိအရေအတွက်:" : "Qty Sold:"}{" "}
                            <span className="font-bold text-emerald-600 dark:text-emerald-400">
                              {item.qty.toLocaleString()}
                            </span>
                          </p>
                        </div>
                        <span className="shrink-0 font-mono text-sm font-extrabold tabular-nums text-emerald-500 sm:text-base">
                          {item.amount.toLocaleString()} Ks
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ဝယ်သူ တစ်ဦးချင်းစီ၏ စာရင်းဇယား */}
              {dailyOrders.length === 0 ? (
                <p className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                  {lang === "my"
                    ? "ရွေးချယ်ထားသော ရက်စွဲအတွက် ဝယ်ယူမှုစာရင်း မရှိသေးပါ။"
                    : "No purchase records found for the selected date."}
                </p>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-emerald-500/25 bg-card shadow-sm">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b bg-muted/50 text-xs uppercase text-muted-foreground">
                      <tr>
                        <th className="px-4 py-3">Slip No / Staff</th>
                        <th className="px-4 py-3">{lang === "my" ? "ဝယ်သူ / ဖုန်း" : "Customer"}</th>
                        <th className="px-4 py-3">
                          {lang === "my" ? "ဝယ်ယူသည့်ပစ္စည်းများ" : "Purchased Items"}
                        </th>
                        <th className="px-4 py-3">{lang === "my" ? "ငွေချေပုံ" : "Payment"}</th>
                        <th className="px-4 py-3 text-right">
                          {lang === "my" ? "ကျသင့်ငွေ" : "Amount"}
                        </th>
                        <th className="px-4 py-3 text-right">
                          {lang === "my" ? "လုပ်ဆောင်ချက်" : "Action"}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {dailyOrders.map((o) => {
                        const isRejected = o.paymentStatus === "rejected";
                        const isCreditUnpaid =
                          !isRejected &&
                          (String(o.paymentMethod || "").toUpperCase() === "CREDIT" ||
                            o.paymentStatus === "credit_unpaid") &&
                          o.paymentStatus !== "verified";
                        const isPaid = !isRejected && !isCreditUnpaid && isOrderPaid(o);

                        return (
                          <tr
                            key={o.id}
                            className={`transition-colors hover:bg-muted/30 ${
                              isRejected ? "opacity-60" : ""
                            }`}
                          >
                            <td className="px-4 py-3">
                              <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                                ORD-{String(o.id).padStart(4, "0")}
                              </span>
                              {o.soldBy && (
                                <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">
                                  {lang === "my" ? "ရောင်းသူ:" : "By:"} {o.soldBy}
                                </p>
                              )}
                            </td>

                            <td className="px-4 py-3">
                              <p className="font-bold text-foreground">{o.customerName}</p>
                              <p className="font-mono text-xs text-muted-foreground">{o.phone}</p>
                            </td>

                            <td className="px-4 py-3">
                              <ul className="space-y-1 text-xs">
                                {(o.items || []).map((it: any, i: number) => (
                                  <li key={i} className="flex items-center gap-1.5">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                    <span className="font-medium text-foreground">
                                      {lang === "my" ? it.nameMy || it.name : it.nameEn || it.name}
                                    </span>
                                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                      × {Number(it.qty || 0).toLocaleString()}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </td>

                            <td className="px-4 py-3">
                              <div className="flex flex-col gap-1">
                                <span className="text-xs font-bold text-foreground">
                                  {o.paymentMethod ||
                                    (o.orderChannel === "POS" ? "CASH (POS)" : "COD")}
                                </span>
                                {isRejected ? (
                                  <span className="inline-flex w-fit items-center rounded-full border border-rose-300 bg-rose-100/80 px-2 py-0.5 text-[10px] font-bold text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-400">
                                    {lang === "my" ? "ပယ်ဖျက်ပြီး" : "Rejected"}
                                  </span>
                                ) : isCreditUnpaid ? (
                                  <span className="inline-flex w-fit items-center rounded-full border border-amber-400 bg-amber-500/15 px-2 py-0.5 text-[10px] font-extrabold text-amber-600 dark:text-amber-400">
                                    {lang === "my" ? "အကြွေးကျန် (Credit)" : "Credit Unpaid"}
                                  </span>
                                ) : isPaid ? (
                                  <span className="inline-flex w-fit items-center rounded-full border border-emerald-300 bg-emerald-100/80 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-400">
                                    {lang === "my" ? "ငွေရပြီး" : "Paid"}
                                  </span>
                                ) : (
                                  <span className="inline-flex w-fit items-center rounded-full border border-amber-300 bg-amber-100/80 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-400">
                                    {lang === "my" ? "စစ်ဆေးဆဲ / COD" : "Pending / COD"}
                                  </span>
                                )}
                              </div>
                            </td>

                            <td
                              className={`px-5 py-4 text-right font-mono text-base font-black tabular-nums sm:text-lg ${
                                isRejected
                                  ? "text-muted-foreground line-through"
                                  : "text-foreground"
                              }`}
                            >
                              {Number(o.totalAmount).toLocaleString()} Ks
                              {Number(o.discount || 0) > 0 && (
                                <p className="mt-0.5 text-[11px] font-semibold text-amber-500">
                                  -{Number(o.discount).toLocaleString()} Ks
                                </p>
                              )}
                            </td>

                            <td className="px-4 py-3 text-right">
                              <div className="flex flex-wrap items-center justify-end gap-1.5">
                                {isCreditUnpaid && (
                                  <button
                                    type="button"
                                    onClick={() => handleMarkCreditPaid(o.id)}
                                    className="h-8 cursor-pointer rounded-xl bg-amber-500 px-2.5 text-xs font-extrabold text-zinc-950 transition-all hover:bg-amber-400"
                                  >
                                    {lang === "my" ? "အကြွေးရပြီး" : "Mark Paid"}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handlePrintOrderSlip(o)}
                                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 text-xs font-bold text-emerald-700 transition-all hover:bg-emerald-500 hover:text-zinc-950 dark:text-emerald-400 dark:hover:text-zinc-950"
                                >
                                  <Printer className="size-3.5" />
                                  <span>Print</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          );
        })()}

      {tab === "users" &&
        (() => {
          const filteredUsers = registeredUsers.filter((u) => {
            const matchRole = userRoleFilter === "all" || u.role === userRoleFilter;
            const q = userSearch.trim().toLowerCase();
            const matchSearch =
              !q ||
              u.fullName.toLowerCase().includes(q) ||
              u.account.toLowerCase().includes(q) ||
              u.address.toLowerCase().includes(q);
            return matchRole && matchSearch;
          });

          const farmerCount = registeredUsers.filter((u) => u.role === "user").length;
          const brokerCount = registeredUsers.filter((u) => u.role === "broker").length;
          const accountantCount = registeredUsers.filter((u) => u.role === "accountant").length;

          return (
            <section className="space-y-4">
              {/* Filter & Search Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-4 shadow-sm">
                <div className="flex flex-wrap gap-2">
                  {/* All Filter */}
                  <button
                    type="button"
                    onClick={() => setUserRoleFilter("all")}
                    className={`inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl px-3.5 text-xs font-bold transition-all ${
                      userRoleFilter === "all"
                        ? "bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-500/20"
                        : "border border-border bg-secondary/50 text-foreground hover:bg-secondary"
                    }`}
                  >
                    <svg className="size-4 shrink-0" viewBox="0 0 24 24" fill="none">
                      <defs>
                        <linearGradient
                          id="gradAll"
                          x1="0"
                          y1="0"
                          x2="24"
                          y2="24"
                          gradientUnits="userSpaceOnUse"
                        >
                          <stop stopColor="#10B981" />
                          <stop offset="1" stopColor="#059669" />
                        </linearGradient>
                      </defs>
                      <circle
                        cx="9"
                        cy="7"
                        r="3.5"
                        fill={userRoleFilter === "all" ? "#09090B" : "url(#gradAll)"}
                      />
                      <path
                        d="M2.5 19.5C2.5 16.4624 5.41015 14 9 14C12.5899 14 15.5 16.4624 15.5 19.5"
                        stroke={userRoleFilter === "all" ? "#09090B" : "url(#gradAll)"}
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                      <circle
                        cx="17"
                        cy="8.5"
                        r="2.5"
                        fill={userRoleFilter === "all" ? "#09090B" : "#34D399"}
                        fillOpacity="0.85"
                      />
                      <path
                        d="M16.5 14.5C19.2 14.8 21.5 16.7 21.5 19.5"
                        stroke={userRoleFilter === "all" ? "#09090B" : "#34D399"}
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                    <span>
                      {lang === "my"
                        ? `အားလုံး (${registeredUsers.length})`
                        : `All (${registeredUsers.length})`}
                    </span>
                  </button>

                  {/* Farmer / Buyer Filter */}
                  <button
                    type="button"
                    onClick={() => setUserRoleFilter("user")}
                    className={`inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl px-3.5 text-xs font-bold transition-all ${
                      userRoleFilter === "user"
                        ? "bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-500/20"
                        : "border border-border bg-secondary/50 text-foreground hover:bg-secondary"
                    }`}
                  >
                    <svg className="size-4 shrink-0" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M12 21V11M12 11C12 7.5 9.2 5 5.5 5C5.5 8.5 8.2 11 12 11ZM12 13C12 9.5 14.8 7 18.5 7C18.5 10.5 15.8 13 12 13Z"
                        stroke={userRoleFilter === "user" ? "#09090B" : "#10B981"}
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M7 21H17"
                        stroke={userRoleFilter === "user" ? "#09090B" : "#059669"}
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                    </svg>
                    <span>
                      {lang === "my"
                        ? `တောင်သူ / ဝယ်သူ (${farmerCount})`
                        : `Farmers / Buyers (${farmerCount})`}
                    </span>
                  </button>

                  {/* Broker Filter */}
                  <button
                    type="button"
                    onClick={() => setUserRoleFilter("broker")}
                    className={`inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl px-3.5 text-xs font-bold transition-all ${
                      userRoleFilter === "broker"
                        ? "bg-amber-400 text-zinc-950 shadow-md shadow-amber-400/20"
                        : "border border-border bg-secondary/50 text-foreground hover:bg-secondary"
                    }`}
                  >
                    <svg className="size-4 shrink-0" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M4 17L2.5 7.5L8 11L12 5L16 11L21.5 7.5L20 17H4Z"
                        fill={userRoleFilter === "broker" ? "#09090B" : "#F59E0B"}
                        fillOpacity={userRoleFilter === "broker" ? "0.9" : "0.25"}
                        stroke={userRoleFilter === "broker" ? "#09090B" : "#F59E0B"}
                        strokeWidth="2"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M5 20H19"
                        stroke={userRoleFilter === "broker" ? "#09090B" : "#D97706"}
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                    </svg>
                    <span>
                      {lang === "my" ? `ပွဲရုံကိုယ်စားလှယ် (${brokerCount})` : `Brokers (${brokerCount})`}
                    </span>
                  </button>

                  {/* Accountant Filter */}
                  {accountantCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setUserRoleFilter("accountant")}
                      className={`inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl px-3.5 text-xs font-bold transition-all ${
                        userRoleFilter === "accountant"
                          ? "bg-sky-400 text-zinc-950 shadow-md shadow-sky-400/20"
                          : "border border-border bg-secondary/50 text-foreground hover:bg-secondary"
                      }`}
                    >
                      <svg className="size-4 shrink-0" viewBox="0 0 24 24" fill="none">
                        <rect
                          x="4"
                          y="3"
                          width="16"
                          height="18"
                          rx="3"
                          fill={userRoleFilter === "accountant" ? "#09090B" : "#0EA5E9"}
                          fillOpacity={userRoleFilter === "accountant" ? "0.15" : "0.2"}
                          stroke={userRoleFilter === "accountant" ? "#09090B" : "#0EA5E9"}
                          strokeWidth="2"
                        />
                        <path
                          d="M8 8H16M8 12H12M8 16H11M15 14L16.5 15.5L19 13"
                          stroke={userRoleFilter === "accountant" ? "#09090B" : "#0284C7"}
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <span>
                        {lang === "my"
                          ? `စာရင်းကိုင် (${accountantCount})`
                          : `Accountants (${accountantCount})`}
                      </span>
                    </button>
                  )}
                </div>

                {/* Search Box with Custom Gradient Icon */}
                <div className="relative w-full sm:w-72">
                  <svg
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle cx="11" cy="11" r="7" stroke="#10B981" strokeWidth="2.2" />
                    <path
                      d="M16.5 16.5L21 21"
                      stroke="#059669"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                  </svg>
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder={
                      lang === "my"
                        ? "အမည်၊ ဖုန်း/Gmail၊ လိပ်စာ ရှာရန်..."
                        : "Search name, phone/Gmail, address..."
                    }
                    className="h-9 w-full rounded-xl border bg-background pr-3.5 pl-9 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
              </div>

              {/* Table List */}
              {filteredUsers.length === 0 ? (
                <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                  {lang === "my" ? "မှတ်ပုံတင်ထားသော စာရင်း မတွေ့ရှိပါ။" : "No registered records found."}
                </p>
              ) : (
                <div className="overflow-x-auto rounded-2xl border bg-card shadow-sm">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b bg-muted/50 text-xs uppercase text-muted-foreground">
                      <tr>
                        <th className="px-4 py-3">{lang === "my" ? "စဉ်" : "No."}</th>
                        <th className="px-4 py-3">{lang === "my" ? "အမည်" : "Full Name"}</th>
                        <th className="px-4 py-3">{lang === "my" ? "အမျိုးအစား" : "Role"}</th>
                        <th className="px-4 py-3">
                          {lang === "my" ? "ဖုန်း / Gmail" : "Phone / Gmail"}
                        </th>
                        <th className="px-4 py-3">{lang === "my" ? "နေရပ်လိပ်စာ" : "Address"}</th>
                        <th className="px-4 py-3 text-right">
                          {lang === "my" ? "လုပ်ဆောင်ချက်" : "Action"}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {filteredUsers.map((u, idx) => {
                        const isGmail = u.account.includes("@");
                        const initial = (u.fullName || u.account || "?")
                          .trim()
                          .charAt(0)
                          .toUpperCase();

                        return (
                          <tr key={u.id} className="transition-colors hover:bg-muted/30">
                            <td className="px-4 py-3 font-medium text-muted-foreground">
                              {idx + 1}
                            </td>

                            {/* Full Name + Gradient Avatar Badge */}
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2.5">
                                <span
                                  className={`flex size-8 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold text-white shadow-sm ${
                                    u.role === "broker"
                                      ? "bg-gradient-to-br from-amber-500 to-orange-600"
                                      : u.role === "accountant"
                                        ? "bg-gradient-to-br from-sky-500 to-blue-600"
                                        : "bg-gradient-to-br from-emerald-500 to-teal-600"
                                  }`}
                                >
                                  {initial}
                                </span>
                                <span className="font-bold">{u.fullName}</span>
                              </div>
                            </td>

                            {/* Role Badge with Custom Duotone SVG */}
                            <td className="px-4 py-3">
                              {u.role === "broker" ? (
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-100/80 px-2.5 py-1 text-xs font-bold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-400">
                                  <svg
                                    className="size-3.5 shrink-0"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                  >
                                    <path
                                      d="M4 17L2.5 7.5L8 11L12 5L16 11L21.5 7.5L20 17H4Z"
                                      fill="currentColor"
                                      fillOpacity="0.25"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      strokeLinejoin="round"
                                    />
                                    <path
                                      d="M5 20H19"
                                      stroke="currentColor"
                                      strokeWidth="2.2"
                                      strokeLinecap="round"
                                    />
                                  </svg>
                                  <span>{lang === "my" ? "ပွဲရုံကိုယ်စားလှယ်" : "Broker"}</span>
                                </span>
                              ) : u.role === "accountant" ? (
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-300 bg-sky-100/80 px-2.5 py-1 text-xs font-bold text-sky-800 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-400">
                                  <svg
                                    className="size-3.5 shrink-0"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                  >
                                    <path
                                      d="M12 2L4 5.5V11.5C4 16.8 7.4 21.6 12 23C16.6 21.6 20 16.8 20 11.5V5.5L12 2Z"
                                      fill="currentColor"
                                      fillOpacity="0.2"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                    />
                                    <path
                                      d="M9 12L11 14L15.5 9.5"
                                      stroke="currentColor"
                                      strokeWidth="2.2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />
                                  </svg>
                                  <span>{lang === "my" ? "စာရင်းကိုင်" : "Accountant"}</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-100/80 px-2.5 py-1 text-xs font-bold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-400">
                                  <svg
                                    className="size-3.5 shrink-0"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                  >
                                    <path
                                      d="M12 21V11M12 11C12 7.5 9.2 5 5.5 5C5.5 8.5 8.2 11 12 11ZM12 13C12 9.5 14.8 7 18.5 7C18.5 10.5 15.8 13 12 13Z"
                                      stroke="currentColor"
                                      strokeWidth="2.2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />
                                  </svg>
                                  <span>{lang === "my" ? "တောင်သူ / ဝယ်သူ" : "Farmer / Buyer"}</span>
                                </span>
                              )}
                            </td>

                            {/* Phone or Gmail with Auto-Detected Custom SVG */}
                            <td className="px-4 py-3 font-mono text-xs">
                              <div className="inline-flex items-center gap-1.5">
                                {isGmail ? (
                                  <svg
                                    className="size-4 shrink-0 text-amber-500"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                  >
                                    <rect
                                      x="3"
                                      y="5"
                                      width="18"
                                      height="14"
                                      rx="2.5"
                                      fill="currentColor"
                                      fillOpacity="0.15"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                    />
                                    <path
                                      d="M4 7L12 13L20 7"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />
                                  </svg>
                                ) : (
                                  <svg
                                    className="size-4 shrink-0 text-emerald-500"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                  >
                                    <path
                                      d="M5 4H9L11 9L8.5 10.5C9.57 12.67 11.33 14.43 13.5 15.5L15 13L20 15V19C20 20.1 19.1 21 18 21C10.27 21 4 14.73 4 7C4 5.9 4.9 5 6 5"
                                      fill="currentColor"
                                      fillOpacity="0.15"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />
                                  </svg>
                                )}
                                <span>{u.account}</span>
                              </div>
                            </td>

                            {/* Address with Map Pin SVG */}
                            <td className="px-4 py-3 text-muted-foreground">
                              <div className="inline-flex items-center gap-1.5">
                                <svg
                                  className="size-3.5 shrink-0 text-sky-500"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                >
                                  <path
                                    d="M12 21C16 17 19 13.4183 19 9.5C19 5.35786 15.866 2 12 2C8.13401 2 5 5.35786 5 9.5C5 13.4183 8 17 12 21Z"
                                    fill="currentColor"
                                    fillOpacity="0.18"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                  />
                                  <circle cx="12" cy="9.5" r="2.2" fill="currentColor" />
                                </svg>
                                <span>{u.address}</span>
                              </div>
                            </td>
                            {/* Action: Reset Password + Delete */}
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  disabled={loading}
                                  onClick={() => {
                                    setResetTargetUser(u);
                                    setResetNewPass("");
                                  }}
                                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 text-xs font-bold text-amber-800 shadow-2xs transition-all hover:border-amber-500 hover:bg-amber-500 hover:text-zinc-950 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400 dark:hover:bg-amber-500/20"
                                >
                                  <span>🔑 {lang === "my" ? "Password ပြင်မည်" : "Reset Pass"}</span>
                                </button>

                                <button
                                  type="button"
                                  disabled={loading}
                                  onClick={() => handleDeleteUser(u)}
                                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-700 shadow-2xs transition-all hover:border-rose-600 hover:bg-rose-600 hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400 dark:hover:border-rose-500/60 dark:hover:bg-rose-500/20 dark:hover:text-rose-300"
                                >
                                  <svg
                                    className="size-3.5 shrink-0"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                  >
                                    <path
                                      d="M4 7H20M9 7V4.5C9 4.22386 9.22386 4 9.5 4H14.5C14.7761 4 15 4.22386 15 4.5V7"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      strokeLinecap="round"
                                    />
                                    <path
                                      d="M6.5 7L7.4 19.2C7.48 20.22 8.33 21 9.35 21H14.65C15.67 21 16.52 20.22 16.6 19.2L17.5 7"
                                      fill="currentColor"
                                      fillOpacity="0.2"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />
                                  </svg>
                                  <span>{lang === "my" ? "ဖျက်မည်" : "Delete"}</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Admin Reset Password Modal */}
              {resetTargetUser && (
                <div
                  className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
                  onClick={() => setResetTargetUser(null)}
                >
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-md space-y-4 rounded-3xl border border-amber-500/35 bg-card p-6 shadow-2xl"
                  >
                    <div className="flex items-center justify-between border-b border-border pb-3">
                      <h3 className="text-base font-extrabold text-foreground">
                        🔑 Password အသစ် ပြန်လည်သတ်မှတ်ရန်
                      </h3>
                      <button
                        type="button"
                        onClick={() => setResetTargetUser(null)}
                        className="cursor-pointer rounded-lg bg-muted px-2.5 py-1 text-xs font-bold hover:bg-destructive hover:text-white"
                      >
                        ✕
                      </button>
                    </div>

                    <div className="rounded-xl bg-muted/50 p-3 text-xs">
                      <p className="font-bold text-foreground">{resetTargetUser.fullName}</p>
                      <p className="mt-0.5 font-mono text-muted-foreground">
                        {resetTargetUser.account}
                      </p>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-foreground">
                        Password အသစ် ရိုက်ထည့်ပါ (အနည်းဆုံး ၆ လုံး)
                      </label>
                      <input
                        type="text"
                        placeholder="ဥပမာ - Meiktila123"
                        value={resetNewPass}
                        onChange={(e) => setResetNewPass(e.target.value)}
                        className="h-11 w-full rounded-xl border border-amber-500/40 bg-background px-3.5 font-mono text-sm font-bold outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setResetTargetUser(null)}
                        className="cursor-pointer rounded-xl border border-border px-4 py-2 text-xs font-bold"
                      >
                        မလုပ်တော့ပါ
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (resetNewPass.trim().length < 6) {
                            alert("လုံခြုံရေးအတွက် Password အနည်းဆုံး ၆ လုံး ထည့်သွင်းပါ");
                            return;
                          }
                          try {
                            const apiBase =
                              window.location.hostname === "localhost" ||
                              window.location.hostname === "127.0.0.1"
                                ? "http://localhost:5000"
                                : "https://leyar-market-api.onrender.com";

                            const res = await fetch(`${apiBase}/api/admin/users/reset-password`, {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                id: resetTargetUser.id,
                                newPassword: resetNewPass.trim(),
                                password: adminPassword,
                              }),
                            });
                            const data = await res.json();
                            if (res.ok && data.success) {
                              alert(
                                `✅ "${resetTargetUser.fullName}" အတွက် Password အသစ် ပြောင်းလဲပြီးပါပြီ!`,
                              );
                              setMsg(
                                `🔑 "${resetTargetUser.fullName}" အတွက် Password အသစ် ပြောင်းလဲပြီးပါပြီ!`,
                              );
                              setResetTargetUser(null);
                              setResetNewPass("");
                            } else {
                              alert(`❌ ${data.message || "Password ပြောင်းလဲ၍ မရပါ"}`);
                            }
                          } catch {
                            alert("⚠️ Backend Server (node server.js) ပိတ်နေပါသည်");
                          }
                        }}
                        className="cursor-pointer rounded-xl bg-amber-500 px-5 py-2 text-xs font-extrabold text-zinc-950 shadow-md hover:bg-amber-400 active:scale-95"
                      >
                        ✅ Password အသစ် သိမ်းမည်
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </section>
          );
        })()}

      {tab === "settings" && (
        <section className="space-y-6">
          {/* Sub-Tabs ခလုတ် (၄) ခု သီးသန့်စီ */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/70 pb-4">
            <div className="flex flex-wrap items-center gap-2.5">
              {/* 1. Locations & Map */}
              <button
                type="button"
                onClick={() => {
                  setSettingsSubTab("locations");
                  setMsg("");
                }}
                className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-2xl px-4 text-xs font-bold transition-all ${
                  settingsSubTab === "locations"
                    ? "bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-500/20"
                    : "border border-border bg-card text-muted-foreground hover:border-emerald-500/40 hover:text-foreground"
                }`}
              >
                <svg className="size-4 shrink-0" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 21C16 17 19 13.4183 19 9.5C19 5.35786 15.866 2 12 2C8.13401 2 5 5.35786 5 9.5C5 13.4183 8 17 12 21Z"
                    fill="currentColor"
                    fillOpacity="0.2"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <circle cx="12" cy="9.5" r="2.2" fill="currentColor" />
                </svg>
                <span>{lang === "my" ? "ဆိုင်ခွဲနှင့် Google Map" : "Branches & Map"}</span>
              </button>

              {/* 2. Appearance */}
              <button
                type="button"
                onClick={() => {
                  setSettingsSubTab("appearance");
                  setMsg("");
                }}
                className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-2xl px-4 text-xs font-bold transition-all ${
                  settingsSubTab === "appearance"
                    ? "bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-500/20"
                    : "border border-border bg-card text-muted-foreground hover:border-emerald-500/40 hover:text-foreground"
                }`}
              >
                <svg className="size-4 shrink-0" viewBox="0 0 24 24" fill="none">
                  <rect
                    x="3"
                    y="4"
                    width="18"
                    height="16"
                    rx="3"
                    fill="currentColor"
                    fillOpacity="0.18"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <circle cx="8.5" cy="9.5" r="1.5" fill="currentColor" />
                  <path
                    d="M4 17L9.5 12L13.5 15.5L16.5 13L20 17"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>{lang === "my" ? "Login Background & Logo" : "Login Theme & Logo"}</span>
              </button>

              {/* 3. Brokers & Accountants */}
              <button
                type="button"
                onClick={() => {
                  setSettingsSubTab("brokers");
                  setMsg("");
                }}
                className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-2xl px-4 text-xs font-bold transition-all ${
                  settingsSubTab === "brokers"
                    ? "bg-amber-400 text-zinc-950 shadow-md shadow-amber-400/20"
                    : "border border-border bg-card text-muted-foreground hover:border-amber-400/40 hover:text-foreground"
                }`}
              >
                <svg className="size-4 shrink-0" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 2L4 5.5V11.5C4 16.8 7.4 21.6 12 23C16.6 21.6 20 16.8 20 11.5V5.5L12 2Z"
                    fill="currentColor"
                    fillOpacity="0.2"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <path
                    d="M9 12L11 14L15.5 9.5"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>
                  {lang === "my"
                    ? `ကိုယ်စားလှယ် Gmail (${allowedBrokers.length})`
                    : `Staff Whitelist (${allowedBrokers.length})`}
                </span>
              </button>

              {/* 4. Payment QR Codes (သီးသန့် Tab အသစ်) */}
              <button
                type="button"
                onClick={() => {
                  setSettingsSubTab("payments");
                  setMsg("");
                }}
                className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-2xl px-4 text-xs font-bold transition-all ${
                  settingsSubTab === "payments"
                    ? "bg-sky-400 text-zinc-950 shadow-md shadow-sky-400/20"
                    : "border border-border bg-card text-muted-foreground hover:border-sky-400/40 hover:text-foreground"
                }`}
              >
                <svg className="size-4 shrink-0" viewBox="0 0 24 24" fill="none">
                  <rect
                    x="3"
                    y="3"
                    width="7"
                    height="7"
                    rx="1.5"
                    fill="currentColor"
                    fillOpacity="0.2"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <rect
                    x="14"
                    y="3"
                    width="7"
                    height="7"
                    rx="1.5"
                    fill="currentColor"
                    fillOpacity="0.2"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <rect
                    x="3"
                    y="14"
                    width="7"
                    height="7"
                    rx="1.5"
                    fill="currentColor"
                    fillOpacity="0.2"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <path
                    d="M14 14H17V17H14V14ZM18 18H21V21H18V18ZM18 14H21M14 21H17"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
                <span>{lang === "my" ? "ငွေပေးချေမှု QR Code များ" : "Payment QR Codes"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSettingsSubTab("discount");
                  setMsg("");
                }}
                className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-2xl px-4 text-xs font-bold transition-all ${
                  settingsSubTab === "discount"
                    ? "bg-amber-400 text-zinc-950 shadow-md shadow-amber-400/20"
                    : "border border-border bg-card text-muted-foreground hover:border-amber-400/40 hover:text-foreground"
                }`}
              >
                <SlidersHorizontal className="size-4 shrink-0" />
                <span>{lang === "my" ? "POS Discount ကန့်သတ်ချက်" : "POS Discount Limit"}</span>
              </button>
            </div>
          </div>

          {/* ===================================================================== */}
          {/* TAB 1: ဆိုင်ခွဲများနှင့် Google Map သီးသန့် (အပေါ်လိပ်စာ + အောက်မြေပုံ)      */}
          {/* ===================================================================== */}
          {settingsSubTab === "locations" && (
            <form
              onSubmit={handleSaveShopInfo}
              className="space-y-6 rounded-3xl border border-emerald-500/25 bg-card p-6 shadow-xl shadow-emerald-950/10 sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/70 pb-5">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold tracking-wider text-emerald-600 uppercase dark:text-emerald-400">
                    <svg className="size-3.5" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M12 21C16 17 19 13.4183 19 9.5C19 5.35786 15.866 2 12 2C8.13401 2 5 5.35786 5 9.5C5 13.4183 8 17 12 21Z"
                        fill="currentColor"
                        fillOpacity="0.2"
                        stroke="currentColor"
                        strokeWidth="2"
                      />
                      <circle cx="12" cy="9.5" r="2.2" fill="currentColor" />
                    </svg>
                    BRANCH LOCATIONS
                  </span>
                  <h2 className="mt-2 font-display text-xl font-bold tracking-tight sm:text-2xl">
                    {lang === "my"
                      ? "ဆိုင်ခွဲများနှင့် Google Map တည်နေရာများ"
                      : "Branch Locations & Google Maps"}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={addNewBranch}
                    className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 text-xs font-bold text-emerald-700 transition-all hover:bg-emerald-500 hover:text-zinc-950 dark:text-emerald-300 dark:hover:text-zinc-950"
                  >
                    <PlusCircle className="size-4" />
                    <span>{lang === "my" ? "ဆိုင်ခွဲအသစ်ထည့်မည်" : "Add Branch"}</span>
                  </button>

                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 px-5 text-xs font-extrabold text-zinc-950 shadow-md shadow-emerald-500/20 transition-all hover:brightness-105 active:scale-95 disabled:opacity-50"
                  >
                    <Save className="size-4" />
                    <span>
                      {loading
                        ? lang === "my"
                          ? "သိမ်းနေသည်..."
                          : "Saving..."
                        : lang === "my"
                          ? "သိမ်းဆည်းမည်"
                          : "Save Changes"}
                    </span>
                  </button>
                </div>
              </div>

              {branches.length > 0 && (
                <>
                  {/* ဆိုင်ခွဲ ရွေးချယ်ရန် Tabs */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-2">
                      {branches.map((b, idx) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setEditingIdx(idx)}
                          className={`inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border px-4 text-xs font-bold transition-all ${
                            editingIdx === idx
                              ? "border-emerald-500 bg-emerald-500 text-zinc-950 shadow-sm"
                              : "border-border bg-secondary/50 text-foreground hover:border-emerald-500/50 hover:bg-secondary"
                          }`}
                        >
                          <svg className="size-3.5 shrink-0" viewBox="0 0 24 24" fill="none">
                            <path
                              d="M3 21H21M5 21V7L12 3L19 7V21"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M9 12H15M9 16H15"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                            />
                          </svg>
                          <span>
                            {lang === "my"
                              ? b.cityMy || `ဆိုင်ခွဲ ${idx + 1}`
                              : b.cityEn || `Branch ${idx + 1}`}
                          </span>
                        </button>
                      ))}
                    </div>

                    {branches.length > 1 && editingBranch && (
                      <button
                        type="button"
                        onClick={() => {
                          setBranches((prev) => prev.filter((_, i) => i !== editingIdx));
                          setEditingIdx(0);
                        }}
                        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-700 transition-all hover:bg-rose-600 hover:text-white dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400 dark:hover:bg-rose-500/20"
                      >
                        <Trash2 className="size-3.5" />
                        <span>{lang === "my" ? "ဤဆိုင်ခွဲကို ဖျက်မည်" : "Delete Branch"}</span>
                      </button>
                    )}
                  </div>

                  {editingBranch && (
                    <div className="space-y-6">
                      {/* အပေါ်ပိုင်း - ဆိုင်ခွဲ အချက်အလက်များ Card */}
                      <div className="space-y-5 rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.03] p-5 sm:p-6">
                        <div className="grid gap-5 sm:grid-cols-2">
                          <div>
                            <label className="mb-2.5 flex items-center gap-2 text-xs font-bold text-foreground">
                              <svg
                                className="size-4 text-emerald-500"
                                viewBox="0 0 24 24"
                                fill="none"
                              >
                                <path
                                  d="M3 21H21M5 21V7L12 3L19 7V21"
                                  fill="currentColor"
                                  fillOpacity="0.15"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinejoin="round"
                                />
                              </svg>
                              <span>{lang === "my" ? "မြို့အမည် (မြန်မာ)" : "City Name (Myanmar)"}</span>
                            </label>
                            <input
                              value={editingBranch.cityMy}
                              onChange={(e) =>
                                updateBranchField(editingIdx, "cityMy", e.target.value)
                              }
                              className="h-11 w-full rounded-xl border border-emerald-500/35 bg-background px-3.5 text-sm font-medium outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                            />
                          </div>

                          <div>
                            <label className="mb-2.5 flex items-center gap-2 text-xs font-bold text-foreground">
                              <svg className="size-4 text-sky-500" viewBox="0 0 24 24" fill="none">
                                <circle
                                  cx="12"
                                  cy="12"
                                  r="9"
                                  fill="currentColor"
                                  fillOpacity="0.15"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                />
                                <path
                                  d="M3.5 12H20.5M12 3C14.5 5.5 15.8 8.7 15.8 12C15.8 15.3 14.5 18.5 12 21C9.5 18.5 8.2 15.3 8.2 12C8.2 8.7 9.5 5.5 12 3Z"
                                  stroke="currentColor"
                                  strokeWidth="1.8"
                                />
                              </svg>
                              <span>City (English)</span>
                            </label>
                            <input
                              value={editingBranch.cityEn}
                              onChange={(e) =>
                                updateBranchField(editingIdx, "cityEn", e.target.value)
                              }
                              className="h-11 w-full rounded-xl border border-emerald-500/35 bg-background px-3.5 text-sm font-medium outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                            />
                          </div>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                          <div>
                            <label className="mb-2.5 flex items-center gap-2 text-xs font-bold text-foreground">
                              <svg
                                className="size-4 text-emerald-500"
                                viewBox="0 0 24 24"
                                fill="none"
                              >
                                <path
                                  d="M12 21C16 17 19 13.4183 19 9.5C19 5.35786 15.866 2 12 2C8.13401 2 5 5.35786 5 9.5C5 13.4183 8 17 12 21Z"
                                  fill="currentColor"
                                  fillOpacity="0.2"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                />
                                <circle cx="12" cy="9.5" r="2.2" fill="currentColor" />
                              </svg>
                              <span>{lang === "my" ? "လိပ်စာ (မြန်မာ)" : "Address (Myanmar)"}</span>
                            </label>
                            <input
                              value={editingBranch.addressMy}
                              onChange={(e) =>
                                updateBranchField(editingIdx, "addressMy", e.target.value)
                              }
                              className="h-11 w-full rounded-xl border border-emerald-500/35 bg-background px-3.5 text-sm font-medium outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                            />
                          </div>

                          <div>
                            <label className="mb-2.5 flex items-center gap-2 text-xs font-bold text-foreground">
                              <svg className="size-4 text-sky-500" viewBox="0 0 24 24" fill="none">
                                <path
                                  d="M12 21C16 17 19 13.4183 19 9.5C19 5.35786 15.866 2 12 2C8.13401 2 5 5.35786 5 9.5C5 13.4183 8 17 12 21Z"
                                  fill="currentColor"
                                  fillOpacity="0.2"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                />
                                <circle cx="12" cy="9.5" r="2.2" fill="currentColor" />
                              </svg>
                              <span>Address (English)</span>
                            </label>
                            <input
                              value={editingBranch.addressEn}
                              onChange={(e) =>
                                updateBranchField(editingIdx, "addressEn", e.target.value)
                              }
                              className="h-11 w-full rounded-xl border border-emerald-500/35 bg-background px-3.5 text-sm font-medium outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                            />
                          </div>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-3">
                          <div>
                            <label className="mb-2.5 flex items-center gap-2 text-xs font-bold text-foreground">
                              <svg
                                className="size-4 text-emerald-500"
                                viewBox="0 0 24 24"
                                fill="none"
                              >
                                <path
                                  d="M5 4H9L11 9L8.5 10.5C9.57 12.67 11.33 14.43 13.5 15.5L15 13L20 15V19C20 20.1 19.1 21 18 21C10.27 21 4 14.73 4 7C4 5.9 4.9 5 6 5"
                                  fill="currentColor"
                                  fillOpacity="0.18"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                              <span>{lang === "my" ? "ဖုန်းနံပါတ်" : "Phone Number"}</span>
                            </label>
                            <input
                              value={editingBranch.phone}
                              onChange={(e) =>
                                updateBranchField(editingIdx, "phone", e.target.value)
                              }
                              className="h-11 w-full rounded-xl border border-emerald-500/35 bg-background px-3.5 font-mono text-sm font-medium outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                            />
                          </div>

                          <div>
                            <label className="mb-2.5 flex items-center gap-2 text-xs font-bold text-foreground">
                              <svg
                                className="size-4 text-amber-500"
                                viewBox="0 0 24 24"
                                fill="none"
                              >
                                <circle
                                  cx="12"
                                  cy="12"
                                  r="9"
                                  fill="currentColor"
                                  fillOpacity="0.18"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                />
                                <path
                                  d="M12 7V12L15 14"
                                  stroke="currentColor"
                                  strokeWidth="2.2"
                                  strokeLinecap="round"
                                />
                              </svg>
                              <span>{lang === "my" ? "ဆိုင်ဖွင့်ချိန် (မြန်မာ)" : "Opening Hours"}</span>
                            </label>
                            <input
                              value={editingBranch.hoursMy}
                              onChange={(e) =>
                                updateBranchField(editingIdx, "hoursMy", e.target.value)
                              }
                              className="h-11 w-full rounded-xl border border-emerald-500/35 bg-background px-3.5 text-sm font-medium outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                            />
                          </div>

                          <div>
                            <label className="mb-2.5 flex items-center gap-2 text-xs font-bold text-foreground">
                              <svg className="size-4 text-sky-500" viewBox="0 0 24 24" fill="none">
                                <circle
                                  cx="11"
                                  cy="11"
                                  r="7"
                                  stroke="currentColor"
                                  strokeWidth="2.2"
                                />
                                <path
                                  d="M16.5 16.5L21 21"
                                  stroke="currentColor"
                                  strokeWidth="2.4"
                                  strokeLinecap="round"
                                />
                              </svg>
                              <span>
                                {lang === "my" ? "Google Map ရှာဖွေရန်" : "Google Map Query"}
                              </span>
                            </label>
                            <input
                              value={editingBranch.mapQuery}
                              onChange={(e) =>
                                updateBranchField(editingIdx, "mapQuery", e.target.value)
                              }
                              className="h-11 w-full rounded-xl border border-emerald-500/35 bg-background px-3.5 text-sm font-medium outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                            />
                          </div>
                        </div>
                      </div>

                      {/* အောက်ပိုင်း - Google Map မြေပုံကြီး သီးသန့် */}
                      {/* အောက်ပိုင်း - Google Map မြေပုံကြီး သီးသန့် */}
                      {(() => {
                        const autoLocation = [
                          editingBranch.mapQuery?.trim(),
                          editingBranch.addressEn?.trim() || editingBranch.addressMy?.trim(),
                          editingBranch.cityEn?.trim() || editingBranch.cityMy?.trim(),
                          "Myanmar",
                        ]
                          .filter(Boolean)
                          .join(", ");

                        const qText = encodeURIComponent(autoLocation || "Meiktila, Myanmar");
                        const mapLink =
                          "https://www." + "google.com" + "/maps/search/?api=1&query=" + qText;
                        const embedSrc =
                          "https://www." +
                          "google.com" +
                          "/maps?q=" +
                          qText +
                          "&t=&z=15&ie=UTF8&iwloc=&output=embed";

                        return (
                          <div className="overflow-hidden rounded-2xl border border-emerald-500/30 bg-card shadow-md">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/40 px-4 py-3">
                              <span className="inline-flex items-center gap-2 text-xs font-bold text-foreground">
                                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-500" />
                                {lang === "my"
                                  ? `Google Map တည်နေရာအကြိုကြည့်ရှုခြင်း (${editingBranch.cityMy || "Branch"})`
                                  : `Live Google Map Preview (${editingBranch.cityEn || "Branch"})`}
                              </span>

                              <a
                                href={mapLink}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-500 hover:text-zinc-950 dark:text-emerald-400 dark:hover:text-zinc-950"
                              >
                                <span>
                                  {lang === "my" ? "Google Maps တွင် ဖွင့်ကြည့်ရန်" : "Open in Google Maps"}
                                </span>
                                <ArrowRight className="size-3.5" />
                              </a>
                            </div>

                            <iframe
                              key={embedSrc}
                              title="Branch Map Preview"
                              src={embedSrc}
                              className="h-96 w-full border-0"
                              loading="lazy"
                              referrerPolicy="no-referrer-when-downgrade"
                            />
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </>
              )}
            </form>
          )}

          {/* ===================================================================== */}
          {/* TAB 2: Login Background & Logo သီးသန့်                                 */}
          {/* ===================================================================== */}
          {settingsSubTab === "appearance" && (
            <form
              onSubmit={handleSaveLoginTheme}
              className="space-y-6 rounded-3xl border border-emerald-500/25 bg-card p-6 shadow-xl sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold tracking-wider text-emerald-600 uppercase dark:text-emerald-400">
                    <Sparkles className="size-3.5" />
                    LOGIN APPEARANCE
                  </span>
                  <h2 className="mt-2 text-xl font-bold">
                    {lang === "my" ? "Login စာမျက်နှာ နောက်ခံပုံနှင့် Logo" : "Login Page Background & Logo"}
                  </h2>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 px-6 text-xs font-extrabold text-zinc-950 shadow-md"
                >
                  <Save className="size-4" />
                  <span>{lang === "my" ? "ပြောင်းလဲမှု သိမ်းမည်" : "Save Appearance"}</span>
                </button>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-3 rounded-2xl border border-emerald-500/25 bg-background/50 p-4">
                  <label className="flex items-center gap-2 text-xs font-bold">
                    <ImagePlus className="size-4 text-emerald-500" />
                    <span>
                      {lang === "my" ? "ညာဘက် နောက်ခံပုံ (Background)" : "Right Panel Background"}
                    </span>
                  </label>
                  <div className="relative h-44 w-full overflow-hidden rounded-xl border bg-zinc-950">
                    <img
                      src={loginBg}
                      alt="Preview"
                      className="h-full w-full object-cover opacity-80"
                    />
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        setBgFile(f);
                        setLoginBg(URL.createObjectURL(f));
                      }
                    }}
                    className="w-full cursor-pointer text-xs file:mr-3 file:cursor-pointer file:rounded-xl file:border-0 file:bg-emerald-500 file:px-3.5 file:py-1.5 file:font-bold file:text-zinc-950"
                  />
                </div>

                <div className="space-y-3 rounded-2xl border border-emerald-500/25 bg-background/50 p-4">
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 text-xs font-bold">
                      <Sparkles className="size-4 text-amber-500" />
                      <span>{lang === "my" ? "စိတ်ကြိုက် Brand Logo ပုံ" : "Custom Brand Logo"}</span>
                    </label>
                    {loginLogo && (
                      <button
                        type="button"
                        onClick={() => {
                          setLoginLogo("");
                          setLogoFile(null);
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-rose-500 hover:underline"
                      >
                        <RotateCcw className="size-3" />
                        {lang === "my" ? "မူလပုံ ပြန်ထားမည်" : "Reset Default"}
                      </button>
                    )}
                  </div>
                  <div className="flex h-44 w-full items-center justify-center rounded-xl border bg-zinc-950">
                    {loginLogo ? (
                      <img
                        src={loginLogo}
                        alt="Logo"
                        className="h-20 w-20 rounded-2xl bg-white object-contain p-2"
                      />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400">
                        <Sprout className="size-8" />
                      </div>
                    )}
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        setLogoFile(f);
                        setLoginLogo(URL.createObjectURL(f));
                      }
                    }}
                    className="w-full cursor-pointer text-xs file:mr-3 file:cursor-pointer file:rounded-xl file:border-0 file:bg-emerald-500 file:px-3.5 file:py-1.5 file:font-bold file:text-zinc-950"
                  />
                </div>
              </div>
            </form>
          )}

          {/* ===================================================================== */}
          {/* TAB 3: ပွဲရုံကိုယ်စားလှယ် Gmail နှင့် စာရင်းကိုင် Gmail သီးသန့်            */}
          {/* ===================================================================== */}
          {settingsSubTab === "brokers" && (
            <div className="space-y-8 rounded-3xl border border-amber-500/25 bg-card p-6 shadow-xl sm:p-8">
              {/* ပွဲရုံကိုယ်စားလှယ် Gmail */}
              <div className="space-y-4">
                <div className="border-b pb-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-[11px] font-bold tracking-wider text-amber-600 uppercase dark:text-amber-400">
                    <ShieldCheck className="size-3.5" />
                    BROKER WHITELIST
                  </span>
                  <h2 className="mt-2 text-xl font-bold">
                    {lang === "my"
                      ? "ခွင့်ပြုထားသော ပွဲရုံကိုယ်စားလှယ် Gmail စာရင်း"
                      : "Authorized Broker Gmail Whitelist"}
                  </h2>
                </div>

                <form onSubmit={handleAddBrokerEmail} className="flex flex-col gap-3 sm:flex-row">
                  <input
                    type="email"
                    required
                    value={newBrokerEmail}
                    onChange={(e) => setNewBrokerEmail(e.target.value)}
                    className="h-11 flex-1 rounded-xl border border-amber-500/35 bg-background px-4 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-400 px-6 text-xs font-extrabold text-zinc-950 shadow-sm transition hover:bg-amber-300"
                  >
                    <PlusCircle className="size-4" />
                    <span>{lang === "my" ? "ပွဲရုံ Gmail ထည့်မည်" : "Add Broker"}</span>
                  </button>
                </form>

                <div className="space-y-2.5">
                  {allowedBrokers.map((email) => (
                    <div
                      key={email}
                      className="flex items-center justify-between rounded-2xl border bg-background/60 px-4 py-3 text-sm"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex size-8 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500">
                          <CheckCircle2 className="size-4" />
                        </span>
                        <span className="font-mono font-semibold">{email}</span>
                      </div>
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => handleRemoveBrokerEmail(email)}
                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-700 hover:bg-rose-600 hover:text-white dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400"
                      >
                        <Trash2 className="size-3.5" />
                        <span>{lang === "my" ? "ဖျက်မည်" : "Remove"}</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* စာရင်းကိုင် Gmail */}
              <div className="space-y-4 border-t pt-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold tracking-wider text-emerald-500 uppercase">
                    <ShieldCheck className="size-3.5" />
                    ACCOUNTANT (IN-STORE POS) WHITELIST
                  </span>
                  <h3 className="mt-2 text-lg font-bold">
                    {lang === "my"
                      ? "ခွင့်ပြုထားသော စာရင်းကိုင် (Accountant) Gmail စာရင်း"
                      : "Authorized Accountant Gmail Whitelist"}
                  </h3>
                </div>

                <form
                  onSubmit={handleAddAccountantEmail}
                  className="flex flex-col gap-3 sm:flex-row"
                >
                  <input
                    type="email"
                    required
                    value={newAccountantEmail}
                    onChange={(e) => setNewAccountantEmail(e.target.value)}
                    className="h-11 flex-1 rounded-xl border border-emerald-500/35 bg-background px-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 text-xs font-extrabold text-zinc-950 shadow-sm transition hover:bg-emerald-400"
                  >
                    <PlusCircle className="size-4" />
                    <span>{lang === "my" ? "စာရင်းကိုင် ထည့်မည်" : "Add Accountant"}</span>
                  </button>
                </form>

                <div className="space-y-2">
                  {allowedAccountants.length === 0 ? (
                    <p className="rounded-2xl border border-dashed p-5 text-center text-xs text-muted-foreground">
                      {lang === "my"
                        ? "ခွင့်ပြုထားသော စာရင်းကိုင် Gmail မရှိသေးပါ"
                        : "No authorized accountant Gmail added yet"}
                    </p>
                  ) : (
                    allowedAccountants.map((email) => (
                      <div
                        key={email}
                        className="flex items-center justify-between rounded-2xl border bg-background/60 px-4 py-2.5 text-sm"
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex size-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-500">
                            <CheckCircle2 className="size-4" />
                          </span>
                          <span className="font-mono font-semibold">{email}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveAccountantEmail(email)}
                          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-700 hover:bg-rose-600 hover:text-white dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400"
                        >
                          <Trash2 className="size-3.5" />
                          <span>{lang === "my" ? "ဖျက်မည်" : "Remove"}</span>
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
          {/* ===================================================================== */}
          {/* TAB 5: စာရင်းကိုင် အများဆုံး လျှော့ပေးခွင့် သီးသန့် (POS Discount Limit)   */}
          {/* ===================================================================== */}
          {/* ===================================================================== */}
          {/* TAB 5: စာရင်းကိုင် အများဆုံး လျှော့ပေးခွင့် နှင့် Auto-Discount သတ်မှတ်ချက်   */}
          {/* ===================================================================== */}
          {settingsSubTab === "discount" && (
            <div className="space-y-6 rounded-3xl border border-amber-500/25 bg-card p-6 shadow-xl sm:p-8">
              <div className="border-b pb-4">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-[11px] font-bold tracking-wider text-amber-500 uppercase">
                  <SlidersHorizontal className="size-3.5" />
                  POS DISCOUNT SETTINGS
                </span>
                <h2 className="mt-2 text-xl font-bold">
                  {lang === "my"
                    ? "POS လျှော့ဈေး (Discount) ကန့်သတ်ချက်နှင့် အလိုအလျောက် နှုန်းထားများ"
                    : "POS Discount Limit & Auto-Discount Rules"}
                </h2>
              </div>

              {/* ၁။ စာရင်းကိုင် အများဆုံး လျှော့ပေးခွင့် (%) */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-foreground">
                  {lang === "my"
                    ? "၁။ စာရင်းကိုင် အများဆုံး လျှော့ပေးခွင့် (Max Staff Discount %)"
                    : "1. Maximum Staff POS Discount Limit (%)"}
                </label>
                <div className="relative flex w-full items-center sm:w-48">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={maxStaffDiscountPct}
                    onChange={(e) => setMaxStaffDiscountPct(e.target.value)}
                    className="h-12 w-full rounded-xl border border-amber-500/40 bg-background pr-10 pl-4 font-mono text-lg font-extrabold text-amber-500 outline-none focus:border-amber-500"
                  />
                  <span className="pointer-events-none absolute right-4 text-sm font-black text-muted-foreground">
                    %
                  </span>
                </div>
              </div>

              {/* ၂။ ဝယ်ယူမှု ပမာဏအလိုက် အလိုအလျောက် လျှော့ဈေး သတ်မှတ်ချက် */}
              <div className="space-y-3 border-t pt-5">
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    {lang === "my"
                      ? "၂။ ဘယ်လောက်ဝယ်ရင် ဘယ်နှစ် (%) လျှော့ပေးမည်နည်း (Auto-Discount)"
                      : "2. Auto-Discount Minimum Purchase & Percentage"}
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {lang === "my"
                      ? "POS တွင် Auto: ON ခလုတ် ဖွင့်ထားပါက သတ်မှတ်ပမာဏနှင့်အထက် ဝယ်ယူလျှင် အလိုအလျောက် တွက်ချက်လျှော့ပေးပါမည်။"
                      : "When Auto: ON is toggled in POS, purchases at or above this amount receive this discount."}
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-muted-foreground">
                      {lang === "my" ? "အနည်းဆုံး ဝယ်ယူရမည့် ပမာဏ (ကျပ်)" : "Minimum Purchase Amount (MMK)"}
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="10000"
                      placeholder="500000"
                      value={autoMinAmount}
                      onChange={(e) => setAutoMinAmount(e.target.value)}
                      className="h-12 w-full rounded-xl border border-amber-500/40 bg-background px-4 font-mono text-base font-extrabold text-foreground outline-none focus:border-amber-500"
                    />
                    <p className="text-xs font-extrabold text-emerald-500">
                      = {Number(autoMinAmount || 0).toLocaleString("en-US")} ကျပ် (
                      {lang === "my"
                        ? `${(Number(autoMinAmount || 0) / 100000).toLocaleString("en-US")} သိန်း`
                        : `${Number(autoMinAmount || 0).toLocaleString("en-US")} MMK`}
                      )
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-muted-foreground">
                      {lang === "my" ? "လျှော့ပေးမည့် ရာခိုင်နှုန်း (%)" : "Auto Discount Percentage (%)"}
                    </label>
                    <div className="relative flex items-center">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        placeholder="5"
                        value={autoDiscountPct}
                        onChange={(e) => setAutoDiscountPct(e.target.value)}
                        className="h-12 w-full rounded-xl border border-amber-500/40 bg-background pr-10 pl-4 font-mono text-base font-extrabold text-amber-500 outline-none focus:border-amber-500"
                      />
                      <span className="pointer-events-none absolute right-4 text-sm font-black text-muted-foreground">
                        %
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={async () => {
                    setLoading(true);
                    setMsg("");
                    try {
                      const res = await fetch(`${API_BASE}/api/shop-info/update`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          password: adminPassword || sessionStorage.getItem("leyar_admin_pw") || "",
                          maxStaffDiscountPct: Math.min(
                            100,
                            Math.max(0, Number(maxStaffDiscountPct || 0)),
                          ),
                          autoMinAmount: Math.max(0, Number(autoMinAmount || 0)),
                          autoDiscountPct: Math.min(100, Math.max(0, Number(autoDiscountPct || 0))),
                        }),
                      });
                      const data = await res.json().catch(() => ({}));
                      if (res.ok && data.success !== false) {
                        setMsg(
                          lang === "my"
                            ? `✅ Discount ဆက်တင်များ သိမ်းဆည်းပြီးပါပြီ (${Number(autoMinAmount).toLocaleString()} Ks အထက် ${autoDiscountPct}%)`
                            : `✅ Discount settings saved (${autoDiscountPct}% above ${Number(autoMinAmount).toLocaleString()} Ks)`,
                        );
                      } else {
                        setMsg(`❌ ${data.message || `Error (${res.status}): သိမ်းဆည်းမရပါ`}`);
                      }
                    } catch {
                      setMsg("❌ Server ချိတ်ဆက်မှု မရပါ");
                    }
                    setLoading(false);
                  }}
                  className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-400 px-6 text-xs font-extrabold text-zinc-950 shadow-sm transition hover:bg-amber-300 disabled:opacity-50"
                >
                  <Save className="size-4" />
                  <span>{lang === "my" ? "Discount ဆက်တင်များ သိမ်းမည်" : "Save Settings"}</span>
                </button>
              </div>
            </div>
          )}

          {/* ===================================================================== */}
          {/* TAB 4: ငွေပေးချေမှု QR Code နှင့် အကောင့်များ သီးသန့် Tab               */}
          {/* ===================================================================== */}
          {settingsSubTab === "payments" && (
            <div className="space-y-6 rounded-3xl border border-sky-500/25 bg-card p-6 shadow-xl sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-[11px] font-bold tracking-wider text-sky-600 uppercase dark:text-sky-400">
                    <Sparkles className="size-3.5" />
                    DIGITAL PAYMENT GATEWAYS
                  </span>
                  <h2 className="mt-2 text-xl font-bold">
                    {lang === "my"
                      ? "ငွေပေးချေမှု QR Code နှင့် အကောင့်နံပါတ်များ"
                      : "Payment QR Codes & Account Numbers"}
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {lang === "my"
                      ? "ဝယ်သူများ ငွေလွှဲရာတွင် မြင်ရမည့် KBZPay / WavePay / AYA Pay / CB Pay အကောင့်နှင့် QR Code ပုံများ"
                      : "Manage digital wallet account names, phone numbers, and QR codes shown at checkout."}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={loading}
                  onClick={handleSavePaymentAccounts}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-sky-400 to-cyan-300 px-5 text-xs font-extrabold text-zinc-950 shadow-md transition hover:brightness-105"
                >
                  <Save className="size-4" />
                  <span>{lang === "my" ? "အကောင့်များ သိမ်းမည်" : "Save Accounts"}</span>
                </button>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                {paymentAccounts.map((acc, idx) => (
                  <div
                    key={acc.id}
                    className="space-y-4 rounded-2xl border border-emerald-500/20 bg-background/60 p-5 shadow-xs"
                  >
                    {/* Brand Logo & QR Upload Button */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-white p-1 shadow-xs">
                          <img
                            src={
                              acc.logoImage || `/payments/${String(acc.id || "").toLowerCase()}.png`
                            }
                            alt={acc.label}
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                              const fallback = e.currentTarget.nextElementSibling as HTMLElement;
                              if (fallback) fallback.style.display = "flex";
                            }}
                            className="h-full w-full object-contain"
                          />
                          <span
                            style={{ display: "none" }}
                            className={`h-full w-full items-center justify-center rounded-lg text-[11px] font-black ${acc.badgeBg}`}
                          >
                            {acc.badgeText || acc.id}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-bold text-foreground">{acc.label}</p>
                          <p className="text-[11px] text-muted-foreground">Mobile Wallet</p>
                        </div>
                      </div>

                      <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 text-xs font-bold text-emerald-700 transition hover:bg-emerald-500 hover:text-zinc-950 dark:text-emerald-300 dark:hover:text-zinc-950">
                        <ImagePlus className="size-3.5" />
                        <span>{lang === "my" ? "QR ပုံတင်ရန်" : "Upload QR"}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleUploadQrImage(acc.id, e.target.files?.[0])}
                        />
                      </label>
                    </div>

                    {/* Account Name & Phone Inputs */}
                    <div className="space-y-3">
                      <div>
                        <label className="mb-1.5 block text-[11px] font-bold text-muted-foreground">
                          {lang === "my" ? "အကောင့်အမည် (Account Name)" : "Account Name"}
                        </label>
                        <input
                          type="text"
                          value={acc.accountName}
                          onChange={(e) =>
                            setPaymentAccounts((prev) =>
                              prev.map((p, i) =>
                                i === idx ? { ...p, accountName: e.target.value } : p,
                              ),
                            )
                          }
                          className="h-10 w-full rounded-xl border border-emerald-500/30 bg-background px-3.5 text-xs font-bold outline-none focus:border-emerald-500"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-[11px] font-bold text-muted-foreground">
                          {lang === "my" ? "အကောင့်ဖုန်းနံပါတ် (Phone Number)" : "Account Phone"}
                        </label>
                        <input
                          type="text"
                          value={acc.accountPhone}
                          onChange={(e) =>
                            setPaymentAccounts((prev) =>
                              prev.map((p, i) =>
                                i === idx ? { ...p, accountPhone: e.target.value } : p,
                              ),
                            )
                          }
                          className="h-10 w-full rounded-xl border border-emerald-500/30 bg-background px-3.5 font-mono text-xs font-bold outline-none focus:border-emerald-500"
                        />
                      </div>
                    </div>

                    {/* QR Preview (ကြီးကြီးနှင့် ကြည်လင်ပြတ်သားစွာ ပြသရန်) */}
                    {acc.qrImage && (
                      <div className="flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-emerald-500/30 bg-white p-4 shadow-sm">
                        <a
                          href={acc.qrImage}
                          target="_blank"
                          rel="noreferrer"
                          title={lang === "my" ? "ပုံအကြီးချဲ့ကြည့်ရန် နှိပ်ပါ" : "Click to enlarge"}
                          className="group relative block overflow-hidden rounded-xl"
                        >
                          <img
                            src={acc.qrImage}
                            alt={acc.label}
                            className="h-64 w-64 object-contain transition-transform duration-200 group-hover:scale-105"
                          />
                        </a>
                        <a
                          href={acc.qrImage}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] font-bold text-emerald-700 hover:underline"
                        >
                          {lang === "my" ? "🔍 ပုံအပြည့် ချဲ့ကြည့်ရန်" : "🔍 View Full Size QR"}
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </main>
  );
}

import { Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { BrandLogo } from "./BrandLogo";
import { API_BASE } from "../lib/api";

import {
  CheckCircle2,
  Moon,
  Pause,
  Play,
  Printer,
  ScanBarcode,
  ShieldCheck,
  ShoppingBasket,
  Sprout,
  Store,
  Sun,
  TrendingDown,
  TrendingUp,
  User,
  Copy,
  ImagePlus,
  QrCode,
  Upload,
  Wallet,
  Banknote,
  BookOpenCheck,
  Smartphone,
  AlertTriangle,
  Phone,
  Percent,
  Truck,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { toast } from "sonner";
import { useLang } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { useTheme } from "@/lib/theme";
import { money, priceLine, num, ticker as fallbackTicker } from "@/lib/data";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";

type LiveTickerItem = {
  id?: number;
  name: { en: string; my: string };
  buyPrice?: number;
  buyChange?: number;
  sellPrice?: number;
  sellChange?: number;
  price: number;
  unit: string;
  change: number;
};

const getSmartTickerUnit = (item: LiveTickerItem) => {
  const enName = String(item?.name?.en || "").toLowerCase();
  const isBasket =
    item?.unit === "basket" ||
    enName.includes("sesame") ||
    enName.includes("pea") ||
    enName.includes("gram") ||
    enName.includes("groundnut") ||
    enName.includes("bean");

  return isBasket ? "basket" : "viss";
};

function Ticker() {
  const { lang, t } = useLang();
  const [paused, setPaused] = useState(false);
  const [liveTicker, setLiveTicker] = useState<LiveTickerItem[]>(fallbackTicker);

  useEffect(() => {
    const loadPrices = () => {
      fetch(`${API_BASE}/api/ticker`)
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data) && data.length > 0) {
            setLiveTicker(data);
          }
        })
        .catch(() => {});
    };

    loadPrices();
    const interval = setInterval(loadPrices, 10000);
    return () => clearInterval(interval);
  }, []);

  const items = [...liveTicker, ...liveTicker];

  return (
    <div className="flex items-center gap-2 bg-primary text-primary-foreground text-sm">
      <span className="shrink-0 bg-accent px-3 py-2 font-semibold text-accent-foreground">
        {t("todayPrices")}
      </span>
      <div className="relative min-w-0 flex-1 overflow-hidden">
        <div className="ticker-track flex w-max gap-8 py-2" data-paused={paused}>
          {items.map((i, n) => {
            const buy = i.buyPrice ?? i.price;
            const buyCh = i.buyChange ?? i.change;
            const sell = i.sellPrice ?? i.price;
            const sellCh = i.sellChange ?? i.change;
            const smartUnit = getSmartTickerUnit(i);
            return (
              <span key={n} className="flex items-center gap-2 whitespace-nowrap">
                <b>{i.name[lang]}</b>
                <span className="opacity-90">
                  {lang === "my" ? "ဝယ်" : "Buy"}: {priceLine(buy, smartUnit, lang)}
                </span>
                <span
                  className={
                    buyCh >= 0
                      ? "inline-flex items-center gap-0.5 rounded bg-emerald-950/85 px-1.5 py-0.5 text-xs font-extrabold text-lime-300"
                      : "inline-flex items-center gap-0.5 rounded bg-rose-950/90 px-1.5 py-0.5 text-xs font-extrabold text-rose-200"
                  }
                >
                  {buyCh >= 0 ? (
                    <TrendingUp className="size-3.5" />
                  ) : (
                    <TrendingDown className="size-3.5" />
                  )}
                  {num(Math.abs(buyCh), lang)}%
                </span>
                <span className="opacity-50">|</span>
                <span className="opacity-90">
                  {lang === "my" ? "ရောင်း" : "Sell"}: {priceLine(sell, smartUnit, lang)}
                </span>
                <span
                  className={
                    sellCh >= 0
                      ? "inline-flex items-center gap-0.5 rounded bg-emerald-950/85 px-1.5 py-0.5 text-xs font-extrabold text-lime-300"
                      : "inline-flex items-center gap-0.5 rounded bg-rose-950/90 px-1.5 py-0.5 text-xs font-extrabold text-rose-200"
                  }
                >
                  {sellCh >= 0 ? (
                    <TrendingUp className="size-3.5" />
                  ) : (
                    <TrendingDown className="size-3.5" />
                  )}
                  {num(Math.abs(sellCh), lang)}%
                </span>
              </span>
            );
          })}
        </div>
      </div>
      <button
        onClick={() => setPaused(!paused)}
        aria-label={paused ? "Play price ticker" : "Pause price ticker"}
        className="shrink-0 px-3 py-2 opacity-80 hover:opacity-100"
      >
        {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
      </button>
    </div>
  );
}

type PaymentAccountInfo = {
  id: string;
  label: string;
  accountName: string;
  accountPhone: string;
  qrImage: string;
  logoImage?: string;
  color: string;
  badgeText: string;
  badgeBg: string;
};

const DEFAULT_PAY_ACCOUNTS: PaymentAccountInfo[] = [
  {
    id: "KPAY",
    label: "KBZPay",
    accountName: "U Than Tun (Lèyar Market)",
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
    accountName: "U Than Tun (Lèyar Market)",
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
    accountName: "U Than Tun (Lèyar Market)",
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
    accountName: "U Than Tun (Lèyar Market)",
    accountPhone: "09 790 001 111",
    qrImage: "",
    logoImage: "/payments/cbpay.png",
    color: "bg-[#007A33] text-white border-[#007A33]",
    badgeText: "CB",
    badgeBg: "bg-[#007A33] text-white",
  },
];

type ReceiptData = {
  slipNo: string;
  createdAt: string;
  customerName: string;
  phone: string;
  address: string;
  orderChannel: string;
  paymentMethod: string;
  transactionId?: string | undefined;
  paymentSlipUrl?: string | undefined;
  discount?: number | undefined;
  discountPct?: number | undefined;
  extraCharges?: number | undefined;

  items: {
    id: string;
    name: string;
    unit?: string | undefined;
    price: number;
    qty: number;
    subtotal: number;
  }[];
  totalAmount: number;
  cashReceived?: number | undefined;
  changeAmount?: number | undefined;
};
function CartSheet() {
    const { t, lang } = useLang();
  const { catalog, lines, count, total, add, setQty, clear } = useCart();
  const { user, isAdmin, adminPassword } = useAuth();

  const canUsePos = isAdmin || user?.role === "accountant";
  const isBroker = user?.role === "broker";

  const [open, setOpen] = useState(false);

  const [mode, setMode] = useState<"ONLINE" | "POS" | "ORDERS_LIST">("ONLINE");
  const [onlineOrders, setOnlineOrders] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [orderFilter, setOrderFilter] = useState<"ALL" | "PENDING" | "VERIFIED">("ALL");

   const fetchOnlineOrdersList = async () => {
    setLoadingOrders(true);
    try {
      const res = await fetch(`${API_BASE}/api/orders`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setOnlineOrders(data);
      }
    } catch {}
    setLoadingOrders(false);
  };

  useEffect(() => {
    if (open && canUsePos) {
      fetchOnlineOrdersList();
    }
  }, [open, canUsePos]);


  useEffect(() => {
    if (open && canUsePos) {
      fetchOnlineOrdersList();
    }
  }, [open, canUsePos]);

  const handleVerifyOrder = async (orderId: number, status: "verified" | "rejected") => {
    try {
      const pw = adminPassword || sessionStorage.getItem("leyar_admin_pw") || "";
      const userEmail = (user as any)?.email || "";
      const res = await fetch(`${API_BASE}/api/orders/verify-payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: orderId,
          paymentStatus: status,
          password: pw,
          email: userEmail,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success !== false) {
        toast.success(
          status === "verified"
            ? lang === "my"
              ? "✅ ငွေလက်ခံ အတည်ပြုပြီးပါပြီ"
              : "✅ Order verified!"
            : lang === "my"
              ? "🚫 အော်ဒါ ပယ်ဖျက်ပြီးပါပြီ"
              : "🚫 Order rejected",
        );
        fetchOnlineOrdersList();
      } else {
        toast.error(`❌ ${data.message || "အော်ဒါ အတည်ပြု၍ မရပါ"}`);
      }
    } catch {
      toast.error("Server ချိတ်ဆက်မှု မရပါ");
    }
  };



  const handlePrintExistingOrder = (o: any) => {
    setReceipt({
      slipNo: `ORD-${String(o.id).padStart(4, "0")}`,
      createdAt: o.createdAt || new Date().toISOString(),
      customerName: o.customerName,
      phone: o.phone,
      address: o.address || "-",
      orderChannel: o.orderChannel || "ONLINE",
      paymentMethod: o.paymentMethod || "COD",
      transactionId: o.transactionId || undefined,
      paymentSlipUrl: o.paymentSlipUrl || undefined,
      items: (o.items || []).map((it: any) => ({
        id: String(it.id || ""),
        name: it.nameMy || it.name || it.nameEn || "",
        price: Number(it.price || 0),
        qty: Number(it.qty || 1),
        subtotal: Number(it.price || 0) * Number(it.qty || 1),
      })),
      totalAmount: Number(o.totalAmount || 0),
    });
  };

  const [barcodeInput, setBarcodeInput] = useState("");
  const [cashReceived, setCashReceived] = useState("");
  const [discountAmount, setDiscountAmount] = useState("");
  const [autoDiscountEnabled, setAutoDiscountEnabled] = useState(false);
  const [autoMinAmount, setAutoMinAmount] = useState<number>(7000000);
  const [autoDiscountPct, setAutoDiscountPct] = useState<number>(5);

  const [extraCharges, setExtraCharges] = useState("");

  const [posPayType, setPosPayType] = useState<"CASH" | "DIGITAL" | "CREDIT">("CASH");
  const [posDigitalId, setPosDigitalId] = useState("KPAY");

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  const [payAccounts, setPayAccounts] = useState<PaymentAccountInfo[]>(DEFAULT_PAY_ACCOUNTS);
  const [maxStaffDiscountPct, setMaxStaffDiscountPct] = useState<number>(10);

  const [paymentMethod, setPaymentMethod] = useState<string>("KPAY");
  const [transactionId, setTransactionId] = useState("");
  const [paymentSlipUrl, setPaymentSlipUrl] = useState("");
  const [uploadingSlip, setUploadingSlip] = useState(false);

  const [ordering, setOrdering] = useState(false);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  useEffect(() => {
    if (!open) return;
    fetch(`${API_BASE}/api/shop-info?t=${Date.now()}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data?.paymentAccounts) && data.paymentAccounts.length > 0) {
          setPayAccounts(data.paymentAccounts);
        }
        if (data?.maxStaffDiscountPct !== undefined) {
          setMaxStaffDiscountPct(Number(data.maxStaffDiscountPct));
        }
        if (data?.autoMinAmount !== undefined) {
          setAutoMinAmount(Number(data.autoMinAmount));
        }
        if (data?.autoDiscountPct !== undefined) {
          setAutoDiscountPct(Number(data.autoDiscountPct));
        }
      })
      .catch(() => {});
  }, [open]);
 // သာမန်ဝယ်သူ (Customer) အကောင့် ဝင်ထားပါက အမည်၊ ဖုန်းနှင့် လိပ်စာ အလိုအလျောက် ဖြည့်ပေးခြင်း
  useEffect(() => {
    if (!open || !user || isAdmin || canUsePos || isBroker) return;
    const u = user as any;
    if (!customerName && u.name) setCustomerName(u.name);
    if (!phone && u.phone) setPhone(u.phone);
    if (!address && u.address) setAddress(u.address);
  }, [open, user, isAdmin, canUsePos, isBroker]);
  // ဝယ်ယူမှု ပမာဏ ပြည့်မီမှသာ Auto: ON ဖြစ်ပြီး အောက်ပြန်လျော့သွားပါက ချက်ချင်း Discount ပြုတ်သွားစေခြင်း
  useEffect(() => {
    const minReq = Number(autoMinAmount || 0);
    const pct = Number(autoDiscountPct || 0);

    if (total >= minReq && minReq > 0 && pct > 0) {
      setAutoDiscountEnabled(true);
      const calculatedDiscount = Math.floor(total * (pct / 100));
      setDiscountAmount(calculatedDiscount > 0 ? String(calculatedDiscount) : "");
    } else {
      setAutoDiscountEnabled(false);
      setDiscountAmount("");
    }
  }, [total, autoMinAmount, autoDiscountPct]);

  useEffect(() => {
    if (user?.role === "user" && mode === "ONLINE") {
      setCustomerName((prev) => prev || user.fullName || "");
      setPhone((prev) => prev || user.phone || "");
      setAddress((prev) => prev || user.address || "");
    } else {
      setCustomerName("");
      setPhone("");
      setAddress("");
    }
  }, [user, mode]);

  const handleBarcodeScan = (e: React.FormEvent) => {
    e.preventDefault();
    const code = barcodeInput.trim().toLowerCase();
    if (!code) return;

    const matched = catalog.find(
      (p) =>
        p.id.toLowerCase() === code ||
        p.name.en.toLowerCase().includes(code) ||
        p.name.my.toLowerCase().includes(code),
    );

    if (matched) {
      if (matched.inStock === false) {
        toast.error(lang === "my" ? "⚠️ ဤပစ္စည်း လက်ကျန်ပြတ်နေပါသည်" : "⚠️ Out of stock");
      } else {
        add(matched.id);
        toast.success(`+1 ${matched.name[lang]}`);
      }
      setBarcodeInput("");
    } else {
      toast.error(lang === "my" ? "❌ ဤကုဒ်ဖြင့် ပစ္စည်း မတွေ့ပါ" : "❌ Product not found");
    }
  };

  const handleSlipUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingSlip(true);
    try {
      const compressedSlip: string = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (ev) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement("canvas");
            const maxSize = 600;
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
            resolve(canvas.toDataURL("image/jpeg", 0.75));
          };
          img.onerror = () => reject(new Error("ပုံဖတ်၍ မရပါ"));
          img.src = String(ev.target?.result || "");
        };
        reader.onerror = () => reject(new Error("ဖိုင်ဖတ်၍ မရပါ"));
        reader.readAsDataURL(file);
      });

      setPaymentSlipUrl(compressedSlip);
      toast.success(lang === "my" ? "✅ ငွေလွှဲပြေစာ ပုံတင်ပြီးပါပြီ" : "✅ Payment slip uploaded");
    } catch {
      toast.error(lang === "my" ? "❌ ပုံတင်၍ မရပါ" : "❌ Failed to upload slip");
    }
    setUploadingSlip(false);
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lines.length === 0) return;

    const isPos = canUsePos && mode === "POS";
    const activeMethod = isPos
      ? posPayType === "DIGITAL"
        ? posDigitalId
        : posPayType
      : paymentMethod;

    const isDigital = ["KPAY", "WAVEPAY", "AYAPAY", "CBPAY"].includes(activeMethod);
    if (!isPos && isDigital) {
      const cleanTx = transactionId.trim();
      if (!paymentSlipUrl && !cleanTx) {
        toast.error(
          lang === "my"
            ? "⚠️ ငွေလွှဲပြေစာ (Screenshot) တင်ပေးပါ သို့မဟုတ် Transaction ID (နောက်ဆုံး ဂဏန်း ၆ လုံး) ဖြည့်ပါ"
            : "⚠️ Please upload payment slip or enter 6-digit Transaction ID",
        );
        return;
      }
      if (cleanTx && !/^\d{6}$/.test(cleanTx)) {
        toast.error(
          lang === "my"
            ? "⚠️ Transaction ID သည် နောက်ဆုံး ဂဏန်း (၆) လုံး အတိအကျ ဖြစ်ရပါမည် (ဥပမာ - 482910)"
            : "⚠️ Transaction ID must be exactly 6 digits",
        );
        return;
      }
    }


    setOrdering(true);
    try {
      const res = await fetch("https://leyar-market-api.onrender.com/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderChannel: isPos ? "POS" : "ONLINE",
          paymentMethod: activeMethod,
          transactionId: isDigital ? transactionId.trim() : "",
          paymentSlipUrl: isDigital ? paymentSlipUrl : "",
          customerName: isPos ? customerName || "ဆိုင်တွင်းဝယ်သူ" : customerName,
          phone: isPos ? phone || "-" : phone,
          address: isPos ? "ဆိုင်ကောင်တာ (In-Store POS)" : address,
          discount: isPos ? Math.max(0, Number(discountAmount || 0)) : 0,
          extraCharges: isPos ? Math.max(0, Number(extraCharges || 0)) : 0,
          totalAmount: isPos
            ? Math.max(
                0,
                total -
                  Math.max(0, Number(discountAmount || 0)) +
                  Math.max(0, Number(extraCharges || 0)),
              )
            : total,

          items: lines.map((l) => ({
            id: l.id,
            name: l.product.name.my,
            nameMy: l.product.name.my,
            nameEn: l.product.name.en,
            unit: l.product.unit.my,
            qty: l.qty,
            price: l.product.price,
          })),
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        const paid = Number(cashReceived || 0);
        const finalTotal = Number(data.totalAmount ?? total);
        setReceipt({
          slipNo: data.slipNo || `ORD-${String(data.orderId).padStart(4, "0")}`,
          createdAt: data.createdAt || new Date().toISOString(),
          customerName: data.customerName || customerName || "ဆိုင်တွင်းဝယ်သူ",
          phone: data.phone || phone || "-",
          address: data.address || address || "ဆိုင်ကောင်တာ (POS)",
          orderChannel: data.orderChannel || (isPos ? "POS" : "ONLINE"),
          paymentMethod: data.paymentMethod || activeMethod,
          transactionId: data.transactionId || transactionId || undefined,
          paymentSlipUrl: data.paymentSlipUrl || paymentSlipUrl || undefined,
          items:
            data.items ||
            lines.map((l) => ({
              id: l.id,
              name: l.product.name.my,
              unit: l.product.unit.my,
              price: l.product.price,
              qty: l.qty,
              subtotal: l.qty * l.product.price,
            })),
          discount: Math.max(0, Number(data.discount ?? (isPos ? discountAmount : 0) ?? 0)),
          discountPct:
            Number(data.discountPct ?? 0) ||
            (Number(discountAmount || 0) > 0 && total > 0
              ? Math.round((Number(discountAmount || 0) / total) * 1000) / 10
              : 0),
          extraCharges: Math.max(
            0,
            Number(data.extraCharges ?? (isPos ? extraCharges : 0) ?? 0),
          ),
          totalAmount: finalTotal,
          cashReceived: paid > 0 ? paid : undefined,
          changeAmount: paid >= finalTotal ? paid - finalTotal : undefined,
        });


        toast.success(
          isPos
            ? lang === "my"
              ? `✅ ပြေစာ ${data.slipNo || "#" + data.orderId} ငွေရှင်းပြီးပါပြီ!`
              : `✅ POS Sale #${data.orderId} completed!`
            : lang === "my"
              ? `✅ အော်ဒါ ${data.slipNo || "#" + data.orderId} အောင်မြင်စွာ တင်ပြီးပါပြီ!`
              : `✅ Order #${data.orderId} placed successfully!`,
        );

        clear();
        setCashReceived("");
        setDiscountAmount("");
        setExtraCharges("");
        setTransactionId("");
        setPaymentSlipUrl("");
        if (!user) {
          setCustomerName("");
          setPhone("");
          setAddress("");
        }
      } else {
        toast.error(data.message || "အော်ဒါတင်မရပါ");
      }
    } catch {
      toast.error("Backend Server ပိတ်နေပါသည်");
    }
    setOrdering(false);
  };
  const handlePrintSlip = () => {
    if (!receipt) return;
    const disc = Number(receipt.discount || 0);
    const chg = Number(receipt.extraCharges || 0);
    const subTotal = receipt.totalAmount + disc - chg;

    const itemRows = receipt.items
      .map(
        (it) => `
        <tr>
          <td style="padding: 6px 0;">${it.name}</td>
          <td style="padding: 6px 0; text-align: center; font-weight: bold;">${it.qty}</td>
          <td style="padding: 6px 0; text-align: right;">${Number(it.subtotal).toLocaleString()} Ks</td>
        </tr>`,
      )
      .join("");

    const html = `
      <!doctype html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>Receipt ${receipt.slipNo}</title>
          <style>
            body { font-family: sans-serif; width: 320px; margin: 0 auto; padding: 16px; color: #111; }
            .center { text-align: center; }
            .line { border-top: 1px dashed #666; margin: 10px 0; }
            .row { display: flex; justify-content: space-between; font-size: 13px; margin: 4px 0; }
            table { width: 100%; border-collapse: collapse; font-size: 13px; }
            th { border-bottom: 1px dashed #666; padding-bottom: 6px; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="center">
            <h2 style="margin: 0;">Lèyar Market (လယ်ယာဈေး)</h2>
            <p style="margin: 4px 0 0; font-size: 12px; color: #555;">စိုက်ပျိုးရေးဆေးနှင့် ကိရိယာ အရောင်းပြေစာ</p>
          </div>
          <div class="line"></div>
          <div class="row"><span>Slip No:</span><b>${receipt.slipNo}</b></div>
          <div class="row"><span>ရက်စွဲ:</span><span>${new Date(receipt.createdAt).toLocaleString("en-GB")}</span></div>
          <div class="row"><span>ငွေပေးချေမှု:</span><b>${receipt.paymentMethod}</b></div>
          ${receipt.transactionId ? `<div class="row"><span>Ref / Txn ID:</span><b>${receipt.transactionId}</b></div>` : ""}
          <div class="row"><span>ဝယ်သူ:</span><span>${receipt.customerName}</span></div>
          <div class="row"><span>ဖုန်း:</span><span>${receipt.phone}</span></div>
          <div class="line"></div>
          <table>
            <thead>
              <tr>
                <th style="text-align: left;">ပစ္စည်း</th>
                <th style="text-align: center;">အရေအတွက်</th>
                <th style="text-align: right;">သင့်ငွေ</th>
              </tr>
            </thead>
            <tbody>${itemRows}</tbody>
          </table>
          <div class="line"></div>
          <div class="row"><span>မူရင်း ကျသင့်ငွေ (Subtotal):</span><b>${subTotal.toLocaleString()} ကျပ်</b></div>
          <div class="row"><span>လျှော့ဈေး (Discount ${receipt.discountPct ? receipt.discountPct + "%" : ""}):</span><span>- ${disc.toLocaleString()} ကျပ်</span></div>
          <div class="row"><span>${receipt.orderChannel === "POS" ? "ပို့ခ / တင်ချခ (Charges):" : "ပို့ဆောင်ခ (Delivery Fee):"}</span><span>+ ${chg.toLocaleString()} ကျပ်</span></div>
          <div class="line"></div>
          <div class="row" style="font-size: 16px; font-weight: bold;">
            <span>စုစုပေါင်း:</span>
            <span>${Number(receipt.totalAmount).toLocaleString()} ကျပ်</span>
          </div>
          ${receipt.cashReceived !== undefined ? `<div class="row"><span>ပေးငွေ (Cash):</span><span>${Number(receipt.cashReceived).toLocaleString()} ကျပ်</span></div>` : ""}
          ${receipt.changeAmount !== undefined ? `<div class="row"><span>ပြန်အမ်းငွေ (Change):</span><b>${Number(receipt.changeAmount).toLocaleString()} ကျပ်</b></div>` : ""}
          <div class="line"></div>
          <p class="center" style="font-size: 12px; color: #555; margin-top: 12px;">ဝယ်ယူအားပေးမှုကို အထူးပင်ကျေးဇူးတင်ရှိပါသည်</p>
          <script>window.onload = () => { window.print(); };</script>
        </body>
      </html>
    `;

    const win = window.open("", "_blank", "width=400,height=650");
    if (win) {
      win.document.write(html);
      win.document.close();
    }
  };


  const selectedPay = payAccounts.find((p) => p.id === paymentMethod) || payAccounts[0];
  const changeDue = Number(cashReceived || 0) - total;

  return (
    <Dialog
      open={open}
      onOpenChange={(val) => {
        setOpen(val);
        if (!val) setReceipt(null);
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="relative h-9 cursor-pointer">
          <ShoppingBasket className="size-4" />
          <span className="hidden sm:inline">{t("cart")}</span>
          {count > 0 && (
            <span className="absolute -top-2 -right-2 grid size-5 place-items-center rounded-full bg-accent text-xs font-bold text-accent-foreground">
              {num(count, lang)}
            </span>
          )}
        </Button>
      </DialogTrigger>

      {/* True Full-Screen Responsive Checkout Modal */}
      <DialogContent className="fixed inset-0 top-0 left-0 flex h-[100dvh] w-screen max-w-none translate-x-0 translate-y-0 flex-col overflow-hidden rounded-none border-0 bg-card p-0 shadow-2xl sm:max-w-none">
        {/* 1. Responsive Header */}
        <DialogHeader className="flex shrink-0 flex-col gap-3 border-b bg-secondary/25 px-4 py-3.5 pr-12 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-500">
              <ShoppingBasket className="size-5" />
            </div>
            <div className="text-left">
              <DialogTitle className="text-base font-extrabold leading-snug sm:text-xl">
                {lang === "my" ? "ဈေးဝယ်ခြင်းတောင်းနှင့် ငွေပေးချေမှု" : "Shopping Cart & Checkout"}
              </DialogTitle>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {lang === "my"
                  ? `ရွေးချယ်ထားသော ပစ္စည်း (${num(count, lang)}) ခု`
                  : `${count} item(s) in your cart`}
              </p>
            </div>
          </div>

          {canUsePos && (
            <div className="flex w-full items-center gap-1 overflow-x-auto rounded-xl border bg-background p-1 text-xs shadow-sm lg:w-auto">
              <button
                type="button"
                onClick={() => {
                  setReceipt(null);
                  setMode("ONLINE");
                }}
                className={`shrink-0 cursor-pointer rounded-lg px-3 py-1.5 font-bold transition ${
                  mode === "ONLINE"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {lang === "my" ? "Online အော်ဒါ" : "Online Order"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setReceipt(null);
                  setMode("POS");
                }}
                className={`shrink-0 cursor-pointer rounded-lg px-3 py-1.5 font-bold transition ${
                  mode === "POS"
                    ? "bg-emerald-600 text-white"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {lang === "my" ? "ဆိုင်တွင်း POS" : "In-Store POS"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setReceipt(null);
                  setMode("ORDERS_LIST");
                  fetchOnlineOrdersList();
                }}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 font-bold transition ${
                  mode === "ORDERS_LIST"
                    ? "bg-amber-400 text-zinc-950"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <span>{lang === "my" ? "Online အော်ဒါစာရင်း" : "Customer Orders"}</span>
                {onlineOrders.filter(
                  (o) =>
                    o.orderChannel !== "POS" &&
                    o.paymentStatus !== "verified" &&
                    o.paymentStatus !== "rejected",
                ).length > 0 && (
                  <span className="rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                    {
                      onlineOrders.filter(
                        (o) =>
                          o.orderChannel !== "POS" &&
                          o.paymentStatus !== "verified" &&
                          o.paymentStatus !== "rejected",
                      ).length
                    }
                  </span>
                )}
              </button>
            </div>
          )}
        </DialogHeader>
              {/* 2. Digital Voucher Slip */}
        {receipt ? (
          <div className="flex-1 overflow-y-auto px-4 pt-6 pb-20 sm:px-6">
            <div className="mx-auto w-full max-w-lg rounded-3xl border border-emerald-500/35 bg-secondary/25 p-6 text-sm shadow-xl sm:p-7">
              <div className="mb-4 flex items-center justify-between border-b border-dashed pb-4">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="size-7 shrink-0 text-emerald-500" />
                  <div>
                    <p className="text-base font-extrabold leading-relaxed text-foreground">
                      {receipt.orderChannel === "POS"
                        ? lang === "my"
                          ? "ငွေရှင်းပြီးပါပြီ (အရောင်းပြေစာ)"
                          : "Sale Completed (POS Receipt)"
                        : lang === "my"
                          ? "အော်ဒါ အတည်ပြုပြီးပါပြီ"
                          : "Order Confirmed"}
                    </p>
                    <p className="font-mono text-base font-extrabold text-primary">
                      {receipt.slipNo}
                    </p>
                  </div>
                </div>
                <span className="rounded-lg bg-primary/15 px-3 py-1 text-xs font-extrabold text-primary">
                  {receipt.paymentMethod}
                </span>
              </div>

              <div className="space-y-1.5 text-xs text-muted-foreground">
                <div className="flex justify-between">
                  <span>{lang === "my" ? "ရက်စွဲ:" : "Date:"}</span>
                  <span className="font-medium text-foreground">
                    {new Date(receipt.createdAt).toLocaleString("en-GB")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>{lang === "my" ? "ဝယ်သူအမည်:" : "Customer:"}</span>
                  <span className="font-semibold text-foreground">{receipt.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span>{lang === "my" ? "ဖုန်းနံပါတ်:" : "Phone:"}</span>
                  <span className="font-medium text-foreground">{receipt.phone}</span>
                </div>
                {receipt.transactionId && (
                  <div className="flex justify-between">
                    <span>Transaction ID:</span>
                    <span className="font-mono font-bold text-emerald-500">
                      {receipt.transactionId}
                    </span>
                  </div>
                )}
              </div>

              <div className="my-4 border-t border-dashed border-border" />

              {/* ပစ္စည်းစာရင်း (ဘယ် - ပစ္စည်းအမည် | အလယ် - အရေအတွက် ထင်ရှားစွာ | ညာ - သင့်ငွေ) */}
              <div className="max-h-56 space-y-3 overflow-auto pr-1">
                {receipt.items.map((it, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-12 items-center gap-2 rounded-xl bg-background/40 px-3 py-2"
                  >
                    <div className="col-span-6 min-w-0">
                      <p className="truncate text-sm font-extrabold text-foreground">{it.name}</p>
                      <p className="text-xs text-muted-foreground">{money(it.price, lang)}</p>
                    </div>

                    <div className="col-span-2 text-center">
                      <span className="inline-block rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-sm font-black text-emerald-400">
                        × {num(it.qty, lang)}
                      </span>
                    </div>

                    <div className="col-span-4 text-right font-mono text-sm font-extrabold text-foreground">
                      {money(it.subtotal, lang)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="my-4 border-t border-dashed border-border" />

              {/* ငွေစာရင်း အကျဉ်းချုပ် */}
              <div className="space-y-2.5">
                {/* ၁။ မူရင်း ကျသင့်ငွေ (Subtotal - ဖောင့်ပိုကြီးထားသည်) */}
                                {/* ၁။ မူရင်း ကျသင့်ငွေ နှင့် စုစုပေါင်း ကျသင့်ငွေ နှိုင်းယှဉ်ပြသမှု */}
                <div className="space-y-1.5 rounded-2xl border border-emerald-500/25 bg-background/50 p-3.5">
                  <div className="flex items-center justify-between text-base font-extrabold text-foreground">
                    <span>{lang === "my" ? "မူရင်း ကျသင့်ငွေ (Subtotal):" : "Subtotal:"}</span>
                    <span className="font-mono">
                      {money(
                        receipt.totalAmount +
                          (receipt.discount || 0) -
                          (receipt.extraCharges || 0),
                        lang,
                      )}
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-t border-dashed border-border pt-1.5 text-base font-black text-emerald-400">
                    <span>{lang === "my" ? "စုစုပေါင်း ကျသင့်ငွေ:" : "Total Amount:"}</span>
                    <span className="font-mono">{money(receipt.totalAmount, lang)}</span>
                  </div>
                </div>


                {/* လျှော့ဈေးနှင့် ပို့ဆောင်ခ */}
                <div className="flex justify-between pt-1 text-xs font-bold text-amber-500">
                  <span>
                    {lang === "my"
                      ? `လျှော့ဈေး (Discount ${receipt.discountPct ? receipt.discountPct + "%" : ""}):`
                      : `Discount (${receipt.discountPct || 0}%):`}
                  </span>
                  <span className="font-mono">- {money(receipt.discount || 0, lang)}</span>
                </div>

                <div className="flex justify-between text-xs font-bold text-sky-400">
                  <span>
                    {receipt.orderChannel === "POS"
                      ? lang === "my"
                        ? "ပို့ခ / တင်ချခ (Charges):"
                        : "Extra Charges:"
                      : lang === "my"
                        ? "ပို့ဆောင်ခ (Delivery Fee):"
                        : "Delivery Fee:"}
                  </span>
                  <span className="font-mono">+ {money(receipt.extraCharges || 0, lang)}</span>
                </div>

                {receipt.cashReceived !== undefined && (
                  <div className="flex items-center justify-between border-t border-dashed border-border pt-2 text-base font-extrabold text-foreground">
                    <span>{lang === "my" ? "ပေးငွေ (Cash):" : "Cash Received:"}</span>
                    <span className="font-mono">{money(receipt.cashReceived, lang)}</span>
                  </div>
                )}

                {receipt.changeAmount !== undefined && (
                  <div className="flex items-center justify-between text-base font-extrabold text-sky-400">
                    <span>{lang === "my" ? "ပြန်အမ်းငွေ (Change):" : "Change Due:"}</span>
                    <span className="font-mono">{money(receipt.changeAmount, lang)}</span>
                  </div>
                )}
              </div>

              <div className="mt-6 flex gap-3">
                <Button
                  type="button"
                  onClick={handlePrintSlip}
                  className="h-12 flex-1 cursor-pointer rounded-xl bg-emerald-600 text-sm font-bold text-white hover:bg-emerald-500"
                >
                  <Printer className="mr-2 size-4" />
                  {lang === "my" ? "Slip Print ထုတ်မည်" : "Print Receipt"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setReceipt(null);
                  }}
                  className="h-12 cursor-pointer rounded-xl px-5 text-sm font-semibold"
                >
                  {lang === "my" ? "ပိတ်မည်" : "Close"}
                </Button>
              </div>
            </div>
          </div>
        ) : mode === "ORDERS_LIST" ? (


          /* 3. Online အော်ဒါစာရင်း */
          <div className="flex flex-1 flex-col overflow-hidden p-4 pb-24 sm:p-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setOrderFilter("ALL")}
                  className={`h-9 shrink-0 cursor-pointer rounded-xl px-3.5 text-xs font-bold transition ${
                    orderFilter === "ALL"
                      ? "bg-emerald-500 text-zinc-950"
                      : "border bg-secondary/50 text-foreground"
                  }`}
                >
                  {lang === "my"
                    ? `အားလုံး (${onlineOrders.filter((o) => o.orderChannel !== "POS").length})`
                    : `All (${onlineOrders.filter((o) => o.orderChannel !== "POS").length})`}
                </button>
                <button
                  type="button"
                  onClick={() => setOrderFilter("PENDING")}
                  className={`h-9 shrink-0 cursor-pointer rounded-xl px-3.5 text-xs font-bold transition ${
                    orderFilter === "PENDING"
                      ? "bg-amber-400 text-zinc-950"
                      : "border bg-secondary/50 text-foreground"
                  }`}
                >
                  {lang === "my" ? "စစ်ဆေးရန် / ကျန်" : "Pending"}
                </button>
                <button
                  type="button"
                  onClick={() => setOrderFilter("VERIFIED")}
                  className={`h-9 shrink-0 cursor-pointer rounded-xl px-3.5 text-xs font-bold transition ${
                    orderFilter === "VERIFIED"
                      ? "bg-sky-400 text-zinc-950"
                      : "border bg-secondary/50 text-foreground"
                  }`}
                >
                  {lang === "my" ? "ငွေရှင်းပြီး" : "Verified"}
                </button>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={fetchOnlineOrdersList}
                disabled={loadingOrders}
                className="h-9 cursor-pointer rounded-xl text-xs font-bold"
              >
                {loadingOrders ? "..." : lang === "my" ? "စာရင်းပြန်စစ်မည်" : "Refresh"}
              </Button>
            </div>

            <div className="flex-1 overflow-auto rounded-2xl border bg-background/60">
              {(() => {
                const filtered = onlineOrders
                  .filter((o) => o.orderChannel !== "POS")
                  .filter((o) => {
                    if (orderFilter === "PENDING") {
                      return o.paymentStatus !== "verified" && o.paymentStatus !== "rejected";
                    }
                    if (orderFilter === "VERIFIED") {
                      return o.paymentStatus === "verified";
                    }
                    return true;
                  });

                if (filtered.length === 0) {
                  return (
                    <div className="flex h-64 flex-col items-center justify-center text-center text-sm text-muted-foreground">
                      {lang === "my" ? "Online အော်ဒါ စာရင်း မရှိသေးပါ။" : "No online orders found."}
                    </div>
                  );
                }

                return (
                  <div className="min-w-[720px]">
                    <table className="w-full text-left text-sm">
                      <thead className="sticky top-0 border-b bg-muted/80 text-xs uppercase text-muted-foreground backdrop-blur-sm">
                        <tr>
                          <th className="px-4 py-3">Slip No</th>
                          <th className="px-4 py-3">{lang === "my" ? "ဝယ်သူ / လိပ်စာ" : "Customer"}</th>
                          <th className="px-4 py-3">
                            {lang === "my" ? "မှာယူသည့်ပစ္စည်းများ" : "Items"}
                          </th>
                          <th className="px-4 py-3">
                            {lang === "my" ? "ငွေချေပုံ & Slip" : "Payment & Slip"}
                          </th>
                          <th className="px-4 py-3 text-right">
                            {lang === "my" ? "ကျသင့်ငွေ" : "Total"}
                          </th>
                          <th className="px-4 py-3 text-right">
                            {lang === "my" ? "လုပ်ဆောင်ချက်" : "Actions"}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {filtered.map((o) => {
                          const isVerified = o.paymentStatus === "verified";
                          const isRejected = o.paymentStatus === "rejected";
                          return (
                            <tr key={o.id} className="hover:bg-muted/30">
                              <td className="px-4 py-3 font-mono text-xs font-bold text-emerald-500">
                                ORD-{String(o.id).padStart(4, "0")}
                                <div className="mt-0.5 text-[11px] font-normal text-muted-foreground">
                                  {o.createdAt
                                    ? new Date(o.createdAt).toLocaleDateString("en-GB")
                                    : ""}
                                </div>
                              </td>                              <td className="px-4 py-3">
                                <p className="font-bold text-foreground">{o.customerName}</p>
                                <p className="font-mono text-xs text-muted-foreground">{o.phone}</p>
                                <p className="mt-0.5 text-xs text-muted-foreground">{o.address}</p>
                              </td>
                              <td className="px-4 py-3 text-xs">
                                <ul className="space-y-1">
                                  {(o.items || []).map((it: any, idx: number) => (
                                    <li key={idx} className="flex items-center gap-1.5">
                                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                      <span className="font-medium">
                                        {lang === "my"
                                          ? it.nameMy || it.name
                                          : it.nameEn || it.name}
                                      </span>
                                      <span className="font-bold text-emerald-500">× {it.qty}</span>
                                    </li>
                                  ))}
                                </ul>
                              </td>
                              <td className="px-4 py-3 text-xs">
                                <div className="space-y-1.5">
                                  <span className="inline-block rounded-md bg-secondary px-2 py-0.5 font-bold">
                                    {o.paymentMethod || "COD"}
                                  </span>
                                  {o.transactionId && (
                                    <p className="font-mono text-[11px] text-emerald-500">
                                      ID: {o.transactionId}
                                    </p>
                                  )}
                                  {o.paymentSlipUrl && (
                                    <a
                                      href={o.paymentSlipUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      onClick={(e) => e.stopPropagation()}
                                      className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-500 hover:underline"
                                    >
                                      🔍 {lang === "my" ? "ငွေလွှဲပြေစာ ကြည့်ရန်" : "View Slip"}
                                    </a>
                                  )}
                                </div>
                              </td>
                              <td className="px-4 py-3 text-right font-mono text-sm font-extrabold">
                                {Number(o.totalAmount).toLocaleString()} Ks
                              </td>
                              <td
                                className="px-4 py-3 text-right"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <div className="flex flex-wrap items-center justify-end gap-1.5">
                                  {!isVerified && !isRejected && (
                                    <button
                                      type="button"
                                      onClick={() => handleVerifyOrder(o.id, "verified")}
                                      className="h-9 cursor-pointer rounded-xl bg-emerald-500 px-3 text-xs font-extrabold text-zinc-950 transition hover:bg-emerald-400"
                                    >
                                      {lang === "my" ? "ငွေရှင်းအတည်ပြုမည်" : "Verify Paid"}
                                    </button>
                                  )}
                                  {isVerified && (
                                    <span className="rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-500">
                                      {lang === "my" ? "ငွေရပြီး" : "Paid"}
                                    </span>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => handlePrintExistingOrder(o)}
                                    className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-xl border bg-secondary px-2.5 text-xs font-bold hover:bg-secondary/80"
                                  >
                                    <Printer className="size-3.5" />
                                    <span>Check / Print</span>
                                  </button>
                                </div>
                              </td>
                            </tr>

                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                );
              })()}
            </div>
          </div>
        ) : (
          /* 4. Cart & Checkout Body (Modern Real-World POS Layout with Clean Icons) */
          <div className="flex flex-1 flex-col overflow-y-auto lg:grid lg:grid-cols-12 lg:overflow-hidden">
            {/* ဘယ်ဘက်ခြမ်း (7 Cols): ပစ္စည်းစာရင်း သီးသန့် */}
            <div className="flex flex-col border-b bg-background/40 p-4 sm:p-6 lg:col-span-7 lg:overflow-hidden lg:border-r lg:border-b-0">
              {canUsePos && mode === "POS" && (
                <form onSubmit={handleBarcodeScan} className="mb-4">
                  <div className="relative flex items-center">
                    <ScanBarcode className="pointer-events-none absolute left-4 size-6 text-emerald-500" />
                    <input
                      type="text"
                      autoFocus
                      value={barcodeInput}
                      onChange={(e) => setBarcodeInput(e.target.value)}
                      placeholder={
                        lang === "my"
                          ? "USB Barcode Scanner ဖြင့် ဖတ်ပါ သို့မဟုတ် ပစ္စည်းကုဒ်/အမည် ရိုက်ထည့်ပါ..."
                          : "Scan USB Barcode or enter product code/name..."
                      }
                      className="h-14 w-full rounded-2xl border-2 border-emerald-500/40 bg-card pr-4 pl-12 text-base font-bold shadow-xs focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </form>
              )}

              <div className="flex-1 space-y-3 overflow-auto pr-1">
                {lines.length === 0 ? (
                  <div className="flex h-full min-h-[240px] flex-col items-center justify-center rounded-3xl border-2 border-dashed py-12 text-center">
                    <ShoppingBasket className="mb-3 size-12 text-muted-foreground/50" />
                    <p className="text-base font-bold text-muted-foreground">{t("emptyCart")}</p>
                  </div>
                ) : (
                  lines.map((l) => (
                    <div
                      key={l.id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 shadow-xs transition hover:border-emerald-500/50"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-4">
                        <img
                          src={l.product.image}
                          alt={l.product.name[lang]}
                          className="size-16 shrink-0 rounded-2xl border object-cover sm:size-20"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-base font-extrabold text-foreground sm:text-lg">
                            {l.product.name[lang]}
                          </p>
                          <p className="mt-1 text-xs font-semibold text-muted-foreground sm:text-sm">
                            {lang === "my" ? "တစ်ခုဈေး:" : "Unit price:"}{" "}
                            <span className="font-mono font-bold text-foreground">
                              {money(l.product.price, lang)}
                            </span>
                          </p>
                          <p className="mt-1 font-mono text-sm font-black text-emerald-500 sm:text-base">
                            {lang === "my" ? "သင့်ငွေ:" : "Subtotal:"}{" "}
                            {money(l.product.price * l.qty, lang)}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          className="size-12 cursor-pointer rounded-xl border-2 text-xl font-black hover:border-rose-500 hover:text-rose-500"
                          onClick={() => setQty(l.id, l.qty - 1)}
                        >
                          −
                        </Button>
                        <input
                          type="number"
                          min="1"
                          value={l.qty}
                          onChange={(e) => {
                            const val = Math.max(1, Number(e.target.value || 1));
                            setQty(l.id, val);
                          }}
                          className="h-12 w-16 rounded-xl border-2 border-border bg-background text-center font-mono text-base font-black text-foreground outline-none focus:border-emerald-500"
                        />
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          className="size-12 cursor-pointer rounded-xl border-2 text-xl font-black hover:border-emerald-500 hover:text-emerald-500"
                          onClick={() => setQty(l.id, l.qty + 1)}
                        >
                          +
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* ညာဘက်ခြမ်း (5 Cols): ငွေရှင်းကောင်တာ */}
            <form
              onSubmit={handleCheckout}
              className="flex flex-col justify-between overflow-y-auto bg-card p-5 sm:p-7 lg:col-span-5"
            >
              {(() => {
                const isPosActive = canUsePos && mode === "POS";
                const dVal = isPosActive ? Math.max(0, Number(discountAmount || 0)) : 0;
                const cVal = isPosActive ? Math.max(0, Number(extraCharges || 0)) : 0;
                const dPct = total > 0 && dVal > 0 ? Math.round((dVal / total) * 1000) / 10 : 0;
                const netTotal = Math.max(0, total - dVal + cVal);
                const paidVal = Number(cashReceived || 0);
                const changeDue = paidVal >= netTotal ? paidVal - netTotal : 0;

                return (
                  <div className="space-y-5">
                                       {/* ၁။ ထင်ရှားသော ကျသင့်ငွေ ပြသမှု (Grand Total Card - ကျယ်ဝန်းထင်ရှားသော ဒီဇိုင်း) */}
                    <div className="rounded-3xl border-2 border-emerald-500/45 bg-emerald-950/25 p-5 sm:p-6 shadow-inner">
                      {/* Header Row */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 text-sm font-extrabold tracking-wide text-emerald-400">
                          <CheckCircle2 className="size-5 shrink-0" />
                          <span>
                            {isPosActive
                              ? lang === "my"
                                ? "ဆိုင်တွင်း အရောင်းကောင်တာ (POS)"
                                : "IN-STORE POS TERMINAL"
                              : lang === "my"
                                ? "ONLINE အော်ဒါ ငွေရှင်းခြင်း"
                                : "ONLINE CHECKOUT"}
                          </span>
                        </span>
                        <span className="shrink-0 rounded-full border border-emerald-500/30 bg-emerald-500/20 px-3 py-1 text-xs font-extrabold text-emerald-300">
                          {lang === "my" ? "အသင့်" : "READY"}
                        </span>
                      </div>
                      {/* စုစုပေါင်း ကျသင့်ငွေ (Net Total) */}
                      <div className="mt-5 space-y-3">
                        <p className="text-sm font-extrabold text-foreground/90 sm:text-base">
                          {lang === "my" ? "စုစုပေါင်း ကျသင့်ငွေ (Net Total)" : "Net Total"}
                        </p>
                        <p className="whitespace-nowrap pt-1 font-mono text-4xl font-black leading-none tracking-tight text-emerald-400 sm:text-5xl">
                          {money(netTotal, lang)}
                        </p>
                      </div>


                      {/* မူရင်းကျသင့်ငွေ၊ လျှော့ဈေးနှင့် ပို့ခ (တစ်ကြောင်းစီ ကျယ်ကျယ်ပြန့်ပြန့်) */}
                      {(dVal > 0 || cVal > 0) && (
                        <div className="mt-4 space-y-2 border-t border-emerald-500/25 pt-3.5 text-sm sm:text-base">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-muted-foreground">
                              {lang === "my" ? "မူရင်း ကျသင့်ငွေ (Subtotal):" : "Subtotal:"}
                            </span>
                            <span className="font-mono font-extrabold text-foreground">
                              {money(total, lang)}
                            </span>
                          </div>

                          {dVal > 0 && (
                            <div className="flex items-center justify-between text-amber-400">
                              <span className="font-bold">
                                {lang === "my"
                                  ? `လျှော့ဈေး (Discount - ${dPct}%):`
                                  : `Discount (${dPct}%):`}
                              </span>
                              <span className="font-mono font-extrabold">
                                - {money(dVal, lang)}
                              </span>
                            </div>
                          )}

                          {cVal > 0 && (
                            <div className="flex items-center justify-between text-sky-400">
                              <span className="font-bold">
                                {lang === "my" ? "ပို့ခ / တင်ချခ (Charges):" : "Extra Charges:"}
                              </span>
                              <span className="font-mono font-extrabold">
                                + {money(cVal, lang)}
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>


                    {isPosActive ? (
                      <>
                        {/* ၂။ ငွေပေးချေမှု အမျိုးအစား (Icons များနှင့် ခလုတ်ကြီးကြီး ၃ ခု) */}
                        <div className="space-y-2">
                          <label className="text-xs font-extrabold tracking-wide text-muted-foreground uppercase">
                            {lang === "my" ? "ငွေပေးချေမှု အမျိုးအစား" : "Payment Method"}
                          </label>
                          <div className="grid grid-cols-3 gap-2.5">
                            <button
                              type="button"
                              onClick={() => setPosPayType("CASH")}
                              className={`flex h-13 cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 text-sm font-extrabold transition ${
                                posPayType === "CASH"
                                  ? "border-emerald-500 bg-emerald-500 text-zinc-950 shadow-md"
                                  : "border-border bg-background text-foreground hover:bg-secondary"
                              }`}
                            >
                              <Banknote className="size-5" />
                              <span>{lang === "my" ? "ငွေသား" : "Cash"}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setPosPayType("DIGITAL")}
                              className={`flex h-13 cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 text-sm font-extrabold transition ${
                                posPayType === "DIGITAL"
                                  ? "border-sky-500 bg-sky-500 text-zinc-950 shadow-md"
                                  : "border-border bg-background text-foreground hover:bg-secondary"
                              }`}
                            >
                              <QrCode className="size-5" />
                              <span>Pay / QR</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setPosPayType("CREDIT")}
                              className={`flex h-13 cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 text-sm font-extrabold transition ${
                                posPayType === "CREDIT"
                                  ? "border-amber-400 bg-amber-400 text-zinc-950 shadow-md"
                                  : "border-border bg-background text-foreground hover:bg-secondary"
                              }`}
                            >
                              <Wallet className="size-5" />
                              <span>{lang === "my" ? "အကြွေး" : "Credit"}</span>
                            </button>
                          </div>
                        </div>

                        {/* QR / Mobile Pay */}
                        {posPayType === "DIGITAL" && (
                          <div className="space-y-3 rounded-2xl border border-sky-500/30 bg-sky-500/5 p-4 text-center">
                            <div className="grid grid-cols-4 gap-2">
                              {payAccounts.map((acc) => {
                                const logoSrc =
                                  acc.logoImage ||
                                  `/payments/${String(acc.id || "").toLowerCase()}.png`;
                                return (
                                  <button
                                    key={acc.id}
                                    type="button"
                                    onClick={() => setPosDigitalId(acc.id)}
                                    className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border py-2.5 px-1 text-xs font-extrabold transition ${
                                      posDigitalId === acc.id
                                        ? `${acc.color} ring-2 ring-primary/40 shadow-sm`
                                        : "bg-background text-foreground hover:bg-secondary"
                                    }`}
                                  >
                                    <img
                                      src={logoSrc}
                                      alt={acc.label}
                                      onError={(e) => {
                                        e.currentTarget.style.display = "none";
                                      }}
                                      className="size-6 rounded-md bg-white object-contain p-0.5"
                                    />
                                    <span>{acc.badgeText}</span>
                                  </button>
                                );
                              })}
                            </div>
                            {(() => {
                              const posQr =
                                payAccounts.find((p) => p.id === posDigitalId) || payAccounts[0];
                              return (
                                <div className="pt-2">
                                  {posQr?.qrImage ? (
                                    <img
                                      src={posQr.qrImage}
                                      alt="POS QR"
                                      className="mx-auto size-56 rounded-2xl border-2 border-primary/20 bg-white object-contain p-2 shadow-md"
                                    />
                                  ) : (
                                    <div className="mx-auto flex size-36 flex-col items-center justify-center rounded-xl border border-dashed bg-background text-muted-foreground">
                                      <QrCode className="size-8" />
                                      <span className="mt-1 text-xs font-bold">
                                        {posQr?.label} QR
                                      </span>
                                    </div>
                                  )}
                                  <p className="mt-2 font-mono text-xs font-extrabold text-primary">
                                    {posQr?.accountPhone} ({posQr?.accountName})
                                  </p>
                                </div>
                              );
                            })()}
                          </div>
                        )}

                        {/* ၃။ ဝယ်သူ အချက်အလက် (Icons ပါသော Text Box များ) */}
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div className="relative flex items-center">
                            <User className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground" />
                            <input
                              type="text"
                              required={posPayType === "CREDIT"}
                              placeholder={
                                posPayType === "CREDIT"
                                  ? lang === "my"
                                    ? "အကြွေးယူသူ အမည် *"
                                    : "Customer Name *"
                                  : lang === "my"
                                    ? "ဝယ်သူအမည် (ရွေးချယ်ရန်)"
                                    : "Customer Name (Optional)"
                              }
                              value={customerName}
                              onChange={(e) => setCustomerName(e.target.value)}
                              className="h-12 w-full rounded-xl border-2 border-border bg-background pr-4 pl-10 text-sm font-semibold outline-none focus:border-emerald-500"
                            />
                          </div>

                          <div className="relative flex items-center">
                            <Phone className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground" />
                            <input
                              type="tel"
                              required={posPayType === "CREDIT"}
                              placeholder={
                                posPayType === "CREDIT"
                                  ? lang === "my"
                                    ? "ဖုန်းနံပါတ် *"
                                    : "Phone Number *"
                                  : lang === "my"
                                    ? "ဖုန်းနံပါတ် (ရွေးချယ်ရန်)"
                                    : "Phone (Optional)"
                              }
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              className="h-12 w-full rounded-xl border-2 border-border bg-background pr-4 pl-10 font-mono text-sm font-semibold outline-none focus:border-emerald-500"
                            />
                          </div>
                        </div>

                        {/* ၄။ လျှော့ဈေး (Discount) နှင့် ပို့ခ / တင်ချခ (Charges) */}
                        <div className="grid grid-cols-2 gap-3">
                          <div className="flex flex-col gap-1.5">
                            <div className="flex h-6 items-center justify-between gap-1">
                              <label className="inline-flex items-center gap-1 truncate text-xs font-bold text-amber-500">
                                <Percent className="size-3.5 shrink-0" />
                                <span>{lang === "my" ? "လျှော့ဈေး" : "Discount"}</span>
                              </label>
                              <button
                                type="button"
                                onClick={() => {
                                  if (!isAdmin) {
                                    toast.error(
                                      lang === "my"
                                        ? `🔒 စာရင်းကိုင်သည် Auto Discount ကို ကိုယ်တိုင် ဖွင့်/ပိတ် ခွင့်မရှိပါ (${Number(autoMinAmount).toLocaleString()} Ks အထက်မှ အလိုအလျောက် ပွင့်ပါမည်)`
                                        : `Only Admin can manually toggle Auto Discount`,
                                    );
                                    return;
                                  }
                                  if (autoDiscountEnabled) {
                                    setAutoDiscountEnabled(false);
                                    setDiscountAmount("");
                                  } else {
                                    setAutoDiscountEnabled(true);
                                    const calc = Math.floor(
                                      total * (Number(autoDiscountPct) / 100),
                                    );
                                    setDiscountAmount(calc > 0 ? String(calc) : "");
                                  }
                                }}
                                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold tracking-wide transition ${
                                  !isAdmin ? "cursor-not-allowed opacity-90" : "cursor-pointer"
                                } ${
                                  autoDiscountEnabled
                                    ? "bg-amber-400 text-zinc-950 shadow-xs"
                                    : "border border-border bg-secondary/80 text-muted-foreground"
                                }`}
                              >
                                {autoDiscountEnabled
                                  ? `Auto: ON (${autoDiscountPct}%)`
                                  : isAdmin
                                    ? "Auto: OFF"
                                    : "🔒 Auto: OFF"}
                              </button>
                            </div>
                            <input
                              type="number"
                              min="0"
                              max={Math.floor(total * (maxStaffDiscountPct / 100))}
                              placeholder="0"
                              value={discountAmount}
                              onChange={(e) => {
                                const raw = e.target.value;
                                if (raw === "") {
                                  setDiscountAmount("");
                                  return;
                                }
                                const val = Math.max(0, Number(raw || 0));
                                const maxAllowedDiscount = Math.floor(
                                  total * (maxStaffDiscountPct / 100),
                                );
                                if (!isAdmin && val > maxAllowedDiscount) {
                                  setDiscountAmount(String(maxAllowedDiscount));
                                  toast.error(
                                    lang === "my"
                                      ? `စာရင်းကိုင်သည် အများဆုံး ${maxStaffDiscountPct}% (${maxAllowedDiscount.toLocaleString()} Ks) အထိသာ လျှော့ပေးခွင့်ရှိပါသည်`
                                      : `Staff discount is capped at ${maxStaffDiscountPct}%`,
                                  );
                                  return;
                                }
                                setDiscountAmount(String(val));
                              }}
                              className="h-12 w-full rounded-xl border-2 border-amber-500/40 bg-background px-4 font-mono text-base font-extrabold text-amber-500 outline-none focus:border-amber-500"
                            />
                          </div>

                          <div className="flex flex-col gap-1.5">
                            <div className="flex h-6 items-center">
                              <label className="inline-flex items-center gap-1 truncate text-xs font-bold text-sky-400">
                                <Truck className="size-3.5 shrink-0" />
                                <span>{lang === "my" ? "+ ပို့ခ / တင်ချခ" : "+ Extra Charges"}</span>
                              </label>
                            </div>
                            <input
                              type="number"
                              min="0"
                              placeholder="0"
                              value={extraCharges}
                              onChange={(e) => setExtraCharges(e.target.value)}
                              className="h-12 w-full rounded-xl border-2 border-sky-500/40 bg-background px-4 font-mono text-base font-extrabold text-sky-400 outline-none focus:border-sky-500"
                            />
                          </div>
                        </div>

                        {/* ၅။ ဝယ်သူပေးငွေ (Cash Received + Quick Cash Buttons) */}
                        {posPayType === "CASH" && (
                          <div className="space-y-3 rounded-2xl border bg-background/60 p-4">
                            <div className="flex items-center justify-between">
                              <label className="text-xs font-extrabold text-foreground">
                                {lang === "my" ? "ဝယ်သူပေးငွေ (Cash Received)" : "Cash Received (MMK)"}
                              </label>
                              {paidVal > 0 && (
                                <button
                                  type="button"
                                  onClick={() => setCashReceived("")}
                                  className="cursor-pointer rounded-lg border border-rose-500/40 bg-rose-500/15 px-2.5 py-1 text-xs font-extrabold text-rose-500 transition hover:bg-rose-500 hover:text-white"
                                >
                                  {lang === "my" ? "ပြန်ဖျက်မည်" : "Clear"}
                                </button>
                              )}
                            </div>

                            <div className="relative flex items-center">
                              <input
                                type="text"
                                inputMode="numeric"
                                placeholder="0"
                                value={
                                  cashReceived ? Number(cashReceived).toLocaleString("en-US") : ""
                                }
                                onChange={(e) => {
                                  const rawDigits = e.target.value.replace(/[^0-9]/g, "");
                                  setCashReceived(rawDigits);
                                }}
                                className="h-14 w-full rounded-xl border-2 border-emerald-500/40 bg-background pr-12 pl-4 font-mono text-xl font-black text-foreground outline-none focus:border-emerald-500"
                              />
                              <span className="pointer-events-none absolute right-4 text-sm font-extrabold text-muted-foreground">
                                Ks
                              </span>
                            </div>

                            {/* Quick Cash ခလုတ်ကြီးများ */}
                            <div className="grid grid-cols-4 gap-2">
                              <button
                                type="button"
                                onClick={() => setCashReceived(String(netTotal))}
                                className="h-10 cursor-pointer rounded-xl border border-emerald-500/40 bg-emerald-500/15 text-xs font-extrabold text-emerald-400 transition hover:bg-emerald-500 hover:text-zinc-950"
                              >
                                {lang === "my" ? "ကွက်တိ" : "Exact"}
                              </button>
                              {[10000, 50000, 100000].map((amt) => (
                                <button
                                  key={amt}
                                  type="button"
                                  onClick={() => setCashReceived(String(paidVal + amt))}
                                  className="h-10 cursor-pointer rounded-xl border bg-background font-mono text-xs font-extrabold text-foreground transition hover:bg-secondary"
                                >
                                  +{amt.toLocaleString()}
                                </button>
                              ))}
                            </div>

                            {paidVal > 0 && (
                              <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5">
                                <span className="text-xs font-extrabold text-emerald-400">
                                  {lang === "my" ? "ပြန်အမ်းငွေ (Change):" : "Change Due:"}
                                </span>
                                <span className="font-mono text-lg font-black text-emerald-400">
                                  {money(changeDue, lang)}
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                      </>
                    ) : (
                      /* ONLINE CHECKOUT FORM */
                      <div className="space-y-3.5">
                        <div className="relative flex items-center">
                          <User className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground" />
                          <input
                            type="text"
                            required
                            placeholder={lang === "my" ? "အမည် အပြည့်အစုံ *" : "Full Name *"}
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            className="h-12 w-full rounded-xl border-2 border-border bg-background pr-4 pl-10 text-sm font-semibold outline-none focus:border-emerald-500"
                          />
                        </div>

                        <div className="relative flex items-center">
                          <Phone className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground" />
                          <input
                            type="tel"
                            required
                            placeholder={lang === "my" ? "ဖုန်းနံပါတ် *" : "Phone Number *"}
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="h-12 w-full rounded-xl border-2 border-border bg-background pr-4 pl-10 font-mono text-sm font-semibold outline-none focus:border-emerald-500"
                          />
                        </div>

                        <textarea
                          required
                          rows={2}
                          placeholder={lang === "my" ? "ပို့ဆောင်ရမည့် လိပ်စာ *" : "Delivery Address *"}
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          className="w-full rounded-xl border-2 border-border bg-background p-3.5 text-sm font-semibold outline-none focus:border-emerald-500"
                        />

                        {/* Online Payment Methods */}
                        <div className="grid grid-cols-5 gap-1.5 pt-1">
                          <button
                            type="button"
                            onClick={() => setPaymentMethod("COD")}
                            className={`h-11 cursor-pointer rounded-xl border text-xs font-extrabold transition ${
                              paymentMethod === "COD"
                                ? "border-emerald-500 bg-emerald-500 text-zinc-950"
                                : "bg-background text-foreground hover:bg-secondary"
                            }`}
                          >
                            COD
                          </button>
                          {payAccounts.map((acc) => (
                            <button
                              key={acc.id}
                              type="button"
                              onClick={() => setPaymentMethod(acc.id)}
                              className={`h-11 cursor-pointer rounded-xl border text-xs font-extrabold transition ${
                                paymentMethod === acc.id
                                  ? acc.color
                                  : "bg-background text-foreground hover:bg-secondary"
                              }`}
                            >
                              {acc.badgeText}
                            </button>
                          ))}
                        </div>

                        {paymentMethod !== "COD" && selectedPay && (
                          <div className="mt-3 space-y-3 rounded-2xl border bg-background p-4 text-center">
                            {selectedPay.qrImage ? (
                              <img
                                src={selectedPay.qrImage}
                                alt={`${selectedPay.label} QR`}
                                className="mx-auto size-56 rounded-2xl border-2 border-primary/20 bg-white object-contain p-2 shadow-md"
                              />
                            ) : (
                              <div className="mx-auto flex size-32 flex-col items-center justify-center rounded-xl border border-dashed bg-secondary/30 text-muted-foreground">
                                <QrCode className="mb-1 size-8" />
                                <span className="text-xs font-bold">{selectedPay.label} QR</span>
                              </div>
                            )}

                            <div>
                              <p className="text-sm font-extrabold">{selectedPay.label}</p>
                              <p className="text-xs text-muted-foreground">
                                {selectedPay.accountName}
                              </p>
                              <div className="mt-1.5 flex items-center justify-center gap-2">
                                <span className="font-mono text-sm font-extrabold text-primary">
                                  {selectedPay.accountPhone}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    navigator.clipboard.writeText(
                                      selectedPay.accountPhone.replace(/\s+/g, ""),
                                    );
                                    toast.success(
                                      lang === "my" ? "ဖုန်းနံပါတ် Copy ကူးပြီးပါပြီ" : "Copied!",
                                    );
                                  }}
                                  className="cursor-pointer rounded-lg border p-1.5 hover:bg-secondary"
                                >
                                  <Copy className="size-3.5" />
                                </button>
                              </div>
                            </div>

                            <div className="space-y-2.5 pt-1 text-left">
                              <label className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-emerald-500/50 bg-emerald-500/5 px-3 text-xs font-bold text-primary hover:bg-emerald-500/10">
                                <Upload className="size-4" />
                                <span>
                                  {uploadingSlip
                                    ? lang === "my"
                                      ? "ပုံတင်နေပါသည်..."
                                      : "Uploading..."
                                    : paymentSlipUrl
                                      ? lang === "my"
                                        ? "✅ ငွေလွှဲပြေစာ ပုံတင်ပြီးပါပြီ"
                                        : "✅ Slip Uploaded"
                                      : lang === "my"
                                        ? "ငွေလွှဲပြေစာ (Slip) တင်ရန်"
                                        : "Upload Payment Slip"}
                                </span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={handleSlipUpload}
                                  className="hidden"
                                />
                              </label>
                                                           <input
                                type="text"
                                inputMode="numeric"
                                maxLength={6}
                                placeholder={
                                  lang === "my"
                                    ? "Transaction ID (နောက်ဆုံး ဂဏန်း ၆ လုံး)"
                                    : "Transaction ID (Last 6 digits)"
                                }
                                value={transactionId}
                                onChange={(e) => {
                                  const onlyDigits = e.target.value.replace(/[^0-9]/g, "").slice(0, 6);
                                  setTransactionId(onlyDigits);
                                }}
                                className="h-12 w-full rounded-xl border-2 border-border bg-background px-4 font-mono text-sm font-extrabold tracking-widest outline-none focus:border-emerald-500"
                              />

                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* ၆။ ငွေရှင်းပြီး ပြေစာထုတ်မည် (Submit Button အကြီးကြီး) */}
                    <Button
                      type="submit"
                      disabled={uploadingSlip || lines.length === 0}
                      className="mt-5 flex h-14 w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl bg-emerald-500 text-base font-black text-zinc-950 shadow-lg transition hover:bg-emerald-400 disabled:opacity-50"
                    >
                      <Printer className="size-5" />
                      <span>
                        {uploadingSlip
                          ? lang === "my"
                            ? "ပုံတင်နေပါသည်..."
                            : "Uploading..."
                          : isPosActive
                            ? lang === "my"
                              ? `ငွေရှင်းပြီး ပြေစာထုတ်မည် (${money(netTotal, lang)})`
                              : `Complete Sale (${money(netTotal, lang)})`
                            : lang === "my"
                              ? `အော်ဒါတင်မည် (${money(netTotal, lang)})`
                              : `Place Order (${money(netTotal, lang)})`}
                      </span>
                    </Button>
                  </div>
                );
              })()}
            </form>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function SiteHeader() {
  const { t, lang, setLang } = useLang();
  const { user, isAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const link =
    "shrink-0 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-semibold text-muted-foreground transition hover:bg-secondary/60 hover:text-foreground";
  const active = {
    className:
      "shrink-0 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-bold bg-primary/15 text-primary",
  };

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <Ticker />

      {/* 1. အပေါ်တန်း: Logo နှင့် ညာဘက် ခလုတ်များ */}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-4">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2 font-display text-lg font-extrabold text-primary sm:text-xl"
        >
          <BrandLogo className="size-9" />
          <span className="truncate">{t("brand")}</span>
        </Link>

        {/* Desktop Menu (ကွန်ပျူတာတွင် အလယ်၌ တစ်တန်းတည်း ပြမည်) */}
        <nav className="hidden items-center gap-1 md:flex">
          <Link to="/store" className={link} activeProps={active}>
            {t("store")}
          </Link>
          <Link to="/market" className={link} activeProps={active}>
            {t("market")}
          </Link>
          <Link to="/guide" className={link} activeProps={active}>
            {lang === "my" ? "အသုံးပြုနည်း" : "Guide"}
          </Link>
        </nav>

        {/* ညာဘက် ခလုတ်များ */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                 {isAdmin && (
            <Button
              asChild
              size="sm"
              className="h-9 shrink-0 rounded-full bg-emerald-600 px-3 text-xs font-extrabold text-white shadow-sm hover:bg-emerald-500"
            >
              <Link to="/admin" className="flex items-center gap-1">
                <ShieldCheck className="size-3.5" />
                <span className="hidden sm:inline">{lang === "my" ? "Admin စနစ်" : "Admin"}</span>
              </Link>
            </Button>
          )}


          <Button
            asChild
            variant={user ? "secondary" : "outline"}
            size="sm"
            className="h-9 shrink-0 rounded-full px-3"
          >
            <Link to="/account" className="flex items-center gap-1.5">
              {user?.role === "broker" ? (
                <Store className="size-3.5 text-amber-600 dark:text-amber-400" />
              ) : (
                <User className="size-3.5 text-primary" />
              )}
              <span className="max-w-[75px] truncate text-xs font-bold sm:max-w-[110px]">
                {user ? user.fullName : lang === "my" ? "အကောင့်" : "Account"}
              </span>
            </Link>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="size-9 shrink-0"
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </Button>

          <Button
            variant="ghost"
            size="sm"
            className="h-9 shrink-0 px-2 text-xs font-bold"
            onClick={() => setLang(lang === "en" ? "my" : "en")}
            aria-label="Switch language"
          >
            {lang === "en" ? "မြန်မာ" : "EN"}
          </Button>

          <CartSheet />
        </div>
      </div>

      {/* 2. ဖုန်းမျက်နှာပြင်အတွက် သီးသန့် Menu Bar (စာလုံးများ ပြတ်တောက်မနေဘဲ တစ်တန်းတည်း ပြမည်) */}
      <nav className="flex items-center gap-1.5 overflow-x-auto border-t bg-secondary/20 px-3 py-1.5 md:hidden">
        <Link to="/store" className={link} activeProps={active}>
          {t("store")}
        </Link>
        <Link to="/market" className={link} activeProps={active}>
          {t("market")}
        </Link>
        <Link to="/guide" className={link} activeProps={active}>
          {lang === "my" ? "အသုံးပြုနည်း" : "Guide"}
        </Link>
      </nav>
    </header>
  );
}

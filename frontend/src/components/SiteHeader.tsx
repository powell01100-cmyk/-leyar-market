import { Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { BrandLogo } from "./BrandLogo";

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

function Ticker() {
  const { lang, t } = useLang();
  const [paused, setPaused] = useState(false);
  const [liveTicker, setLiveTicker] = useState<LiveTickerItem[]>(fallbackTicker);

  useEffect(() => {
    const loadPrices = () => {
      fetch("https://leyar-market-api.onrender.com/api/ticker")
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
            return (
              <span key={n} className="flex items-center gap-2 whitespace-nowrap">
                <b>{i.name[lang]}</b>
                <span className="opacity-90">
                  {lang === "my" ? "ဝယ်" : "Buy"}: {priceLine(buy, i.unit, lang)}
                </span>
                <span
                  className={
                    buyCh >= 0 ? "text-up flex items-center" : "text-down flex items-center"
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
                  {lang === "my" ? "ရောင်း" : "Sell"}: {priceLine(sell, i.unit, lang)}
                </span>
                <span
                  className={
                    sellCh >= 0 ? "text-up flex items-center" : "text-down flex items-center"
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
  items: { id: string; name: string; unit?: string | undefined; price: number; qty: number; subtotal: number }[];
  totalAmount: number;
  cashReceived?: number | undefined;
  changeAmount?: number | undefined;
};

function CartSheet() {
  const { t, lang } = useLang();
  const { catalog, lines, count, total, add, setQty, clear } = useCart();
  const { user, isAdmin } = useAuth();
  const canUsePos = isAdmin || user?.role === "accountant";

  const [open, setOpen] = useState(false);

   const [mode, setMode] = useState<"ONLINE" | "POS" | "ORDERS_LIST">("ONLINE");
  const [onlineOrders, setOnlineOrders] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [orderFilter, setOrderFilter] = useState<"ALL" | "PENDING" | "VERIFIED">("ALL");

  const fetchOnlineOrdersList = async () => {
    setLoadingOrders(true);
    try {
      const res = await fetch("https://leyar-market-api.onrender.com/api/orders");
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

  const handleVerifyOrder = async (orderId: number, status: "verified" | "rejected") => {
    try {
      const res = await fetch("https://leyar-market-api.onrender.com/api/orders/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: orderId, status }),
      });
      if (res.ok) {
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

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  // Myanmar Pay & Slip States
  const [payAccounts, setPayAccounts] = useState<PaymentAccountInfo[]>(DEFAULT_PAY_ACCOUNTS);
  const [paymentMethod, setPaymentMethod] = useState<string>("KPAY");
  const [transactionId, setTransactionId] = useState("");
  const [paymentSlipUrl, setPaymentSlipUrl] = useState("");
  const [uploadingSlip, setUploadingSlip] = useState(false);

  const [ordering, setOrdering] = useState(false);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  // Admin သိမ်းဆည်းထားသော QR Code နှင့် Pay အကောင့်များ လှမ်းယူခြင်း
  useEffect(() => {
    if (!open) return;
    fetch("https://leyar-market-api.onrender.com/api/shop-info")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data?.paymentAccounts) && data.paymentAccounts.length > 0) {
          setPayAccounts(data.paymentAccounts);
        }
      })
      .catch(() => {});
  }, [open]);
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

  // ငွေလွှဲပြေစာ (Slip Screenshot) Upload တင်ခြင်း
  const handleSlipUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingSlip(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch("https://leyar-market-api.onrender.com/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (res.ok && data.success && data.imagePath) {
        setPaymentSlipUrl(data.imagePath);
        toast.success(lang === "my" ? "✅ ငွေလွှဲပြေစာ ပုံတင်ပြီးပါပြီ" : "✅ Payment slip uploaded");
      } else {
        toast.error(data.message || "ပုံတင်မရပါ");
      }
    } catch {
      toast.error("Upload Server ချိတ်ဆက်မှု မရပါ");
    }
    setUploadingSlip(false);
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lines.length === 0) return;

  const isPos = canUsePos && mode === "POS";
    const activeMethod = isPos ? "CASH" : paymentMethod;
    const isDigital = ["KPAY", "WAVEPAY", "AYAPAY", "CBPAY"].includes(activeMethod);

    if (!isPos && isDigital && !paymentSlipUrl && !transactionId.trim()) {
      toast.error(
        lang === "my"
          ? "⚠️ ငွေလွှဲပြေစာ (Screenshot) တင်ပေးပါ သို့မဟုတ် Transaction ID (နောက်ဆုံး ၆ လုံး) ဖြည့်ပါ"
          : "⚠️ Please upload payment slip or enter Transaction ID",
      );
      return;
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
          totalAmount: total,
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
          totalAmount: finalTotal,
          cashReceived: paid > 0 ? paid : undefined,
          changeAmount: paid >= finalTotal ? paid - finalTotal : undefined,
        });

        toast.success(
          lang === "my"
            ? `✅ အော်ဒါ ${data.slipNo || "#" + data.orderId} အောင်မြင်စွာ တင်ပြီးပါပြီ!`
            : `✅ Order #${data.orderId} placed successfully!`,
        );
        clear();
        setCashReceived("");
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
    const win = window.open("", "_blank", "width=420,height=650");
    if (!win) return;
    win.document.write(`
      <html>
        <head>
          <title>Receipt ${receipt.slipNo}</title>
          <style>
            body { font-family: sans-serif; padding: 16px; color: #111; max-width: 340px; margin: auto; }
            h2 { text-align: center; margin: 0 0 4px; font-size: 18px; }
            p.sub { text-align: center; margin: 0 0 12px; font-size: 12px; color: #555; }
            .line { border-top: 1px dashed #999; margin: 10px 0; }
            .row { display: flex; justify-content: space-between; font-size: 12px; margin: 4px 0; }
            .bold { font-weight: bold; }
            table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 8px; }
            th, td { text-align: left; padding: 4px 0; }
            th.r, td.r { text-align: right; }
            .total { font-size: 15px; font-weight: bold; margin-top: 6px; }
          </style>
        </head>
        <body>
          <h2>Lèyar Market (လယ်ယာဈေး)</h2>
          <p class="sub">စိုက်ပျိုးရေးဆေးနှင့် ကိရိယာ အရောင်းပြေစာ</p>
          <div class="line"></div>
          <div class="row"><span>Slip No:</span><span class="bold">${receipt.slipNo}</span></div>
          <div class="row"><span>ရက်စွဲ:</span><span>${new Date(receipt.createdAt).toLocaleString("en-GB")}</span></div>
          <div class="row"><span>ငွေပေးချေမှု:</span><span class="bold">${receipt.paymentMethod}</span></div>
          ${receipt.transactionId ? `<div class="row"><span>Ref / Txn ID:</span><span>${receipt.transactionId}</span></div>` : ""}
          <div class="row"><span>ဝယ်သူ:</span><span>${receipt.customerName}</span></div>
          <div class="row"><span>ဖုန်း:</span><span>${receipt.phone}</span></div>
          <div class="line"></div>
          <table>
            <thead><tr><th>ပစ္စည်း</th><th class="r">ဦးရေ</th><th class="r">သင့်ငွေ</th></tr></thead>
            <tbody>
              ${receipt.items
                .map(
                  (it) =>
                    `<tr><td>${it.name}</td><td class="r">${it.qty}</td><td class="r">${Number(it.subtotal).toLocaleString()} Ks</td></tr>`,
                )
                .join("")}
            </tbody>
          </table>
          <div class="line"></div>
          <div class="row total"><span>စုစုပေါင်း:</span><span>${Number(receipt.totalAmount).toLocaleString()} ကျပ်</span></div>
          ${receipt.cashReceived ? `<div class="row"><span>ပေးငွေ:</span><span>${Number(receipt.cashReceived).toLocaleString()} ကျပ်</span></div>` : ""}
          ${receipt.changeAmount !== undefined ? `<div class="row bold"><span>ပြန်အမ်းငွေ:</span><span>${Number(receipt.changeAmount).toLocaleString()} ကျပ်</span></div>` : ""}
          <div class="line"></div>
          <p class="sub">ဝယ်ယူအားပေးမှုကို ကျေးဇူးတင်ပါသည်</p>
          <script>window.onload = function() { window.print(); }</script>
        </body>
      </html>
    `);
    win.document.close();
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
        <Button variant="outline" size="sm" className="relative cursor-pointer">
          <ShoppingBasket className="size-4" />
          <span className="hidden sm:inline">{t("cart")}</span>
          {count > 0 && (
            <span className="absolute -top-2 -right-2 grid size-5 place-items-center rounded-full bg-accent text-xs font-bold text-accent-foreground">
              {num(count, lang)}
            </span>
          )}
        </Button>
      </DialogTrigger>

            {/* True Full-Screen Checkout Modal */}
      <DialogContent className="fixed inset-0 top-0 left-0 flex h-screen w-screen max-w-none translate-x-0 translate-y-0 flex-col overflow-hidden rounded-none border-0 bg-card p-0 shadow-2xl sm:max-w-none">
        <DialogHeader className="flex flex-row items-center justify-between border-b bg-secondary/25 px-6 py-4 pr-14 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-500">
              <ShoppingBasket className="size-5" />
            </div>
            <div>
              <DialogTitle className="text-lg font-extrabold sm:text-xl">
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
            <div className="flex flex-wrap rounded-xl border bg-background p-1 text-xs shadow-sm">
              <button
                type="button"
                onClick={() => {
                  setReceipt(null);
                  setMode("ONLINE");
                }}
                className={`cursor-pointer rounded-lg px-3.5 py-1.5 font-bold transition ${
                  mode === "ONLINE" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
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
                className={`cursor-pointer rounded-lg px-3.5 py-1.5 font-bold transition ${
                  mode === "POS" ? "bg-emerald-600 text-white" : "text-muted-foreground"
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
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 font-bold transition ${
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
                  <span className="rounded-full bg-rose-600 px-1.5 py-0.2 text-[10px] font-extrabold text-white">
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

        {/* Digital Voucher Slip */}
        {receipt ? (
          <div className="flex flex-1 flex-col items-center justify-center overflow-auto p-6">
            <div className="w-full max-w-md rounded-3xl border border-emerald-500/30 bg-secondary/25 p-6 text-sm shadow-lg">
              <div className="mb-4 flex items-center justify-between border-b border-dashed pb-4">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="size-7 text-emerald-500" />
                  <div>
                    <p className="font-bold text-foreground">
                      {lang === "my" ? "အော်ဒါ အတည်ပြုပြီးပါပြီ" : "Order Confirmed"}
                    </p>
                    <p className="font-mono text-base font-extrabold text-primary">{receipt.slipNo}</p>
                  </div>
                </div>
                <span className="rounded-lg bg-primary/15 px-3 py-1 text-xs font-bold text-primary">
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
                    <span className="font-mono font-bold text-emerald-500">{receipt.transactionId}</span>
                  </div>
                )}
              </div>

              <div className="my-4 border-t border-dashed border-border" />

              <div className="max-h-44 space-y-2 overflow-auto text-xs">
                {receipt.items.map((it, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-foreground">{it.name}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {money(it.price, lang)} × {num(it.qty, lang)}
                      </p>
                    </div>
                    <span className="font-bold text-foreground">{money(it.subtotal, lang)}</span>
                  </div>
                ))}
              </div>

              <div className="my-4 border-t border-dashed border-border" />

              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-base font-extrabold text-primary">
                  <span>{lang === "my" ? "စုစုပေါင်း ကျသင့်ငွေ" : "Total Amount"}</span>
                  <span>{money(receipt.totalAmount, lang)}</span>
                </div>
                {receipt.cashReceived !== undefined && (
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{lang === "my" ? "ပေးငွေ (Cash)" : "Cash Received"}</span>
                    <span className="font-semibold text-foreground">{money(receipt.cashReceived, lang)}</span>
                  </div>
                )}
                {receipt.changeAmount !== undefined && (
                  <div className="flex justify-between text-xs font-bold text-emerald-500">
                    <span>{lang === "my" ? "ပြန်အမ်းငွေ (Change)" : "Change Due"}</span>
                    <span>{money(receipt.changeAmount, lang)}</span>
                  </div>
                )}
              </div>

              <div className="mt-6 flex gap-3">
                <Button
                  type="button"
                  onClick={handlePrintSlip}
                  className="h-11 flex-1 cursor-pointer rounded-xl bg-emerald-600 text-sm font-bold text-white hover:bg-emerald-500"
                >
                  <Printer className="mr-2 size-4" />
                  {lang === "my" ? "Slip Print ထုတ်မည်" : "Print Receipt"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setReceipt(null);
                    setOpen(false);
                  }}
                  className="h-11 cursor-pointer rounded-xl px-5 text-sm font-semibold"
                >
                  {lang === "my" ? "ပိတ်မည်" : "Close"}
                </Button>
              </div>
            </div>
          </div>
           ) : mode === "ORDERS_LIST" ? (
          /* စာရင်းကိုင်အတွက် Online အော်ဒါစာရင်း (တစ်ယောက်ချင်း List) */
          <div className="flex flex-1 flex-col overflow-hidden p-6 sm:p-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setOrderFilter("ALL")}
                  className={`h-9 cursor-pointer rounded-xl px-3.5 text-xs font-bold transition ${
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
                  className={`h-9 cursor-pointer rounded-xl px-3.5 text-xs font-bold transition ${
                    orderFilter === "PENDING"
                      ? "bg-amber-400 text-zinc-950"
                      : "border bg-secondary/50 text-foreground"
                  }`}
                >
                  {lang === "my" ? "စစ်ဆေးရန် / ငွေရှင်းရန်ကျန်" : "Pending / Unpaid"}
                </button>
                <button
                  type="button"
                  onClick={() => setOrderFilter("VERIFIED")}
                  className={`h-9 cursor-pointer rounded-xl px-3.5 text-xs font-bold transition ${
                    orderFilter === "VERIFIED"
                      ? "bg-sky-400 text-zinc-950"
                      : "border bg-secondary/50 text-foreground"
                  }`}
                >
                  {lang === "my" ? "ငွေရှင်းပြီး (Verified)" : "Verified"}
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
                {loadingOrders
                  ? lang === "my"
                    ? "စာရင်းဆွဲနေသည်..."
                    : "Refreshing..."
                  : lang === "my"
                    ? "စာရင်းပြန်စစ်မည်"
                    : "Refresh List"}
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
                      {lang === "my"
                        ? "Online အော်ဒါ စာရင်း မရှိသေးပါ။"
                        : "No online orders found."}
                    </div>
                  );
                }

                return (
                  <table className="w-full text-left text-sm">
                    <thead className="sticky top-0 border-b bg-muted/80 text-xs uppercase text-muted-foreground backdrop-blur-sm">
                      <tr>
                        <th className="px-4 py-3">Slip No</th>
                        <th className="px-4 py-3">
                          {lang === "my" ? "ဝယ်သူ / လိပ်စာ" : "Customer"}
                        </th>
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
                            </td>

                            <td className="px-4 py-3">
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
                                      {lang === "my" ? it.nameMy || it.name : it.nameEn || it.name}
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

                            <td className="px-4 py-3 text-right">
                              <div className="flex flex-wrap items-center justify-end gap-1.5">
                                {!isVerified && !isRejected && (
                                  <button
                                    type="button"
                                    onClick={() => handleVerifyOrder(o.id, "verified")}
                                    className="h-8 cursor-pointer rounded-xl bg-emerald-500 px-3 text-xs font-extrabold text-zinc-950 transition hover:bg-emerald-400"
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
                                  className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-xl border bg-secondary px-2.5 text-xs font-bold hover:bg-secondary/80"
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
                );
              })()}
            </div>
          </div>
        ) : (

          <div className="grid flex-1 grid-cols-1 overflow-hidden lg:grid-cols-12">
            {/* Left Column (7 Cols): Cart Items */}
            <div className="flex flex-col overflow-hidden border-b p-6 sm:p-8 lg:col-span-7 lg:border-r lg:border-b-0">
              {canUsePos && mode === "POS" && (
                <form onSubmit={handleBarcodeScan} className="mb-4">
                  <div className="relative flex items-center">
                    <ScanBarcode className="pointer-events-none absolute left-3.5 size-5 text-emerald-500" />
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
                      className="w-full rounded-2xl border-2 border-emerald-500/40 bg-emerald-950/15 py-2.5 pr-4 pl-11 text-sm font-semibold focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </form>
              )}

              <div className="flex-1 space-y-3 overflow-auto pr-1">
                {lines.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed py-12 text-center">
                    <ShoppingBasket className="mb-3 size-10 text-muted-foreground/50" />
                    <p className="text-sm font-medium text-muted-foreground">{t("emptyCart")}</p>
                  </div>
                ) : (
                  lines.map((l) => (
                    <div
                      key={l.id}
                      className="flex items-center justify-between gap-4 rounded-2xl border border-border/80 bg-background/60 p-4 transition hover:border-emerald-500/40"
                    >
                      <div className="flex min-w-0 items-center gap-4">
                        <img
                          src={l.product.image}
                          alt={l.product.name[lang]}
                          className="size-16 shrink-0 rounded-xl border object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-base font-bold text-foreground">
                            {l.product.name[lang]}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {lang === "my" ? "တစ်ခုဈေး:" : "Unit price:"}{" "}
                            {money(l.product.price, lang)}
                          </p>
                          <p className="mt-0.5 text-xs font-extrabold text-primary">
                            {lang === "my" ? "သင့်ငွေ:" : "Subtotal:"}{" "}
                            {money(l.product.price * l.qty, lang)}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <Button
                          size="icon"
                          variant="outline"
                          className="size-9 cursor-pointer rounded-xl text-base font-bold"
                          onClick={() => setQty(l.id, l.qty - 1)}
                        >
                          −
                        </Button>
                        <span className="w-7 text-center text-sm font-extrabold">
                          {num(l.qty, lang)}
                        </span>
                        <Button
                          size="icon"
                          variant="outline"
                          className="size-9 cursor-pointer rounded-xl text-base font-bold"
                          onClick={() => setQty(l.id, l.qty + 1)}
                        >
                          +
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="mt-4 flex items-center justify-between rounded-2xl border bg-secondary/35 px-5 py-3.5">
                <span className="text-sm font-bold text-muted-foreground">{t("total")}</span>
                <span className="text-xl font-extrabold text-primary">{money(total, lang)}</span>
              </div>
            </div>

            {/* Right Column (5 Cols): Delivery & Branded Payment Methods */}
            <form
              onSubmit={handleCheckout}
              className="flex flex-col justify-between overflow-auto bg-secondary/10 p-6 sm:p-8 lg:col-span-5"
            >
              <div className="space-y-4">
                {mode === "ONLINE" ? (
                  <>
                    <div className="space-y-2.5">
                      <p className="text-xs font-extrabold tracking-wider text-primary uppercase">
                        {lang === "my"
                          ? "၁။ ပို့ဆောင်ရမည့် လိပ်စာနှင့် ဖုန်းနံပါတ်"
                          : "1. Delivery Details"}
                      </p>
                      <input
                        type="text"
                        required
                        placeholder={lang === "my" ? "မှာယူသူ အမည်" : "Full name"}
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="h-11 w-full rounded-xl border border-emerald-500/30 bg-background px-4 text-sm outline-none focus:border-emerald-500"
                      />
                      <input
                        type="tel"
                        required
                        placeholder={lang === "my" ? "ဖုန်းနံပါတ်" : "Phone number"}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="h-11 w-full rounded-xl border border-emerald-500/30 bg-background px-4 text-sm outline-none focus:border-emerald-500"
                      />
                      <input
                        type="text"
                        required
                        placeholder={
                          lang === "my" ? "ကျေးရွာ / မြို့နယ် လိပ်စာ" : "Village / Township"
                        }
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="h-11 w-full rounded-xl border border-emerald-500/30 bg-background px-4 text-sm outline-none focus:border-emerald-500"
                      />
                    </div>

                    {/* Myanmar Pay Selection with Real Brand Logos */}
                    <div className="space-y-2.5">
                      <p className="text-xs font-extrabold tracking-wider text-primary uppercase">
                        {lang === "my"
                          ? "၂။ ငွေပေးချေမှု နည်းလမ်း ရွေးချယ်ပါ"
                          : "2. Select Payment Method"}
                      </p>
                      <div className="grid grid-cols-2 gap-2.5">
                        {payAccounts.map((acc: any) => {
                          const isSelected = paymentMethod === acc.id;
                          return (
                            <button
                              key={acc.id}
                              type="button"
                              onClick={() => setPaymentMethod(acc.id)}
                              className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-extrabold transition ${
                                isSelected
                                  ? `${acc.color} ring-2 ring-primary ring-offset-2 ring-offset-background`
                                  : "border-border bg-background text-foreground hover:border-emerald-500/40 hover:bg-secondary"
                              }`}
                            >
                              <div className="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-0.5 shadow-2xs">
                                <img
                                  src={
                                    acc.logoImage ||
                                    `/payments/${String(acc.id || "").toLowerCase()}.png`
                                  }
                                  alt={acc.label}
                                  onError={(e) => {
                                    e.currentTarget.style.display = "none";
                                    const fallback = e.currentTarget
                                      .nextElementSibling as HTMLElement;
                                    if (fallback) fallback.style.display = "flex";
                                  }}
                                  className="h-full w-full object-contain"
                                />
                                <span
                                  style={{ display: "none" }}
                                  className={`h-full w-full items-center justify-center rounded text-[10px] font-black ${acc.badgeBg}`}
                                >
                                  {acc.badgeText}
                                </span>
                              </div>
                              <span>{acc.label}</span>
                            </button>
                          );
                        })}

                        <button
                          type="button"
                          onClick={() => setPaymentMethod("COD")}
                          className={`col-span-2 flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-extrabold transition ${
                            paymentMethod === "COD"
                              ? "border-emerald-600 bg-emerald-600 text-white ring-2 ring-emerald-500 ring-offset-2 ring-offset-background"
                              : "border-border bg-background text-foreground hover:border-emerald-500/40 hover:bg-secondary"
                          }`}
                        >
                          <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-black">
                            COD
                          </span>
                          <span>
                            {lang === "my"
                              ? "အိမ်ရောက်ငွေချေ (Cash on Delivery)"
                              : "Cash on Delivery"}
                          </span>
                        </button>
                      </div>

                      {/* Large Scan-Ready Digital Pay QR & Slip Upload */}
                      {paymentMethod !== "COD" && selectedPay && (
                        <div className="space-y-4 rounded-2xl border border-emerald-500/30 bg-background p-4 shadow-sm">
                          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                            {/* Large QR Code Box (Scan ဖတ်ရန် ကြီးကြီး) */}
                            {selectedPay.qrImage ? (
                              <a
                                href={selectedPay.qrImage}
                                target="_blank"
                                rel="noreferrer"
                                title={
                                  lang === "my"
                                    ? "ပုံအကြီးချဲ့ကြည့်ရန် နှိပ်ပါ"
                                    : "Click to enlarge QR"
                                }
                                className="group flex shrink-0 flex-col items-center gap-1.5 rounded-2xl border border-emerald-500/30 bg-white p-2.5 shadow-sm"
                              >
                                <img
                                  src={selectedPay.qrImage}
                                  alt={selectedPay.label}
                                  className="size-44 object-contain transition-transform group-hover:scale-105"
                                />
                                <span className="text-[10px] font-bold text-emerald-700">
                                  {lang === "my" ? "🔍 ချဲ့ကြည့်ရန် နှိပ်ပါ" : "🔍 Click to enlarge"}
                                </span>
                              </a>
                            ) : (
                              <div className="flex size-44 shrink-0 flex-col items-center justify-center rounded-2xl border border-dashed bg-secondary/40 text-center">
                                <QrCode className="mb-1.5 size-10 text-muted-foreground" />
                                <span className="text-xs font-bold text-muted-foreground">
                                  {selectedPay.label} QR
                                </span>
                              </div>
                            )}

                            {/* Wallet Account Info with Brand Logo */}
                            <div className="min-w-0 flex-1 space-y-2 text-center sm:text-left">
                              <div className="flex items-center justify-center gap-2 sm:justify-start">
                                <div className="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-white p-0.5">
                                  <img
                                    src={
                                      (selectedPay as any).logoImage ||
                                      `/payments/${String(selectedPay.id || "").toLowerCase()}.png`
                                    }
                                    alt={selectedPay.label}
                                    onError={(e) => {
                                      e.currentTarget.style.display = "none";
                                      const fallback = e.currentTarget
                                        .nextElementSibling as HTMLElement;
                                      if (fallback) fallback.style.display = "flex";
                                    }}
                                    className="h-full w-full object-contain"
                                  />
                                  <span
                                    style={{ display: "none" }}
                                    className={`h-full w-full items-center justify-center rounded text-[10px] font-black ${selectedPay.badgeBg}`}
                                  >
                                    {selectedPay.badgeText}
                                  </span>
                                </div>
                                <span className="text-sm font-extrabold text-foreground">
                                  {selectedPay.label}
                                </span>
                              </div>

                              <p className="truncate text-xs font-bold text-foreground">
                                {selectedPay.accountName}
                              </p>

                              <div className="flex items-center justify-center gap-1.5 sm:justify-start">
                                <span className="font-mono text-base font-extrabold text-primary">
                                  {selectedPay.accountPhone}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    navigator.clipboard.writeText(
                                      selectedPay.accountPhone.replace(/\s+/g, ""),
                                    );
                                    toast.success(
                                      lang === "my"
                                        ? "ဖုန်းနံပါတ် Copy ကူးပြီးပါပြီ"
                                        : "Phone number copied!",
                                    );
                                  }}
                                  className="cursor-pointer rounded-lg border bg-secondary p-1.5 hover:bg-primary hover:text-primary-foreground"
                                  title="Copy Number"
                                >
                                  <Copy className="size-3.5" />
                                </button>
                              </div>

                              <p className="text-xs text-muted-foreground">
                                {lang === "my" ? "လွှဲရမည့်ပမာဏ:" : "Transfer amount:"}{" "}
                                <strong className="text-sm text-emerald-500">
                                  {money(total, lang)}
                                </strong>
                              </p>
                            </div>
                          </div>

                          {/* Slip Upload & Transaction ID */}
                          <div className="space-y-2.5 border-t pt-3">
                            <div className="flex items-center justify-between gap-2">
                              <label className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-primary/50 bg-primary/5 px-3 py-2.5 text-xs font-bold text-primary transition hover:bg-primary/10">
                                <Upload className="size-3.5" />
                                <span>
                                  {uploadingSlip
                                    ? lang === "my"
                                      ? "ပုံတင်နေပါသည်..."
                                      : "Uploading slip..."
                                    : paymentSlipUrl
                                      ? lang === "my"
                                        ? "ပြေစာပုံ ပြန်ပြောင်းမည်"
                                        : "Change Slip Image"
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
                              {paymentSlipUrl && (
                                <img
                                  src={paymentSlipUrl}
                                  alt="Slip Preview"
                                  className="size-11 rounded-xl border object-cover"
                                />
                              )}
                            </div>

                            <input
                              type="text"
                              placeholder={
                                lang === "my"
                                  ? "လုပ်ငန်းစဉ်နံပါတ် / Transaction ID (နောက်ဆုံး ၆ လုံး)"
                                  : "Transaction ID (Last 6 digits)"
                              }
                              value={transactionId}
                              onChange={(e) => setTransactionId(e.target.value)}
                              className="h-10 w-full rounded-xl border bg-secondary/30 px-3.5 text-xs outline-none focus:border-emerald-500"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  /* In-Store POS Mode */
                  <div className="space-y-3 rounded-2xl border border-emerald-500/30 bg-emerald-950/15 p-4 text-sm">
                    <p className="font-extrabold text-emerald-500">
                      {lang === "my" ? "ဆိုင်တွင်း POS ငွေရှင်းစနစ်" : "In-Store POS Counter"}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-muted-foreground">
                        {lang === "my" ? "ပေးငွေ (Cash):" : "Cash Received:"}
                      </span>
                      <input
                        type="number"
                        placeholder="0"
                        value={cashReceived}
                        onChange={(e) => setCashReceived(e.target.value)}
                        className="w-40 rounded-xl border bg-background px-3 py-2 text-right text-base font-extrabold"
                      />
                    </div>
                    {Number(cashReceived) > 0 && (
                      <div className="flex items-center justify-between border-t border-border/60 pt-2.5">
                        <span className="font-semibold text-muted-foreground">
                          {lang === "my" ? "ပြန်အမ်းငွေ:" : "Change Due:"}
                        </span>
                        <span
                          className={`text-lg font-extrabold ${
                            changeDue >= 0 ? "text-emerald-500" : "text-red-500"
                          }`}
                        >
                          {changeDue >= 0
                            ? money(changeDue, lang)
                            : lang === "my"
                              ? "ငွေမလောက်ပါ"
                              : "Insufficient cash"}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <Button
                type="submit"
                className="mt-5 h-12 w-full cursor-pointer rounded-2xl text-base font-extrabold shadow-lg"
                disabled={lines.length === 0 || ordering || uploadingSlip}
              >
                {ordering
                  ? lang === "my"
                    ? "လုပ်ဆောင်နေပါသည်..."
                    : "Processing..."
                  : canUsePos && mode === "POS"
                    ? lang === "my"
                      ? "ငွေရှင်းပြီး Slip ထုတ်မည်"
                      : "Complete POS Sale & Print Slip"
                    : paymentMethod === "COD"
                      ? lang === "my"
                        ? "အိမ်ရောက်ငွေချေဖြင့် အော်ဒါတင်မည်"
                        : "Place COD Order"
                      : lang === "my"
                        ? `${selectedPay?.label || ""} ဖြင့် အော်ဒါအတည်ပြုမည်`
                        : `Confirm Order with ${selectedPay?.label || ""}`}
              </Button>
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
    "rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition hover:bg-secondary/60 hover:text-foreground";
  const active = {
    className:
      "rounded-lg px-3 py-1.5 text-sm font-semibold bg-secondary text-secondary-foreground",
  };

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <Ticker />
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
               <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5 font-display text-xl font-bold text-primary"
        >
          <BrandLogo className="size-9" />
          <span className="hidden sm:inline">{t("brand")}</span>
        </Link>


        <nav className="flex min-w-0 flex-1 gap-1 overflow-x-auto">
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
        {isAdmin && (
          <Button
            asChild
            size="sm"
            className="shrink-0 rounded-full bg-emerald-600 px-3.5 text-xs font-extrabold text-white shadow-sm hover:bg-emerald-500"
          >
            <Link to="/admin" className="flex items-center gap-1.5">
              <ShieldCheck className="size-3.5" />
              <span>{lang === "my" ? "Admin စနစ်" : "Admin Panel"}</span>
            </Link>
          </Button>
        )}

        <Button
          asChild
          variant={user ? "secondary" : "outline"}
          size="sm"
          className="shrink-0 rounded-full px-3.5"
        >
          <Link to="/account" className="flex items-center gap-1.5">
            {user?.role === "broker" ? (
              <Store className="size-3.5 text-amber-600 dark:text-amber-400" />
            ) : (
              <User className="size-3.5 text-primary" />
            )}
            <span className="max-w-[100px] truncate text-xs font-semibold">
              {user ? user.fullName : lang === "my" ? "အကောင့်" : "Account"}
            </span>
          </Link>
        </Button>

        <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme">
          {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setLang(lang === "en" ? "my" : "en")}
          aria-label="Switch language"
        >
          {lang === "en" ? "မြန်မာ" : "EN"}
        </Button>
        <CartSheet />
      </div>
    </header>
  );
}

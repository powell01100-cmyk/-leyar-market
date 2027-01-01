import { useState, type FormEvent } from "react";
import {
  Phone,
  Store,
  MapPin,
  MoreVertical,
  Pencil,
  CheckCircle2,
  Trash2,
  AlertTriangle,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cropTypes, money, num, type Listing, unitLabel, units } from "@/lib/data";
import { useLang, tx } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { API_BASE } from "../lib/api";

export function ListingCard({ l }: { l: Listing }) {
  const { lang, t } = useLang();
  const { user, isAdmin, adminPassword } = useAuth();
  const crop = cropTypes.find((c) => c.id === l.crop);
  const title = l.title ? tx(lang, l.title) : crop ? tx(lang, crop.name) : l.crop;

  const [menuOpen, setMenuOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [titleMy, setTitleMy] = useState(l.title?.my ?? (crop ? crop.name.my : l.crop));
  const [price, setPrice] = useState(String(l.price));
  const [qty, setQty] = useState(String(l.qty));
  const [unit, setUnit] = useState(l.unit);
  const [sellerMy, setSellerMy] = useState(l.seller.my);
  const [locationMy, setLocationMy] = useState(l.location.my);
  const [phone, setPhone] = useState(l.phone);

  const [brokerRating, setBrokerRating] = useState<number>(5);
  const [brokerComment, setBrokerComment] = useState<string>("");
  const [brokerIsReport, setBrokerIsReport] = useState<boolean>(false);
  const [submittingBrokerReview, setSubmittingBrokerReview] = useState<boolean>(false);

  const getCustomImage = () => {
    if (l.image && !l.image.startsWith("/crops/")) return l.image;
    const tMy = l.title?.my || "";
    if (tMy.includes("ထောပတ်ပဲ")) return "/crop/butter-bean.jpg";
    if (tMy.includes("ကုလားပဲ")) return "/crop/chickpea.jpg";
    if (tMy.includes("ပဲတီစိမ်း")) return "/crop/Green-beans.jpg";
    if (tMy.includes("နှမ်းနက်")) return "/crop/seasame-black.jpg";
    return crop?.image || "/crop/sesame-seed.jpg";
  };
  // ဖုန်းနံပါတ် ၁ လုံး သို့မဟုတ် ၂ လုံး ခွဲထုတ်ခြင်း
  const phoneList = l.phone
    .split(/[,/]+/)
    .map((p) => p.trim())
    .filter(Boolean);
  const primaryPhone = phoneList[0] || l.phone.trim();
  const secondaryPhone = phoneList[1] || "";

  // Viber / Telegram / WhatsApp အတွက် +959 format ပြောင်းခြင်း
  const toIntlPhone = (raw: string) => {
    const digits = raw.replace(/\D/g, "");
    if (digits.startsWith("959")) return `+${digits}`;
    if (digits.startsWith("09")) return `+95${digits.slice(1)}`;
    return `+959${digits}`;
  };
  const intlPhone = toIntlPhone(primaryPhone);

  const copyPhoneNumber = (numText: string) => {
    navigator.clipboard.writeText(numText);
    toast.success(
      lang === "my"
        ? `📋 ဖုန်းနံပါတ် (${numText}) ကို Copy ကူးပြီးပါပြီ!`
        : `📋 Copied phone number: ${numText}`,
    );
  };

  const openEditModal = () => {
    setTitleMy(l.title?.my ?? (crop ? crop.name.my : l.crop));
    setPrice(String(l.price));
    setQty(String(l.qty));
    setUnit(l.unit);
    setSellerMy(l.seller.my);
    setLocationMy(l.location.my);
    setPhone(l.phone);
    setMenuOpen(false);
    setEditOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("https://leyar-market-api.onrender.com/api/listings/edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: l.id,
          titleMy,
          titleEn: titleMy,
          price: Number(price),
          qty: Number(qty),
          unit,
          locationMy,
          sellerMy,
          phone,
          password: adminPassword,
        }),
      });
      if (res.ok) {
        toast.success("သီးနှံဈေးကွက် စာရင်း ပြင်ဆင်ပြီးပါပြီ!");
        window.dispatchEvent(new Event("listings-updated"));
        setEditOpen(false);
      } else {
        toast.error("ပြင်ဆင်၍ မရပါ။ Backend Server ကို ပြန်ဖွင့်ကြည့်ပါ။");
      }
    } catch {
      toast.error("Server ချိတ်ဆက်မှု ပြတ်တောက်နေပါသည်");
    }
    setSaving(false);
  };

  const handleMarkSold = async () => {
    setMenuOpen(false);
    try {
      const res = await fetch("https://leyar-market-api.onrender.com/api/listings/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: l.id, status: "sold", password: adminPassword }),
      });
      if (res.ok) {
        toast.success("ဝယ်ယူပြီး (စာရင်းပိတ်သိမ်းပြီး) ပါပြီ");
        window.dispatchEvent(new Event("listings-updated"));
      }
    } catch {}
  };

  const confirmDelete = async () => {
    setSaving(true);
    try {
      const res = await fetch("https://leyar-market-api.onrender.com/api/listings/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: l.id, password: adminPassword }),
      });
      if (res.ok) {
        toast.success("စာရင်းကို အပြီးတိုင် ဖျက်ပြီးပါပြီ");
        setDeleteOpen(false);
        window.dispatchEvent(new Event("listings-updated"));
      } else {
        toast.error("ဖျက်၍ မရပါ");
      }
    } catch {
      toast.error("Server ချိတ်ဆက်မှု ပြတ်တောက်နေပါသည်");
    }
    setSaving(false);
  };

  return (
    <>
      <div className="flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
          <img
            src={getCustomImage()}
            alt={title}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = "/crop/sesame-seed.jpg";
            }}
            className="h-full w-full object-cover"
          />

          <span className="absolute top-2.5 left-2.5 rounded-full border border-emerald-500/25 bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900 shadow-sm backdrop-blur-sm dark:bg-zinc-950/90 dark:text-emerald-300">
            {crop ? tx(lang, crop.name) : title}
          </span>
        </div>

        <div className="flex flex-1 flex-col p-3.5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-1 flex-1 text-base font-bold">{title}</h3>

            {isAdmin && !user && (
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setMenuOpen(!menuOpen)}
                  aria-label="More options"
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-secondary hover:text-foreground"
                >
                  <MoreVertical className="h-4 w-4" />
                </button>

                {menuOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                    <div className="absolute right-0 z-20 mt-1 w-48 overflow-hidden rounded-xl border bg-card py-1 text-xs shadow-xl">
                      <button
                        type="button"
                        onClick={openEditModal}
                        className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left font-medium transition hover:bg-secondary"
                      >
                        <Pencil className="h-3.5 w-3.5 text-primary" />
                        ဈေးနှုန်းနှင့် အချက်အလက် ပြင်မည်
                      </button>
                      <button
                        type="button"
                        onClick={handleMarkSold}
                        className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left font-medium transition hover:bg-secondary"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-amber-500" />
                        ဝယ်ယူပြီး (စာရင်းပိတ်မည်)
                      </button>

                      <div className="my-1 border-t" />
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          setDeleteOpen(true);
                        }}
                        className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left font-medium text-destructive transition hover:bg-destructive/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        စာရင်း ဖျက်မည်
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          <p className="mt-1 text-base font-extrabold text-primary">
            {money(l.price, lang)}{" "}
            <span className="text-xs font-normal text-muted-foreground">
              / {unitLabel(l.unit, lang)}
            </span>
          </p>

          <div className="mt-3.5 space-y-2.5 border-t pt-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <Store className="h-4 w-4" />
              </div>
              <span className="line-clamp-1 text-sm font-bold text-foreground">
                {tx(lang, l.seller)}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500">
                <MapPin className="h-4 w-4" />
              </div>
              <span className="line-clamp-1 text-xs font-medium text-muted-foreground">
                {tx(lang, l.location)}
              </span>
            </div>

            <p className="pt-0.5 text-xs font-medium text-muted-foreground">
              {t("qty")}:{" "}
              <span className="font-semibold text-foreground">
                {num(l.qty, lang)} {unitLabel(l.unit, lang)}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
              if (isMobile && phoneList.length === 1) {
                window.location.href = `tel:${primaryPhone.replace(/\s+/g, "")}`;
              } else {
                setContactOpen(true);
              }
            }}
            className="mt-3.5 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-primary/15 px-3 py-2 text-xs font-bold text-primary transition hover:bg-primary hover:text-primary-foreground"
          >
            <Phone className="size-3.5" />
            {t("contact")}
          </button>
        </div>
      </div>

      {/* ပြင်ဆင်ရန် Popup */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>သီးနှံဈေးကွက် အချက်အလက် ပြင်ဆင်ရန်</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-3">
            <div className="grid gap-1.5">
              <Label className="text-xs">သီးနှံအမျိုးအစား / ခေါင်းစဉ်</Label>
              <Input required value={titleMy} onChange={(e) => setTitleMy(e.target.value)} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label className="text-xs">ဈေးနှုန်း (ကျပ်)</Label>
                <Input
                  required
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </div>
              <div className="grid gap-1.5">
                <Label className="text-xs">ယူနစ်</Label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="h-9 rounded-md border bg-background px-3 text-sm"
                >
                  {Object.entries(units).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v[lang]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label className="text-xs">ပမာဏ</Label>
                <Input
                  required
                  type="number"
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                />
              </div>
              <div className="grid gap-1.5">
                <Label className="text-xs">ဖုန်းနံပါတ်</Label>
                <Input required value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label className="text-xs">ပွဲရုံ / ရောင်းသူအမည်</Label>
                <Input required value={sellerMy} onChange={(e) => setSellerMy(e.target.value)} />
              </div>
              <div className="grid gap-1.5">
                <Label className="text-xs">တည်နေရာ</Label>
                <Input
                  required
                  value={locationMy}
                  onChange={(e) => setLocationMy(e.target.value)}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setEditOpen(false)}>
                မလုပ်တော့ပါ
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "သိမ်းနေပါသည်..." : "ပြင်ဆင်မှု သိမ်းမည်"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* သီးနှံစာရင်း ဖျက်ရန် အတည်ပြု Popup (Modern Left-Aligned Design) */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="max-w-md overflow-hidden rounded-2xl border border-border bg-card p-0 shadow-2xl">
          {/* အပေါ်ပိုင်း: Icon နှင့် ခေါင်းစဉ် (Left-Aligned) */}
          <div className="p-6 pb-5">
            <div className="flex items-start gap-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10 text-red-500">
                <Trash2 className="size-5" />
              </div>
              <div className="space-y-1 text-left">
                <DialogHeader>
                  <DialogTitle className="text-left text-lg font-bold tracking-tight text-foreground">
                    စာရင်းကို ဖျက်မှာ သေချာပါသလား?
                  </DialogTitle>
                </DialogHeader>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  ဤသီးနှံစာရင်းကို စနစ်ထဲမှ အပြီးတိုင် ဖယ်ရှားမည်ဖြစ်ပြီး ပြန်လည်ရယူနိုင်မည် မဟုတ်ပါ။
                </p>
              </div>
            </div>

            {/* အလယ်ပိုင်း: ဖျက်မည့် သီးနှံအမည် ပြသသည့် Highlight Box */}
            <div className="mt-4 flex items-center justify-between rounded-xl border border-border/80 bg-secondary/40 px-4 py-3">
              <span className="text-xs font-medium text-muted-foreground">သီးနှံစာရင်း</span>
              <span className="text-sm font-bold text-foreground">{title}</span>
            </div>
          </div>

          {/* အောက်ခြေပိုင်း: အရောင်ကွဲ Footer Bar နှင့် ခလုတ် (၂) ခု */}
          <div className="flex items-center justify-end gap-2.5 border-t border-border/70 bg-secondary/25 px-6 py-4">
            <Button
              type="button"
              variant="outline"
              className="h-10 cursor-pointer rounded-xl px-4 text-sm font-semibold"
              onClick={() => setDeleteOpen(false)}
            >
              မဖျက်တော့ပါ
            </Button>
            <Button
              type="button"
              variant="destructive"
              className="h-10 cursor-pointer rounded-xl bg-red-600 px-5 text-sm font-bold text-white shadow-sm hover:bg-red-700"
              disabled={saving}
              onClick={confirmDelete}
            >
              {saving ? "ဖျက်နေပါသည်..." : "အပြီးတိုင် ဖျက်မည်"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ဆက်သွယ်ရန် အချက်အလက် Popup (Laptop & Multi-Contact View) */}
      <Dialog open={contactOpen} onOpenChange={setContactOpen}>
        <DialogContent className="max-h-[90vh] w-[95vw] max-w-2xl overflow-y-auto rounded-3xl border-emerald-500/25 bg-card p-5 shadow-2xl sm:max-w-2xl sm:p-7">
          <DialogHeader className="border-b pb-4">
            <div className="flex items-center gap-3">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                <Store className="size-5" />
              </div>
              <div>
                <DialogTitle className="text-lg font-extrabold">{tx(lang, l.seller)}</DialogTitle>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="size-3.5 text-amber-500" />
                  <span>{tx(lang, l.location)}</span>
                </p>
              </div>
            </div>
          </DialogHeader>

          <div className="mt-3 space-y-4">
            {/* ၁။ ဖုန်းနံပါတ်များ (အနည်းဆုံး ၂ လုံး ပြသရန်) */}
            <div className="space-y-2">
              <p className="text-xs font-bold tracking-wider text-primary uppercase">
                {lang === "my" ? "၁။ တိုက်ရိုက်ဆက်သွယ်ရန် ဖုန်းနံပါတ်များ" : "1. Direct Phone Numbers"}
              </p>

              {/* ဖုန်းနံပါတ် (၁) */}
              <div className="flex items-center justify-between rounded-2xl border bg-secondary/35 px-3.5 py-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    <Phone className="size-4" />
                  </span>
                  <div>
                    <p className="text-[11px] text-muted-foreground">
                      {lang === "my" ? "ပင်မဖုန်းနံပါတ် (၁)" : "Primary Phone (1)"}
                    </p>
                    <p className="text-sm font-extrabold tracking-wide">{primaryPhone}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => copyPhoneNumber(primaryPhone)}
                    className="cursor-pointer rounded-xl border bg-background px-2.5 py-1.5 text-xs font-bold transition hover:bg-secondary"
                  >
                    Copy
                  </button>
                  <a
                    href={`tel:${primaryPhone.replace(/\s+/g, "")}`}
                    className="rounded-xl bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground transition hover:brightness-105"
                  >
                    {lang === "my" ? "ခေါ်မည်" : "Call"}
                  </a>
                </div>
              </div>

              {/* ဖုန်းနံပါတ် (၂) */}
              <div className="flex items-center justify-between rounded-2xl border bg-secondary/35 px-3.5 py-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    <Phone className="size-4" />
                  </span>
                  <div>
                    <p className="text-[11px] text-muted-foreground">
                      {lang === "my" ? "အရန်ဖုန်းနံပါတ် (၂)" : "Secondary Phone (2)"}
                    </p>
                    <p className="text-sm font-extrabold tracking-wide">
                      {secondaryPhone || (lang === "my" ? "ထပ်မံထည့်သွင်းထားခြင်း မရှိပါ" : "Not provided")}
                    </p>
                  </div>
                </div>
                {secondaryPhone && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => copyPhoneNumber(secondaryPhone)}
                      className="cursor-pointer rounded-xl border bg-background px-2.5 py-1.5 text-xs font-bold transition hover:bg-secondary"
                    >
                      Copy
                    </button>
                    <a
                      href={`tel:${secondaryPhone.replace(/\s+/g, "")}`}
                      className="rounded-xl bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground transition hover:brightness-105"
                    >
                      {lang === "my" ? "ခေါ်မည်" : "Call"}
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* ၂။ Viber, Telegram, WhatsApp တိုက်ရိုက်စာပို့ရန် */}
            <div className="space-y-2">
              <p className="text-xs font-bold tracking-wider text-primary uppercase">
                {lang === "my" ? "၂။ မက်ဆေ့ချ် ပေးပို့ရန် (Chat Apps)" : "2. Direct Messaging Apps"}
              </p>

              <div className="grid grid-cols-3 gap-2.5">
                {/* Viber */}
                <a
                  href={`viber://chat?number=${encodeURIComponent(intlPhone)}`}
                  className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-[#7360f2]/30 bg-[#7360f2]/10 p-3 text-xs font-bold text-[#7360f2] transition hover:bg-[#7360f2] hover:text-white"
                >
                  <svg className="size-6 fill-current" viewBox="0 0 24 24">
                    <path d="M11.4 0C5.5 0 .7 4.4.7 10c0 2.9 1.3 5.5 3.4 7.3v3.8c0 .5.6.8 1 .5l3.3-2.3c1 .2 2 .3 3 .3 5.9 0 10.7-4.4 10.7-9.8C22.1 4.4 17.3 0 11.4 0zm5.3 14.1c-.3.8-1.4 1.5-2.1 1.6-.6.1-1.3.2-3.8-.8-3.2-1.3-5.2-4.5-5.4-4.7-.2-.2-1.3-1.7-1.3-3.2s.8-2.3 1.1-2.6c.3-.3.6-.4.8-.4h.6c.2 0 .5-.1.7.5.3.7.9 2.2 1 2.4.1.2.1.4 0 .6-.1.2-.2.3-.4.5-.2.2-.4.4-.5.6-.2.2-.3.4-.1.7.2.3.9 1.5 2 2.4 1.4 1.2 2.5 1.6 2.9 1.8.3.2.5.1.7-.1.2-.2.8-.9 1-1.3.2-.3.4-.3.7-.2.3.1 1.9.9 2.2 1.1.3.2.6.2.6.4.1.2.1.9-.2 1.7z" />
                  </svg>
                  <span>Viber</span>
                </a>

                {/* Telegram */}
                <a
                  href={`https://t.me{intlPhone}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-[#229ED9]/30 bg-[#229ED9]/10 p-3 text-xs font-bold text-[#229ED9] transition hover:bg-[#229ED9] hover:text-white"
                >
                  <svg className="size-6 fill-current" viewBox="0 0 24 24">
                    <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.14.18-.357.295-.6.295l.213-3.054 5.56-5.022c.24-.213-.054-.334-.373-.121l-6.869 4.326-2.96-.924c-.64-.203-.658-.64.135-.954l11.566-4.458c.538-.196 1.006.128.832.94z" />
                  </svg>
                  <span>Telegram</span>
                </a>

                {/* WhatsApp */}
                <a
                  href={`https://wa.me{intlPhone.replace("+", "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-[#25D366]/30 bg-[#25D366]/10 p-3 text-xs font-bold text-[#1da851] transition hover:bg-[#25D366] hover:text-white"
                >
                  <svg className="size-6 fill-current" viewBox="0 0 24 24">
                    <path d="M12.031 0C5.4 0 .031 5.369.031 12c0 2.115.553 4.18 1.602 6.002L0 24l6.168-1.617A11.95 11.95 0 0 0 12.031 24c6.63 0 12-5.369 12-12s-5.37-12-12-12zm6.985 16.969c-.293.826-1.711 1.582-2.371 1.682-.609.092-1.381.131-2.227-.139-.514-.164-1.174-.383-2.018-.748-3.549-1.531-5.867-5.105-6.045-5.342-.176-.236-1.443-1.918-1.443-3.658 0-1.74.912-2.596 1.236-2.949.324-.354.707-.443.943-.443.236 0 .471.002.678.012.217.01.508-.082.795.607.293.707 1.002 2.447 1.09 2.625.088.176.146.383.029.619-.117.236-.176.383-.354.588-.176.207-.371.461-.531.619-.176.176-.361.367-.154.721.207.354.918 1.514 1.971 2.453 1.354 1.207 2.496 1.582 2.85 1.758.354.176.559.146.766-.088.207-.236.883-1.031 1.119-1.385.236-.354.471-.295.795-.176.324.117 2.062.973 2.416 1.15.354.176.588.266.678.412.088.146.088.854-.205 1.68z" />
                  </svg>
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>

            {/* ၃။ လူမှုကွန်ရက် လင့်ခ်များ (Facebook & TikTok) */}
            <div className="space-y-2">
              <p className="text-xs font-bold tracking-wider text-primary uppercase">
                {lang === "my" ? "၃။ လူမှုကွန်ရက် စာမျက်နှာများ" : "3. Social Media Profiles"}
              </p>

              <div className="grid grid-cols-2 gap-2.5">
                {/* Facebook */}
                <a
                  href={`https://facebook.com{encodeURIComponent(tx(lang, l.seller))}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 rounded-2xl border border-[#1877F2]/30 bg-[#1877F2]/10 px-4 py-2.5 text-xs font-bold text-[#1877F2] transition hover:bg-[#1877F2] hover:text-white"
                >
                  <svg className="size-4 fill-current" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                  <span>Facebook</span>
                </a>

                {/* TikTok */}
                <a
                  href={`https://tiktok.com{encodeURIComponent(tx(lang, l.seller))}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 rounded-2xl border border-foreground/20 bg-secondary/70 px-4 py-2.5 text-xs font-bold text-foreground transition hover:bg-foreground hover:text-background"
                >
                  <svg className="size-4 fill-current" viewBox="0 0 24 24">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                  </svg>
                  <span>TikTok</span>
                </a>
              </div>
            </div>
                   {/* ၄။ ပွဲရုံကိုယ်စားလှယ်အား အကဲဖြတ်ရန် (Clean & Compact Rating UI) */}
            <div className="space-y-3 rounded-2xl border border-border/80 bg-secondary/20 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-extrabold tracking-wide text-amber-500 uppercase">
                  {lang === "my"
                    ? "၄။ ပွဲရုံကိုယ်စားလှယ်အား အကဲဖြတ်ရန်"
                    : "4. Rate & Review Broker"}
                </p>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setBrokerRating(star)}
                      className="cursor-pointer p-0.5 transition hover:scale-110"
                    >
                      <Star
                        className={`size-5 ${
                          brokerRating >= star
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
                value={brokerComment}
                onChange={(e) => setBrokerComment(e.target.value)}
                placeholder={
                  lang === "my"
                    ? "ဈေးနှုန်းမှန်ကန်မှုနှင့် ဝန်ဆောင်မှုအပေါ် မှတ်ချက်ရေးပါ..."
                    : "Write your review about this broker..."
                }
                className="w-full rounded-xl border bg-background p-3 text-xs font-medium outline-none focus:border-amber-500"
              />

              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => setBrokerIsReport(!brokerIsReport)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                    brokerIsReport
                      ? "border-amber-500/50 bg-amber-500/15 text-amber-400"
                      : "border-border bg-background text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span>{brokerIsReport ? "✓" : "⚑"}</span>
                  <span>
                    {lang === "my"
                      ? "Admin ထံ အကြောင်းကြားရန်"
                      : "Notify Admin"}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={submittingBrokerReview}
                  onClick={async () => {
                    setSubmittingBrokerReview(true);
                    try {
                      const sellerName = tx(lang, l.seller);
                      const res = await fetch(`${API_BASE}/api/broker-reviews`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          brokerName: sellerName,
                          brokerPhone: l.phone,
                          rating: brokerRating,
                          comment: brokerComment,
                          isReport: brokerIsReport,
                        }),
                      });
                      const data = await res.json();
                      if (res.ok && data.success) {
                        toast.success(
                          lang === "my"
                            ? "✅ ပွဲရုံကိုယ်စားလှယ်အပေါ် သုံးသပ်ချက် ပေးပို့ပြီးပါပြီ"
                            : "✅ Broker review submitted!",
                        );
                        setBrokerComment("");
                        setBrokerIsReport(false);
                        setBrokerRating(5);
                      }
                    } catch {
                      toast.error("Server ချိတ်ဆက်မှု မရပါ");
                    }
                    setSubmittingBrokerReview(false);
                  }}
                  className="cursor-pointer rounded-xl bg-amber-400 px-5 py-2 text-xs font-extrabold text-zinc-950 shadow-xs transition hover:bg-amber-300 disabled:opacity-50"
                >
                  {submittingBrokerReview
                    ? "..."
                    : lang === "my"
                      ? "သုံးသပ်ချက် ပို့မည်"
                      : "Submit Rating"}
                </button>
              </div>
            </div>

          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

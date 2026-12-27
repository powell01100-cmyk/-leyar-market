import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { toast } from "sonner";
import {
  Plus,
  Wheat,
  Banknote,
  Scale,
  Tag,
  Package,
  MapPin,
  Store,
  Phone,
  ShieldCheck,
  PackageCheck,
  Trash2,
  LogOut,
  Settings,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ListingCard } from "@/components/ListingCard";
import { useAuth } from "@/lib/auth";

import { useLang } from "@/lib/i18n";
import { cropTypes, units } from "@/lib/data";
import { useListings } from "@/lib/listings";

export const Route = createFileRoute("/market")({
  validateSearch: z.object({ crop: z.string().optional(), q: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Crop Trading Marketplace — Lèyar Market" },
      {
        name: "description",
        content:
          "Farmers post rice, beans, sesame and corn with price, quantity and location. Buyers contact them directly.",
      },
      { property: "og:title", content: "Crop Trading Marketplace — Lèyar Market" },
      { property: "og:description", content: "Buy harvest directly from farmers across Myanmar." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Market,
});

function Market() {
  const { t, lang } = useLang();
  const { crop, q } = Route.useSearch();
  const nav = Route.useNavigate();
  const { listings, addListing } = useListings();
  const { user, isAdmin, adminPassword, logoutAdmin } = useAuth();
  const [adminBusyId, setAdminBusyId] = useState<string | null>(null);

  const handleAdminMarkSold = async (id: string) => {
    setAdminBusyId(id);
    try {
      const res = await fetch("https://https://leyar-market-apiabout:sanitizedlistings/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: "sold", password: adminPassword }),
      });
          if (res.ok) {
        toast.success(
          lang === "my" ? "✨ ဝယ်ယူပြီး (စာရင်းပိတ်သိမ်းပြီး) ပါပြီ" : "✨ Marked as Closed",
        );
        window.location.reload();
      }
else {
        toast.error(lang === "my" ? "🚫 ခွင့်ပြုချက် မရှိပါ" : "🚫 Unauthorized");
      }
    } catch {
      toast.error(lang === "my" ? "⚡ Server ချိတ်ဆက်မှု မရပါ" : "⚡ Server error");
    }
    setAdminBusyId(null);
  };

  const handleAdminDeleteListing = async (id: string) => {
    const ok = window.confirm(
      lang === "my"
        ? "ဤသီးနှံစာရင်းကို အပြီးတိုင် ဖျက်ပစ်ရန် သေချာပါသလား?"
        : "Are you sure you want to permanently delete this listing?",
    );
    if (!ok) return;

    setAdminBusyId(id);
    try {
      const res = await fetch("https://https://leyar-market-apiabout:sanitizedlistings/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, password: adminPassword }),
      });
      if (res.ok) {
        toast.success(
          lang === "my" ? "🗑️ စာရင်းကို အပြီးတိုင် ဖျက်ပြီးပါပြီ" : "🗑️ Listing deleted permanently",
        );
        window.location.reload();
      } else {
        toast.error(lang === "my" ? "🚫 ခွင့်ပြုချက် မရှိပါ" : "🚫 Unauthorized");
      }
    } catch {
      toast.error(lang === "my" ? "⚡ Server ချိတ်ဆက်မှု မရပါ" : "⚡ Server error");
    }
    setAdminBusyId(null);
  };

  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const query = (q ?? "").toLowerCase();
  const shown = listings.filter(
    (l) =>
      (!crop || l.crop === crop) &&
      (!query ||
        `${l.location.en} ${l.location.my} ${l.seller.en} ${l.seller.my}`
          .toLowerCase()
          .includes(query)),
  );

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    const f = new FormData(e.currentTarget);
    const s = (k: string) => String(f.get(k) ?? "").trim();
    const both = (v: string) => ({ en: v, my: v });

    const selectedCrop = cropTypes.find((c) => c.id === s("crop"));

    await addListing({
      id: `u${Date.now()}`,
      crop: s("crop"),
      ...(s("title") ? { title: both(s("title")) } : {}),
      price: Number(s("price")),
      qty: Number(s("qty")),
      unit: s("unit"),
      location: both(s("location")),
      seller: both(s("seller")),
      phone: s("phone"),
      date: new Date().toISOString().slice(0, 10),
      image: selectedCrop?.image ?? "/crop/sesame-seed.jpg",
    });

    setSubmitting(false);
    setOpen(false);
    toast.success(t("posted"));
  };

    return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold md:text-4xl">{t("market")}</h1>
          <p className="mt-1 text-muted-foreground">{t("inland")}</p>
        </div>


        {(user?.role === "broker" || isAdmin) && (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="size-4" /> {lang === "my" ? "ဝယ်လိုအားတင်ရန်" : "Post Buying Request"}
              </Button>
            </DialogTrigger>

            <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl border-emerald-500/25 bg-card p-6 shadow-2xl sm:max-w-2xl sm:p-8">
              <DialogHeader className="border-b pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                    <Store className="size-5" />
                  </div>
                  <div>
                    <DialogTitle className="text-xl font-extrabold tracking-tight">
                      {lang === "my" ? "ပွဲရုံ / ကိုယ်စားလှယ် ဝယ်လိုအားတင်မည်" : "Post Crop Buying Request"}
                    </DialogTitle>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {lang === "my"
                        ? "ဝယ်ယူလိုသော သီးနှံအမျိုးအစား၊ ပေါက်ဈေးနှင့် ဆက်သွယ်ရန် အချက်အလက်များ ဖြည့်သွင်းပါ"
                        : "Enter crop details, buying price, quantity, and broker contact information"}
                    </p>
                  </div>
                </div>
              </DialogHeader>

              <form onSubmit={submit} className="mt-4 space-y-5">
                {/* အပိုင်း (၁) - သီးနှံနှင့် ဈေးနှုန်း အချက်အလက် */}
                <div className="space-y-4 rounded-2xl border bg-secondary/25 p-4 sm:p-5">
                  <p className="text-xs font-bold tracking-wider text-primary uppercase">
                    {lang === "my" ? "၁။ သီးနှံနှင့် ဝယ်ယူမည့် ဈေးနှုန်း" : "1. Crop & Pricing Details"}
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="grid gap-1.5">
                      <Label htmlFor="crop" className="flex items-center gap-1.5 text-xs font-semibold">
                        <Wheat className="size-3.5 text-primary" />
                        <span>{t("crop")}</span>
                      </Label>
                      <select
                        id="crop"
                        name="crop"
                        required
                        className="h-11 rounded-xl border bg-background px-3.5 text-sm font-medium outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                      >
                        {cropTypes.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name[lang]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid gap-1.5">
                      <Label htmlFor="title" className="flex items-center gap-1.5 text-xs font-semibold">
                        <Tag className="size-3.5 text-primary" />
                        <span>
                          {lang === "my"
                            ? "သီးနှံအမျိုးအစားခွဲ (မထည့်လည်းရသည်)"
                            : "Crop Variety (Optional)"}
                        </span>
                      </Label>
                      <Input
                        id="title"
                        name="title"
                        className="h-11 rounded-xl px-3.5 text-sm"
                        placeholder={
                          lang === "my"
                            ? "ဥပမာ - စမုံနက်နှမ်း / ပေါ်ဆန်းမွှေး"
                            : "e.g. Black Sesame / Paw San"
                        }
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="grid gap-1.5">
                      <Label htmlFor="price" className="flex items-center gap-1.5 text-xs font-semibold">
                        <Banknote className="size-3.5 text-primary" />
                        <span>
                          {lang === "my" ? "တစ်ယူနစ် ဝယ်ဈေး (ကျပ်)" : "Price per Unit (MMK)"}
                        </span>
                      </Label>
                      <Input
                        id="price"
                        name="price"
                        type="number"
                        required
                        placeholder="150000"
                        className="h-11 rounded-xl px-3.5 text-sm font-bold text-primary"
                      />
                    </div>

                    <div className="grid gap-1.5">
                      <Label htmlFor="qty" className="flex items-center gap-1.5 text-xs font-semibold">
                        <Package className="size-3.5 text-primary" />
                        <span>
                          {lang === "my" ? "ဝယ်လိုသည့် အရေအတွက်" : "Total Quantity"}
                        </span>
                      </Label>
                      <Input
                        id="qty"
                        name="qty"
                        type="number"
                        required
                        placeholder="100"
                        className="h-11 rounded-xl px-3.5 text-sm font-semibold"
                      />
                    </div>

                    <div className="grid gap-1.5">
                      <Label htmlFor="unit" className="flex items-center gap-1.5 text-xs font-semibold">
                        <Scale className="size-3.5 text-primary" />
                        <span>
                          {lang === "my" ? "ရေတွက်ပုံ ယူနစ်" : "Unit"}
                        </span>
                      </Label>
                      <select
                        id="unit"
                        name="unit"
                        className="h-11 rounded-xl border bg-background px-3.5 text-sm font-medium outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                      >
                        {Object.entries(units).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v[lang]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>


                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="grid gap-1.5">
                      <Label
                        htmlFor="price"
                        className="flex items-center gap-1.5 text-xs font-semibold"
                      >
                        <Banknote className="size-3.5 text-primary" />
                        <span>{t("price")}</span>
                      </Label>
                      <Input
                        id="price"
                        name="price"
                        type="number"
                        required
                        placeholder="0"
                        className="h-11 rounded-xl px-3.5 text-sm font-bold text-primary"
                      />
                    </div>

                    <div className="grid gap-1.5">
                      <Label
                        htmlFor="qty"
                        className="flex items-center gap-1.5 text-xs font-semibold"
                      >
                        <Package className="size-3.5 text-primary" />
                        <span>{t("qty")}</span>
                      </Label>
                      <Input
                        id="qty"
                        name="qty"
                        type="number"
                        required
                        placeholder="0"
                        className="h-11 rounded-xl px-3.5 text-sm font-semibold"
                      />
                    </div>

                    <div className="grid gap-1.5">
                      <Label
                        htmlFor="unit"
                        className="flex items-center gap-1.5 text-xs font-semibold"
                      >
                        <Scale className="size-3.5 text-primary" />
                        <span>{t("unit")}</span>
                      </Label>
                      <select
                        id="unit"
                        name="unit"
                        className="h-11 rounded-xl border bg-background px-3.5 text-sm font-medium outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                      >
                        {Object.entries(units).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v[lang]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* အပိုင်း (၂) - ပွဲရုံ / ကိုယ်စားလှယ် ဆက်သွယ်ရန် အချက်အလက် */}
                <div className="space-y-4 rounded-2xl border bg-secondary/25 p-4 sm:p-5">
                  <p className="text-xs font-bold tracking-wider text-primary uppercase">
                    {lang === "my" ? "၂။ ပွဲရုံ / ကိုယ်စားလှယ် အချက်အလက်" : "2. Broker Contact Details"}
                  </p>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="grid gap-1.5">
                      <Label
                        htmlFor="seller"
                        className="flex items-center gap-1.5 text-xs font-semibold"
                      >
                        <Store className="size-3.5 text-primary" />
                        <span>{t("name")}</span>
                      </Label>
                      <Input
                        id="seller"
                        name="seller"
                        required
                        defaultValue={user?.fullName ?? (isAdmin ? "Admin" : "")}
                        placeholder={lang === "my" ? "ပွဲရုံ / ကိုယ်စားလှယ် အမည်" : "Broker / Shop Name"}
                        className="h-11 rounded-xl px-3.5 text-sm"
                      />
                    </div>

                    <div className="grid gap-1.5">
                      <Label
                        htmlFor="phone"
                        className="flex items-center gap-1.5 text-xs font-semibold"
                      >
                        <Phone className="size-3.5 text-primary" />
                        <span>{t("phone")}</span>
                      </Label>
                      <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        required
                        defaultValue={user?.phone ?? ""}
                        placeholder="09xxxxxxxxx"
                        className="h-11 rounded-xl px-3.5 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid gap-1.5">
                    <Label
                      htmlFor="location"
                      className="flex items-center gap-1.5 text-xs font-semibold"
                    >
                      <MapPin className="size-3.5 text-primary" />
                      <span>{t("location")}</span>
                    </Label>
                    <Input
                      id="location"
                      name="location"
                      required
                      defaultValue={user?.address ?? ""}
                      placeholder={lang === "my" ? "မြို့နယ် / ပွဲရုံ တည်နေရာ" : "Township / Location"}
                      className="h-11 rounded-xl px-3.5 text-sm"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setOpen(false)}
                    className="h-11 rounded-xl px-5 text-sm font-semibold"
                  >
                    {lang === "my" ? "မလုပ်တော့ပါ" : "Cancel"}
                  </Button>
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="h-11 rounded-xl px-8 text-sm font-bold shadow-md"
                  >
                    {submitting ? "..." : t("post")}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}

   
      </div>

      <div className="mt-6 flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          {[undefined, ...cropTypes].map((c) => (
            <button
              key={c?.id ?? "all"}
              onClick={() => nav({ to: ".", search: (p) => ({ ...p, crop: c?.id }) })}
              className={`flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-medium ${
                crop === c?.id ? "bg-primary text-primary-foreground" : "bg-card hover:bg-secondary"
              }`}
            >
              {c && (
                <img
                  src={c.image}
                  alt={c.name[lang]}
                  className="size-4 rounded-full object-cover"
                />
              )}
              {c ? c.name[lang] : t("all")}
            </button>
          ))}
        </div>
        <Input
          className="md:max-w-sm"
          placeholder={t("search")}
          defaultValue={q ?? ""}
          onChange={(e) =>
            nav({
              to: ".",
              search: (p) => ({ ...p, q: e.target.value || undefined }),
              replace: true,
            })
          }
        />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
        {shown.map((l) => (
          <ListingCard key={l.id} l={l} />
        ))}
      </div>
    </main>
  );
}

function Field({
  id,
  label,
  type = "text",
  placeholder,
  defaultValue,
}: {
  id: string;
  label: string;
  type?: string;
  placeholder?: string;
  defaultValue?: string;
}) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        name={id}
        type={type}
        required
        min={type === "number" ? 1 : undefined}
        defaultValue={defaultValue}
        {...(placeholder ? { placeholder } : {})}
      />
    </div>
  );
}

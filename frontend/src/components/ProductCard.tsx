import { useState, type FormEvent } from "react";
import { MoreVertical, Pencil, Trash2, CheckCircle2, XCircle, ImagePlus, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useLang } from "@/lib/i18n";
import { useCart, type LiveProduct } from "@/lib/cart";
import { useAuth } from "@/lib/auth";
import { money, type Product } from "@/lib/data";

export function ProductCard({ p }: { p: Product }) {
  const { lang, t } = useLang();
  const { add, catalog, refreshCatalog } = useCart();
  const { isAdmin, adminPassword } = useAuth();

  const live: LiveProduct = catalog.find((item) => item.id === p.id) ?? p;
  const inStock = "inStock" in live ? live.inStock !== false : true;

  const [menuOpen, setMenuOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [nameMy, setNameMy] = useState(live.name.my);
  const [nameEn, setNameEn] = useState(live.name.en);
  const [price, setPrice] = useState(String(live.price));
  const [unitMy, setUnitMy] = useState(live.unit.my);
  const [unitEn, setUnitEn] = useState(live.unit.en);
  const [stockState, setStockState] = useState(inStock);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(live.image);

  const openEditModal = () => {
    setNameMy(live.name.my);
    setNameEn(live.name.en);
    setPrice(String(live.price));
    setUnitMy(live.unit.my);
    setUnitEn(live.unit.en);
    setStockState(inStock);
    setImageFile(null);
    setPreviewUrl(live.image);
    setMenuOpen(false);
    setEditOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      let finalImage = live.image;
      if (imageFile) {
        const fd = new FormData();
        fd.append("image", imageFile);
        const upRes = await fetch("https://https://leyar-market-apiabout:sanitizedupload", { method: "POST", body: fd });
        const upData = await upRes.json();
        if (upRes.ok && upData.success) {
          finalImage = upData.imagePath;
        }
      }

      const res = await fetch("https://https://leyar-market-apiabout:sanitizedproducts/edit-full", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dbId: live.dbId,
          id: live.id,
          nameMy,
          nameEn,
          price: Number(price),
          unitMy,
          unitEn,
          imagePath: finalImage,
          inStock: stockState,
          password: adminPassword,
        }),
      });

      if (res.ok) {
        toast.success("ပြင်ဆင်မှုများ အောင်မြင်စွာ သိမ်းပြီးပါပြီ!");
        await refreshCatalog();
        setEditOpen(false);
      } else {
        toast.error("ပြင်ဆင်၍ မရပါ။ Backend Server ကို ပြန်ဖွင့်ကြည့်ပါ။");
      }
    } catch {
      toast.error("Server ချိတ်ဆက်မှု ပြတ်တောက်နေပါသည်");
    }
    setSaving(false);
  };

  const handleQuickStockToggle = async () => {
    setMenuOpen(false);
    try {
      const res = await fetch("https://https://leyar-market-apiabout:sanitizedproducts/edit-full", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dbId: live.dbId,
          id: live.id,
          nameMy: live.name.my,
          nameEn: live.name.en,
          price: live.price,
          unitMy: live.unit.my,
          unitEn: live.unit.en,
          imagePath: live.image,
          inStock: !inStock,
          password: adminPassword,
        }),
      });
      if (res.ok) {
        toast.success(!inStock ? "ပစ္စည်းရှိ ပြောင်းပြီးပါပြီ" : "ပစ္စည်းကုန် ပြောင်းပြီးပါပြီ");
        await refreshCatalog();
      }
    } catch {}
  };

  const confirmDelete = async () => {
    setSaving(true);
    try {
      const res = await fetch("https://https://leyar-market-apiabout:sanitizedproducts/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dbId: live.dbId, id: live.id, password: adminPassword }),
      });
      if (res.ok) {
        toast.success("ပစ္စည်းကို အပြီးတိုင် ဖျက်ပြီးပါပြီ");
        setDeleteOpen(false);
        await refreshCatalog();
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
      <div className="group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-white/95">
          <img
            src={live.image}
            alt={live.name[lang]}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />

          {!inStock && (
            <span className="absolute left-2.5 top-2.5 rounded-full bg-red-600/95 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-sm">
              {lang === "my" ? "ပစ္စည်းကုန်" : "Out of stock"}
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <span className="block text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                {t(live.category)}
              </span>
              <h3 className="mt-0.5 line-clamp-1 text-sm font-bold text-foreground">
                {live.name[lang]}
              </h3>
            </div>

            {isAdmin && (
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
                        ပုံနှင့် ဈေးနှုန်း ပြင်ဆင်မည်
                      </button>
                      <button
                        type="button"
                        onClick={handleQuickStockToggle}
                        className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left font-medium transition hover:bg-secondary"
                      >
                        {inStock ? (
                          <>
                            <XCircle className="h-3.5 w-3.5 text-amber-500" />
                            ပစ္စည်းကုန် အဖြစ်ပြောင်းရန်
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
                            ပစ္စည်းရှိ ပြန်ဖွင့်ရန်
                          </>
                        )}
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
                        အပြီးတိုင် ဖျက်မည်
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          <p className="mt-1 text-xs text-muted-foreground">{live.unit[lang]}</p>

          <div className="mt-auto flex flex-col gap-2.5 pt-3">
            <span className="text-base font-extrabold text-primary">
              {money(live.price, lang)}
            </span>
            <Button
              size="sm"
              className="w-full rounded-xl"
              disabled={!inStock}
              onClick={() => {
                add(live.id);
                toast.success(t("added"));
              }}
            >
              {inStock ? t("addToCart") : lang === "my" ? "ပစ္စည်းကုန်နေသည်" : "Out of stock"}
            </Button>
          </div>
        </div>
      </div>

      {/* ပြင်ဆင်ရန် Popup */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>ပစ္စည်း အချက်အလက် ပြင်ဆင်ရန်</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-3.5">
            <div className="flex items-center gap-4 rounded-xl border bg-muted/40 p-3">
              <img
                src={previewUrl}
                alt="Preview"
                className="h-16 w-16 rounded-lg border bg-white object-cover"
              />
              <div className="flex-1">
                <Label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold">
                  <ImagePlus className="h-3.5 w-3.5 text-primary" /> ပုံအသစ် ပြောင်းလဲရန်
                </Label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    setImageFile(file);
                    if (file) setPreviewUrl(URL.createObjectURL(file));
                  }}
                  className="w-full text-xs file:mr-2 file:rounded-lg file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-primary-foreground hover:file:bg-primary/90"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label className="text-xs">မြန်မာအမည်</Label>
                <Input required value={nameMy} onChange={(e) => setNameMy(e.target.value)} />
              </div>
              <div className="grid gap-1.5">
                <Label className="text-xs">English Name</Label>
                <Input value={nameEn} onChange={(e) => setNameEn(e.target.value)} />
              </div>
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
                <Label className="text-xs">ယူနစ် (မြန်မာ)</Label>
                <Input required value={unitMy} onChange={(e) => setUnitMy(e.target.value)} />
              </div>
            </div>

            <label className="flex items-center justify-between rounded-xl border p-3 text-xs font-medium">
              <span>လက်ကျန် အခြေအနေ (In Stock)</span>
              <input
                type="checkbox"
                checked={stockState}
                onChange={(e) => setStockState(e.target.checked)}
                className="h-4 w-4 accent-primary"
              />
            </label>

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

            {/* ဖျက်ရန် အတည်ပြု Popup (Real-world Modern SaaS / E-commerce Design) */}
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
                    ပစ္စည်းကို ဖျက်မှာ သေချာပါသလား?
                  </DialogTitle>
                </DialogHeader>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  ဤပစ္စည်းကို စာရင်းထဲမှ အပြီးတိုင် ဖယ်ရှားမည်ဖြစ်ပြီး ပြန်လည်ရယူနိုင်မည် မဟုတ်ပါ။
                </p>
              </div>
            </div>

            {/* အလယ်ပိုင်း: ဖျက်မည့် ပစ္စည်းအမည် ပြသသည့် Highlight Box */}
            <div className="mt-4 flex items-center justify-between rounded-xl border border-border/80 bg-secondary/40 px-4 py-3">
              <span className="text-xs font-medium text-muted-foreground">ပစ္စည်းအမည်</span>
              <span className="text-sm font-bold text-foreground">{live.name.my}</span>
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

    </>
  );
}

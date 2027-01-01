import { useState, useMemo, useEffect } from "react";

import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import {
  Search,
  Star,
  FileText,
  X,
  ShoppingBasket,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { useLang, type Key } from "@/lib/i18n";
import { useCart } from "@/lib/cart";
import { money } from "@/lib/data";
import { toast } from "sonner";

export const Route = createFileRoute("/store")({
  validateSearch: z.object({ cat: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Agri-Supplies Store — Lèyar Market" },
      {
        name: "description",
        content: "Fertilizers, seeds, pesticides and farming tools delivered to your farm.",
      },
      { property: "og:title", content: "Agri-Supplies Store — Lèyar Market" },
      { property: "og:description", content: "Fertilizers, seeds, pesticides and farming tools." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Store,
});

const cats: string[] = [
  "insecticide",
  "fungicide",
  "herbicide",
  "foliar",
  "fertilizer",
  "organic",
  "seed",
  "tool",
  "pesticide",
  "crop",
];

function getCatLabel(cat: string | undefined, lang: "my" | "en") {
  if (!cat || cat === "all") return lang === "my" ? "အားလုံး" : "All";
  const labels: Record<string, { my: string; en: string }> = {
    insecticide: { my: "ပိုးသတ်ဆေး", en: "Insecticide" },
    fungicide: { my: "မှိုသတ်ဆေး", en: "Fungicide" },
    herbicide: { my: "ပေါင်းသတ်ဆေး", en: "Herbicide" },
    foliar: { my: "အားတိုးဆေး / ရွက်ဖျန်းဆေး", en: "Foliar & Growth" },
    fertilizer: { my: "ဓာတ်မြေဩဇာ", en: "Fertilizer" },
    organic: { my: "သဘာဝမြေဩဇာ", en: "Organic" },
    seed: { my: "မျိုးစေ့များ", en: "Seeds" },
    tool: { my: "စိုက်ပျိုးရေးကိရိယာ", en: "Tools" },
    pesticide: { my: "ဆေးဝါးများ", en: "Pesticide" },
    crop: { my: "သီးနှံ / အခြား", en: "Crop / Other" },
  };
  return labels[cat] ? labels[cat][lang] : cat;
}

function getSectionTitle(cat: string, lang: "my" | "en") {
  if (lang === "en") return "Product Details & Usage Guide";
  if (["pesticide", "insecticide", "fungicide", "herbicide", "foliar"].includes(cat)) {
    return "ဆေးအညွှန်းနှင့် အသုံးပြုပုံ အသေးစိတ်";
  }
  if (["fertilizer", "organic"].includes(cat)) {
    return "မြေဩဇာ အာနိသင်နှင့် အသုံးပြုပုံ";
  }
  if (cat === "seed") return "မျိုးစေ့ အချက်အလက်နှင့် စိုက်ပျိုးနည်း";
  if (cat === "tool") return "ကိရိယာ အချက်အလက်နှင့် အသုံးပြုပုံ";
  return "ပစ္စည်း အချက်အလက် အသေးစိတ်";
}

function getDefaultExplanation(p: any, lang: "my" | "en") {
  if (p?.description?.[lang]) return p.description[lang];
  if (p?.explanation?.[lang]) return p.explanation[lang];

  const cat = p?.category;
  if (lang === "my") {
    if (cat === "pesticide") {
      return "ရေ (၄) ဂါလံဝင် ဆေးဖျန်းပုံး တစ်ပုံးလျှင် ဆေး (၂၀ မှ ၃၀ CC) နှုန်းဖြင့် သမအောင် ရောစပ်ပြီး နံနက်ပိုင်း သို့မဟုတ် ညနေနေအေးချိန်တွင် အရွက်အောက်မျက်နှာပြင်အထိ နှံ့စပ်အောင် ပက်ဖျန်းပါ။ မရိတ်သိမ်းမီ (၇) ရက်အလို ဆေးဖျန်းခြင်း ရပ်နားပါ။";
    }
    if (cat === "fertilizer") {
      return "အပင်ငယ်စဉ်နှင့် အသီးအပွင့်ဝင်ချိန်တွင် တစ်ဧကလျှင် (၁ အိတ် မှ ၂ အိတ်) နှုန်းဖြင့် အပင်ခြေမှ (၄) လက်မခန့် ခွာ၍ ကျွေးပေးပါ။ မြေဆီလွှာ စိုစွတ်နေချိန်တွင် အသုံးပြုပါက အာနိသင် ပိုမိုထိရောက်ပါသည်။";
    }
    if (cat === "seed") {
      return "အပင်ပေါက်နှုန်း ကောင်းမွန်စေရန် မစိုက်ပျိုးမီ မျိုးစေ့ကို ရေသန့်ဖြင့် (၄-၆) နာရီခန့် စိမ်ပြီး မြေဆီလွှာ ကောင်းမွန်စွာ ပြုပြင်ထားသော စိုက်ခင်းတွင် အတန်းလိုက် စိုက်ပျိုးပါ။";
    }
    if (cat === "tool") {
      return "ခိုင်ခံ့မှုမြင့်မားသော လယ်ယာသုံး ကိရိယာဖြစ်ပြီး ရေရှည်အသုံးခံစေရန် အသုံးပြုပြီးတိုင်း ရေဆေးသန့်စင်၍ ခြောက်သွေ့သောနေရာတွင် သိမ်းဆည်းပါ။";
    }
    return "အရည်အသွေးမြင့် စိုက်ပျိုးရေးထွက်ကုန် ဖြစ်ပြီး စနစ်တကျ ရွေးချယ်သန့်စင်ထားပါသည်။";
  }

  return "High-quality agricultural supply. Follow standard usage instructions for best results and durability.";
}
function Store() {
  const { t, lang } = useLang();
  const { catalog, add } = useCart();
  const { cat } = Route.useSearch();
  const nav = Route.useNavigate();

  const [liveProducts, setLiveProducts] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  const [userRatings, setUserRatings] = useState<Record<string, number>>(() => {
    try {
      return JSON.parse(localStorage.getItem("leyar_product_ratings") || "{}");
    } catch {
      return {};
    }
  });
  useEffect(() => {
    const apiBase =
      window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
        ? "http://localhost:5000"
        : "https://leyar-market-api.onrender.com";

    fetch(`${apiBase}/api/products`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setLiveProducts(data);
        }
      })
      .catch(() => {});
  }, []);

  const activeCatalog = liveProducts.length > 0 ? liveProducts : catalog;
  const pageSize = 15;

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeCatalog.filter((p) => {
      const matchCat = cat ? p.category === cat : true;
      const matchQuery =
        !q ||
        p.name?.my?.toLowerCase().includes(q) ||
        p.name?.en?.toLowerCase().includes(q) ||
        String(p.barcode || "")
          .toLowerCase()
          .includes(q) ||
        p.id.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [activeCatalog, cat, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const shown = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleRateProduct = (productId: string, stars: number) => {
    const updated = { ...userRatings, [productId]: stars };
    setUserRatings(updated);
    localStorage.setItem("leyar_product_ratings", JSON.stringify(updated));
    toast.success(lang === "my" ? `⭐ ကြယ် (${stars}) ပွင့် အဆင့်သတ်မှတ်ပြီးပါပြီ` : `Rated ${stars} stars!`);
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold md:text-4xl">{t("store")}</h1>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder={lang === "my" ? "ပစ္စည်းအမည် ရှာဖွေရန်..." : "Search products..."}
            className="h-11 w-full rounded-xl border bg-card pr-4 pl-10 text-sm font-medium outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="mt-6 flex flex-wrap gap-2">
        {[undefined, ...cats].map((c) => (
          <button
            key={c ?? "all"}
            onClick={() => {
              setPage(1);
              nav({ to: ".", search: c ? { cat: c } : {} });
            }}
            className={`shrink-0 cursor-pointer rounded-full border px-4 py-1.5 text-sm font-medium transition ${
              cat === c ? "bg-primary text-primary-foreground" : "bg-card hover:bg-secondary"
            }`}
          >
            {getCatLabel(c, lang)}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      {shown.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed p-12 text-center text-sm text-muted-foreground">
          {lang === "my" ? "ရှာဖွေနေသော ပစ္စည်း မတွေ့ပါ။" : "No matching products found."}
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-5">
          {shown.map((p) => {
            const ratingVal = userRatings[p.id] || (p as any).rating || 4.8;
            return (
              <div key={p.id} className="group flex flex-col">
                <ProductCard p={p} />

                {/* Clean Rating & Details Bar */}
                <div className="mt-2 flex items-center justify-between rounded-2xl border border-border/80 bg-card px-3 py-2 text-xs shadow-xs">
                  <span className="inline-flex items-center gap-1 font-extrabold text-amber-500">
                    <Star className="size-3.5 fill-amber-400 text-amber-400" />
                    <span>{Number(ratingVal).toFixed(1)}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(p)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-500/10 px-2 py-0.5 font-extrabold text-emerald-500 transition hover:bg-emerald-500 hover:text-zinc-950"
                  >
                    <FileText className="size-3" />
                    <span>{lang === "my" ? "အသေးစိတ်" : "Details"}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((numPage) => (
            <button
              key={numPage}
              type="button"
              onClick={() => setPage(numPage)}
              className={`size-10 cursor-pointer rounded-xl border text-sm font-bold transition ${
                currentPage === numPage
                  ? "bg-primary text-primary-foreground"
                  : "bg-card hover:bg-secondary"
              }`}
            >
              {numPage}
            </button>
          ))}
        </div>
      )}

      {/* Large & Modern Product Details Modal */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border-2 border-emerald-500/30 bg-card p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedProduct(null)}
              className="absolute top-5 right-5 flex size-10 cursor-pointer items-center justify-center rounded-full border bg-secondary text-foreground transition hover:bg-muted"
            >
              <X className="size-5" />
            </button>

            {/* Top Hero Section */}
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <img
                src={selectedProduct.image}
                alt={selectedProduct.name[lang]}
                className="size-32 shrink-0 rounded-2xl border-2 border-border bg-white object-cover shadow-md sm:size-36"
              />
              <div className="min-w-0 flex-1 pr-6">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-extrabold text-emerald-500">
                  <Sparkles className="size-3.5" />
                  <span>{getCatLabel(selectedProduct.category, lang)}</span>
                </span>
                <h2 className="mt-2 text-xl font-black text-foreground sm:text-2xl">
                  {selectedProduct.name[lang]}
                </h2>
                <p className="mt-0.5 text-sm font-medium text-muted-foreground">
                  {selectedProduct.unit[lang]}
                </p>
                <p className="mt-2.5 font-mono text-2xl font-black text-emerald-400 sm:text-3xl">
                  {money(selectedProduct.price, lang)}
                </p>
              </div>
            </div>

            {/* Rating Card */}
            <div className="mt-6 rounded-2xl border bg-secondary/25 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-extrabold text-foreground">
                  {lang === "my" ? "သုံးစွဲသူ အဆင့်သတ်မှတ်ချက် (Customer Rating)" : "Customer Rating"}
                </span>
                <span className="rounded-xl border border-amber-500/30 bg-amber-500/15 px-3 py-1 font-mono text-sm font-black text-amber-400">
                  ⭐ {Number(userRatings[selectedProduct.id] || 4.8).toFixed(1)} / 5.0
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => {
                  const active = (userRatings[selectedProduct.id] || 5) >= star;
                  return (
                    <button
                      key={star}
                      type="button"
                      onClick={() => handleRateProduct(selectedProduct.id, star)}
                      className="cursor-pointer rounded-xl border border-transparent p-1.5 transition hover:scale-110 hover:border-amber-500/30 hover:bg-amber-500/10"
                    >
                      <Star
                        className={`size-7 ${
                          active ? "fill-amber-400 text-amber-400" : "text-muted-foreground"
                        }`}
                      />
                    </button>
                  );
                })}
                <span className="ml-1 text-xs font-medium text-muted-foreground">
                  {lang === "my" ? "(ကြယ်ပွင့်နှိပ်၍ အမှတ်ပေးနိုင်ပါသည်)" : "(Tap stars to rate)"}
                </span>
              </div>
            </div>

            {/* Detailed Explanation Card (Admin Description & Usage Guide ချိတ်ဆက်ပြီး) */}
            <div className="mt-5 space-y-4 rounded-2xl border-2 border-emerald-500/25 bg-emerald-500/5 p-5">
              {/* 1. ပစ္စည်းအကြောင်း အသေးစိတ် (Description) */}
              <div>
                <div className="flex items-center gap-2 text-base font-extrabold text-emerald-400">
                  <FileText className="size-5 shrink-0" />
                  <span>{getSectionTitle(selectedProduct.category, lang)}</span>
                </div>

                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-foreground/95 sm:text-base">
                  {(selectedProduct as any).description &&
                  String((selectedProduct as any).description).trim() !== ""
                    ? String((selectedProduct as any).description)
                    : getDefaultExplanation(selectedProduct, lang)}
                </p>
              </div>

              {/* 2. အသုံးပြုပုံ အညွှန်း (Usage Guide - Admin ထည့်ထားပါက ပြသမည်) */}
              {(selectedProduct as any).usageGuide &&
                String((selectedProduct as any).usageGuide).trim() !== "" && (
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5">
                    <div className="text-xs font-extrabold tracking-wide text-amber-500 uppercase">
                      {lang === "my" ? "📋 အသုံးပြုပုံ အညွှန်း (Usage Guide)" : "📋 Usage Guide & Dosage"}
                    </div>
                    <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed font-medium text-foreground">
                      {String((selectedProduct as any).usageGuide)}
                    </p>
                  </div>
                )}

              {/* 3. Barcode & Stock Status */}
              <div className="flex flex-wrap items-center gap-4 border-t border-emerald-500/20 pt-3 text-xs font-bold text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="size-4 text-emerald-500" />
                  <span>
                    {lang === "my" ? "ပစ္စည်းမှန် / ဈေးနှုန်းမှန် အာမခံ" : "100% Authentic Guaranteed"}
                  </span>
                </span>

                {(selectedProduct as any).barcode && (
                  <span className="rounded-md bg-background/80 px-2 py-0.5 font-mono text-[11px] text-foreground">
                    Barcode: {(selectedProduct as any).barcode}
                  </span>
                )}

                <span className="inline-flex items-center gap-1.5 text-emerald-400">
                  <CheckCircle2 className="size-4" />
                  <span>
                    {selectedProduct.inStock !== false
                      ? lang === "my"
                        ? `လက်ကျန်ရှိသည် (${
                            (selectedProduct as any).stock !== undefined
                              ? `${(selectedProduct as any).stock} ခု`
                              : "In Stock"
                          })`
                        : `In Stock${
                            (selectedProduct as any).stock !== undefined
                              ? ` (${(selectedProduct as any).stock})`
                              : ""
                          }`
                      : lang === "my"
                        ? "လက်ကျန်ပြတ် (Out of Stock)"
                        : "Out of Stock"}
                  </span>
                </span>
              </div>
            </div>

            {/* Large Action Buttons */}
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => {
                  add(selectedProduct.id);
                  toast.success(
                    lang === "my"
                      ? `✅ ${selectedProduct.name.my} ကို ခြင်းတောင်းထဲ ထည့်ပြီးပါပြီ`
                      : `Added ${selectedProduct.name.en} to cart`,
                  );
                  setSelectedProduct(null);
                }}
                className="flex h-14 flex-1 cursor-pointer items-center justify-center gap-2.5 rounded-2xl bg-emerald-500 text-base font-black text-zinc-950 shadow-lg transition hover:bg-emerald-400"
              >
                <ShoppingBasket className="size-5" />
                <span>{lang === "my" ? "ခြင်းတောင်းထဲ ထည့်မည်" : "Add to Cart"}</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="h-14 cursor-pointer rounded-2xl border-2 px-6 text-sm font-extrabold transition hover:bg-secondary"
              >
                {lang === "my" ? "ပိတ်မည်" : "Close"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

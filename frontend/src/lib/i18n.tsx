import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "my";
type Dict = Record<string, { en: string; my: string }>;

export const dict = {
  brand: { en: "Lèyar Market", my: "လယ်ယာ ဈေး" },
  home: { en: "Home", my: "ပင်မ" },
  store: { en: "Agri-Supplies", my: "စိုက်ပျိုးရေးပစ္စည်း" },
  market: { en: "Crop Market", my: "သီးနှံဈေးကွက်" },
  cart: { en: "Cart", my: "ခြင်းတောင်း" },
  todayPrices: { en: "Today's prices", my: "ယနေ့ဈေးနှုန်း" },
  heroTitle: { en: "From seed to sale, all in one field.", my: "မျိုးစေ့မှ ရောင်းချမှုအထိ တစ်နေရာတည်းမှာ" },
  heroSub: {
    en: "Buy quality fertilizers, seeds and tools — and sell your harvest directly to buyers across Myanmar.",
    my: "အရည်အသွေးကောင်း မြေဩဇာ၊ မျိုးစေ့နှင့် ကိရိယာများ ဝယ်ယူပြီး သင့်သီးနှံကို ဝယ်သူများထံ တိုက်ရိုက်ရောင်းချပါ။",
  },
  shopNow: { en: "Shop supplies", my: "ပစ္စည်းဝယ်မည်" },
  sellCrop: { en: "Sell your crop", my: "သီးနှံရောင်းမည်" },
  all: { en: "All", my: "အားလုံး" },
  fertilizer: { en: "Fertilizers", my: "မြေဩဇာ" },
  seed: { en: "Seeds", my: "မျိုးစေ့" },
  pesticide: { en: "Pesticides", my: "ပိုးသတ်ဆေး" },
  tool: { en: "Tools", my: "ကိရိယာ" },
  insecticide: { en: "Insecticide", my: "ပိုးသတ်ဆေး" },
  fungicide: { en: "Fungicide", my: "မှိုသတ်ဆေး" },
  herbicide: { en: "Herbicide", my: "ပေါင်းသတ်ဆေး" },
  foliar: { en: "Foliar & Growth", my: "အားတိုးဆေး" },
  organic: { en: "Organic", my: "သဘာဝမြေဩဇာ" },



  addToCart: { en: "Add to cart", my: "ခြင်းထဲထည့်" },
  emptyCart: { en: "Your cart is empty.", my: "ခြင်းတောင်းထဲ ဘာမှမရှိသေးပါ။" },
  total: { en: "Total", my: "စုစုပေါင်း" },
  checkout: { en: "Checkout", my: "ငွေချေမည်" },
  checkoutSoon: { en: "Checkout is being connected — coming soon.", my: "ငွေချေစနစ် မကြာမီ ရရှိပါမည်။" },

  crop: { en: "Crop", my: "သီးနှံ" },
  postCrop: { en: "Post Buying Request", my: "ပွဲရုံ / ဝယ်သူ ဝယ်လိုအားတင်မည်" },
  price: { en: "Buying Price (MMK)", my: "ဝယ်ယူမည့် ဈေးနှုန်း (ကျပ်)" },
  qty: { en: "Buying Quantity", my: "ဝယ်ယူမည့် ပမာဏ" },
  unit: { en: "Unit", my: "ယူနစ်" },
  location: { en: "Depot / Brokerage Location", my: "ပွဲရုံ / ကိုယ်စားလှယ် တည်နေရာ" },
  name: { en: "Depot / Broker Name", my: "ပွဲရုံ / ကိုယ်စားလှယ် အမည်" },
  search: { en: "Search location or buyer/broker", my: "တည်နေရာ သို့ ပွဲရုံ/ကိုယ်စားလှယ် ရှာရန်" },
  latest: { en: "Latest Crop Buying Requests", my: "နောက်ဆုံးတင်ထားသော ပွဲရုံဝယ်လိုအားများ" },

  phone: { en: "Phone", my: "ဖုန်း" },
  post: { en: "Post listing", my: "တင်မည်" },
  contact: { en: "Call Buyer / Broker", my: "ပွဲရုံ / ဝယ်သူကိုဖုန်းဆက်" },

  posted: { en: "Your listing is live!", my: "သင့်ကြော်ငြာ တင်ပြီးပါပြီ" },
  featured: { en: "Popular supplies", my: "လူကြိုက်များသောပစ္စည်း" },

  viewAll: { en: "View all", my: "အားလုံးကြည့်" },
  perUnit: { en: "Sold per", my: "ရောင်းချမှုယူနစ်" },
  inland: { en: "Dry-zone crops", my: "ကုန်းတွင်းပိုင်းထွက် သီးနှံစုံ" },
  variety: { en: "Variety (optional)", my: "အမျိုးအစား (ရွေးချယ်နိုင်)" },
  added: { en: "Added to cart", my: "ခြင်းထဲထည့်ပြီး" },
} satisfies Dict;

export type Key = keyof typeof dict;

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (k: Key) => string }>({
  lang: "my",
  setLang: () => {},
  t: (k) => dict[k].en,
});

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("my");
  useEffect(() => {
    const saved = localStorage.getItem("lang");
    if (saved === "my" || saved === "en") setLangState(saved);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem("lang", l);
  };
   return (
    <Ctx.Provider value={{ lang, setLang, t: (k) => dict[k]?.[lang] ?? String(k) }}>
      {children}
    </Ctx.Provider>
  );

}

export const useLang = () => useContext(Ctx);
export const tx = (lang: Lang, v: { en: string; my: string }) => v[lang];

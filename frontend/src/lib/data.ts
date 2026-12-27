export type Bi = { en: string; my: string };
export type Category = "fertilizer" | "seed" | "pesticide" | "tool" | "crop";

export type Product = {
  id: string;
  name: Bi;
  category: Category;
  price: number;
  unit: Bi;
  image: string;
};

export const products: Product[] = [
  {
    id: "p1",
    name: { en: "Urea 46% N", my: "ယူရီးယား ၄၆%" },
    category: "fertilizer",
    price: 98000,
    unit: { en: "50kg bag", my: "၅၀ ကီလို တစ်အိတ်" },
    image: "/crop_medicine/urea.jpg",
  },
  {
    id: "p2",
    name: { en: "Compound NPK 15-15-15", my: "ကွန်ပေါင်း NPK" },
    category: "fertilizer",
    price: 112000,
    unit: { en: "50kg bag", my: "၅၀ ကီလို တစ်အိတ်" },
    image: "/crop_medicine/npk.jpg",
  },
  {
    id: "p3",
    name: { en: "Organic Compost", my: "သဘာဝ မြေဩဇာ" },
    category: "fertilizer",
    price: 25000,
    unit: { en: "25kg bag", my: "၂၅ ကီလို တစ်အိတ်" },
    image: "/crop_medicine/compost-.jpg",
  },
  {
    id: "p4",
    name: { en: "Paw San Rice Seed", my: "ပေါ်ဆန်း မျိုးစပါး" },
    category: "seed",
    price: 45000,
    unit: { en: "basket", my: "တစ်တင်း" },
    image: "/crop/rice-seed.jpg",
  },
  {
    id: "p5",
    name: { en: "Hybrid Corn Seed", my: "ပြောင်းမျိုးစေ့" },
    category: "seed",
    price: 38000,
    unit: { en: "2kg pack", my: "၂ ကီလို တစ်ထုပ်" },
    image: "/crop/corn-seed.jpg",
  },
  {
    id: "p6",
    name: { en: "Black Sesame Seed", my: "နှမ်းနက်မျိုး" },
    category: "seed",
    price: 18000,
    unit: { en: "viss", my: "တစ်ပိဿာ" },
    image: "/crop/sesame-seed.jpg",
  },
  {
    id: "p7",
    name: { en: "Insecticide Spray 1L", my: "ပိုးသတ်ဆေး ၁လီတာ" },
    category: "pesticide",
    price: 22000,
    unit: { en: "bottle", my: "တစ်ပုလင်း" },
    image: "/crop_medicine/petscide.jpg",
  },
  {
    id: "p8",
    name: { en: "Fungicide Powder", my: "မှိုသတ်ဆေးမှုန့်" },
    category: "pesticide",
    price: 15000,
    unit: { en: "500g", my: "၅၀၀ ဂရမ် တစ်ထုပ်" },
    image: "/crop_medicine/petscide-powder.jpg",
  },
  {
    id: "p9",
    name: { en: "Steel Hoe", my: "ပေါက်တူး" },
    category: "tool",
    price: 14000,
    unit: { en: "piece", my: "တစ်ခု" },
    image: "/product/hoe.jpg",
  },
  {
    id: "p10",
    name: { en: "Knapsack Sprayer 16L", my: "ကျောပိုးဆေးဖျန်းစက်" },
    category: "tool",
    price: 65000,
    unit: { en: "piece", my: "တစ်လုံး" },
    image: "/product/sprayer.jpg",
  },
  {
    id: "p11",
    name: { en: "Sickle", my: "တံစဉ်" },
    category: "tool",
    price: 6000,
    unit: { en: "piece", my: "တစ်လက်" },
    image: "/product/sickle.jpg",
  },
  {
    id: "p12",
    name: { en: "Drip Irrigation Kit", my: "ရေစက်ချ စနစ်" },
    category: "tool",
    price: 120000,
    unit: { en: "set", my: "တစ်စုံ" },
    image: "/product/drip.jpg",
  },
];

export const cropTypes: { id: string; name: Bi; image: string }[] = [
  { id: "sesame", name: { en: "Sesame", my: "နှမ်း" }, image: "/crop/sesame-seed.jpg" },
  { id: "pigeonpea", name: { en: "Pigeon Pea", my: "ပဲစဉ်းငုံ" }, image: "/crop/pigeon.jpg" },
  { id: "groundnut", name: { en: "Groundnut", my: "မြေပဲ" }, image: "/crop/groundnut.jpg" },
  { id: "cotton", name: { en: "Cotton", my: "ဝါ" }, image: "/crop/cotton.jpg" },
  { id: "onion", name: { en: "Onion", my: "ကြက်သွန်နီ" }, image: "/crop/onion.jpg" },
  { id: "garlic", name: { en: "Garlic", my: "ကြက်သွန်ဖြူ" }, image: "/crop/garlic.jpg" },
  { id: "chili", name: { en: "Chili", my: "ငရုတ်" }, image: "/crop/chilie.jpg" },
  { id: "tomato", name: { en: "Tomato", my: "ခရမ်းချဉ်သီး" }, image: "/crop/Tomato.jpg" },
  { id: "beans", name: { en: "Beans & Pulses", my: "ပဲအမျိုးမျိုး" }, image: "/crop/beans.jpg" },
];

export const units: Record<string, { en: string; my: string }> = {
  viss: { en: "viss", my: "တစ်ပိဿာ" },
  basket: { en: "basket", my: "တစ်တင်း" },
  bag: { en: "bag", my: "တစ်အိတ်" },
  piece: { en: "piece", my: "တစ်လုံး" },
  crate: { en: "crate", my: "တစ်ဖာ" },
  ton: { en: "ton", my: "တစ်တန်" },
  bunch: { en: "bunch", my: "တစ်စည်း" },
};

export const ticker: { name: Bi; price: number; unit: string; change: number }[] = [
  { name: { en: "Black Sesame", my: "နှမ်းနက်" }, price: 9800, unit: "viss", change: -1.2 },
  { name: { en: "White Sesame", my: "နှမ်းဖြူ" }, price: 8900, unit: "viss", change: 0.9 },
  { name: { en: "Pigeon Pea", my: "ပဲစဉ်းငုံ" }, price: 3100, unit: "viss", change: 1.4 },
  { name: { en: "Groundnut", my: "မြေပဲ" }, price: 48000, unit: "basket", change: 2.1 },
  { name: { en: "Onion", my: "ကြက်သွန်နီ" }, price: 1500, unit: "viss", change: -2.5 },
  { name: { en: "Garlic", my: "ကြက်သွန်ဖြူ" }, price: 6500, unit: "viss", change: 0.6 },
  { name: { en: "Dried Chili", my: "ငရုတ်ခြောက်" }, price: 12000, unit: "viss", change: 3.2 },
  { name: { en: "Green Gram", my: "ပဲတီစိမ်း" }, price: 4200, unit: "viss", change: 0.4 },
  { name: { en: "Chickpea", my: "ကုလားပဲ" }, price: 3600, unit: "viss", change: -0.3 },
  { name: { en: "Cotton", my: "ဝါ" }, price: 2800, unit: "viss", change: 1.0 },
];

export type Listing = {
  id: string;
  crop: string;
  title?: Bi;
  price: number;
  qty: number;
  unit: string;
  location: Bi;
  seller: Bi;
  phone: string;
  date: string;
  image: string;
};

const L = (en: string, my: string): Bi => ({ en, my });
export const sampleListings: Listing[] = [
  {
    id: "l1",
    crop: "sesame",
    title: L("Black Sesame", "နှမ်းနက်"),
    price: 9800,
    qty: 120,
    unit: "viss",
    location: L("Magway", "မကွေး"),
    seller: L("U Kyaw Win", "ဦးကျော်ဝင်း"),
    phone: "09 421 556 781",
    date: "2026-12-12",
    image: "/crop/seasame-black.jpg",
  },
  {
    id: "l2",
    crop: "sesame",
    title: L("White Sesame", "နှမ်းဖြူ"),
    price: 8900,
    qty: 200,
    unit: "viss",
    location: L("Pakokku", "ပခုက္ကူ"),
    seller: L("Daw Hla Myint", "ဒေါ်လှမြင့်"),
    phone: "09 795 220 134",
    date: "2026-12-12",
    image: "/crop/sesame-seed.jpg",
  },
  {
    id: "l3",
    crop: "pigeonpea",
    price: 3100,
    qty: 1500,
    unit: "viss",
    location: L("Myingyan", "မြင်းခြံ"),
    seller: L("Ko Zaw Min", "ကိုဇော်မင်း"),
    phone: "09 250 118 902",
    date: "2026-12-12",
    image: "/crop/pigeon.jpg",
  },
  {
    id: "l4",
    crop: "groundnut",
    price: 48000,
    qty: 300,
    unit: "basket",
    location: L("Magway", "မကွေး"),
    seller: L("U Aung Naing", "ဦးအောင်နိုင်"),
    phone: "09 961 330 228",
    date: "2026-12-11",
    image: "/crop/groundnut.jpg",
  },
  {
    id: "l5",
    crop: "cotton",
    price: 2800,
    qty: 2500,
    unit: "viss",
    location: L("Meiktila", "မိတ္ထီလာ"),
    seller: L("U Than Htay", "ဦးသန်းဌေး"),
    phone: "09 444 812 307",
    date: "2026-12-11",
    image: "/crop/cotton.jpg",
  },
  {
    id: "l6",
    crop: "onion",
    price: 1500,
    qty: 3000,
    unit: "viss",
    location: L("Myittha", "မြစ်သား"),
    seller: L("Ma Thida", "မသီတာ"),
    phone: "09 772 019 455",
    date: "2026-12-11",
    image: "/crop/onion.jpg",
  },
  {
    id: "l7",
    crop: "garlic",
    price: 6500,
    qty: 400,
    unit: "viss",
    location: L("Aungban", "အောင်ပန်း"),
    seller: L("U Sai Leng", "ဦးစိုင်းလင်း"),
    phone: "09 251 663 019",
    date: "2026-12-10",
    image: "/crop/garlic.jpg",
  },
  {
    id: "l8",
    crop: "chili",
    title: L("Dried Chili", "ငရုတ်ခြောက်"),
    price: 12000,
    qty: 250,
    unit: "viss",
    location: L("Monywa", "မုံရွာ"),
    seller: L("Daw Khin Aye", "ဒေါ်ခင်အေး"),
    phone: "09 420 118 776",
    date: "2026-12-10",
    image: "/crop/chilie.jpg",
  },
  {
    id: "l9",
    crop: "tomato",
    price: 1200,
    qty: 1800,
    unit: "viss",
    location: L("Kyaukpadaung", "ကျောက်ပန်းတောင်း"),
    seller: L("Ko Min Thu", "ကိုမင်းသူ"),
    phone: "09 788 340 912",
    date: "2026-12-10",
    image: "/crop/Tomato.jpg",
  },
  {
    id: "l10",
    crop: "beans",
    title: L("Green Gram", "ပဲတီစိမ်း"),
    price: 4200,
    qty: 900,
    unit: "viss",
    location: L("Sagaing", "စစ်ကိုင်း"),
    seller: L("U Win Naing", "ဦးဝင်းနိုင်"),
    phone: "09 973 221 450",
    date: "2026-12-09",
    image: "/crop/Green-beans.jpg",
  },
  {
    id: "l11",
    crop: "beans",
    title: L("Chickpea", "ကုလားပဲ"),
    price: 3600,
    qty: 1200,
    unit: "viss",
    location: L("Shwebo", "ရွှေဘို"),
    seller: L("Daw Mya Mya", "ဒေါ်မြမြ"),
    phone: "09 401 552 873",
    date: "2026-12-09",
    image: "/crop/chickpea.jpg",
  },
  {
    id: "l12",
    crop: "beans",
    title: L("Butter Bean", "ထောပတ်ပဲ"),
    price: 25000,
    qty: 150,
    unit: "basket",
    location: L("Yamethin", "ရမည်းသင်း"),
    seller: L("U Hla Tun", "ဦးလှထွန်း"),
    phone: "09 254 007 661",
    date: "2026-12-09",
    image: "/crop/butter-bean.jpg",
  },
];

const myDigits = "၀၁၂၃၄၅၆၇၈၉";
export const num = (n: number, lang: "en" | "my") => {
  const s = n.toLocaleString("en-US");
  return lang === "my" ? s.replace(/\d/g, (d) => myDigits[Number(d)] ?? d) : s;
};
export const money = (n: number, lang: "en" | "my") =>
  lang === "my" ? `${num(n, lang)} ကျပ်` : `${num(n, lang)} Ks`;
export const unitLabel = (u: string, lang: "en" | "my") => units[u]?.[lang] ?? u;
export const priceLine = (n: number, u: string, lang: "en" | "my") =>
  `${money(n, lang)} / ${unitLabel(u, lang)}`;

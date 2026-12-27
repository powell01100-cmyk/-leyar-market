import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ShoppingBag,
  Sprout,
  TrendingUp,
  PhoneCall,
  MapPin,
  Clock,
  HelpCircle,
  ArrowRight,
  Store,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useLang } from "@/lib/i18n";

export const Route = createFileRoute("/guide")({
  component: UserGuide,
});

type ShopBranch = {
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

function UserGuide() {
  const { lang } = useLang();

  const [branches, setBranches] = useState<ShopBranch[]>([
    {
      id: "meiktila",
      cityMy: "မိတ္ထီလာ (ပင်မဆိုင်)",
      cityEn: "Meiktila (Main)",
      addressMy: "ဈေးကြီးအနီး၊ ပြည်ထောင်စုလမ်းမကြီး၊ မိတ္ထီလာမြို့။",
      addressEn: "Near Main Market, Union Highway, Meiktila.",
      phone: "09 444 812 307",
      hoursMy: "နေ့စဉ် နံနက် ၇:၀၀ မှ ညနေ ၆:၀၀ ထိ",
      hoursEn: "Daily 7:00 AM – 6:00 PM",
      mapQuery: "Meiktila Main Market, Myanmar",
    },
  ]);
  const [selectedId, setSelectedId] = useState<string>("meiktila");

  useEffect(() => {
    fetch("https://https://leyar-market-apiabout:sanitizedshop-info")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data?.branches) && data.branches.length > 0) {
          setBranches(data.branches);
          setSelectedId(data.branches[0].id);
        }
      })
      .catch(() => {});
  }, []);

  const activeBranch = branches.find((b) => b.id === selectedId) ??
    branches[0] ?? {
      id: "meiktila",
      cityMy: "မိတ္ထီလာ (ပင်မဆိုင်)",
      cityEn: "Meiktila (Main)",
      addressMy: "ဈေးကြီးအနီး၊ ပြည်ထောင်စုလမ်းမကြီး၊ မိတ္ထီလာမြို့။",
      addressEn: "Near Main Market, Union Highway, Meiktila.",
      phone: "09 444 812 307",
      hoursMy: "နေ့စဉ် နံနက် ၇:၀၀ မှ ညနေ ၆:၀၀ ထိ",
      hoursEn: "Daily 7:00 AM – 6:00 PM",
      mapQuery: "Meiktila Main Market, Myanmar",
    };
  const mapQuery =
    activeBranch.mapQuery?.trim() ||
    activeBranch.addressEn?.trim() ||
    activeBranch.addressMy?.trim() ||
    "Myanmar";
  const mapEmbedUrl =
    "https://www.google.com/maps?q=" +
    encodeURIComponent(mapQuery) +
    "&z=15&output=embed";
  const mapAppUrl =
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(mapQuery);

  const sections = [
    {
      icon: TrendingUp,
      badge: { my: "ကဏ္ဍ (၁)", en: "PART 1" },
      title: {
        my: "နေ့စဉ် သီးနှံပေါက်ဈေး ကြည့်ရှုစစ်ဆေးခြင်း",
        en: "Checking Daily Crop Market Prices",
      },
      intro: {
        my: "တောင်သူများနှင့် ပွဲရုံများအနေဖြင့် နေ့စဉ် အပြောင်းအလဲရှိသော သီးနှံပေါက်ဈေးများကို အချိန်နှင့်တစ်ပြေးညီ သိရှိနိုင်ပါသည်။",
        en: "Farmers and brokers can monitor real-time daily crop buying and selling rates.",
      },
      subSteps: [
        {
          my: "အဆင့် (၁) — စာမျက်နှာထိပ်ဆုံးရှိ ဈေးနှုန်းဘားတန်း (Ticker Bar) တွင် နှမ်းနက်၊ နှမ်းဖြူ၊ ပဲစဉ်းငုံ၊ မြေပဲ၊ ကြက်သွန် စသည့် သီးနှံများ၏ ယနေ့ ဝယ်ဈေးနှင့် ရောင်းဈေးကို ကြည့်ရှုပါ။",
          en: "Step 1 — Check the top price ticker bar for live buy/sell rates of sesame, beans, groundnut, and onions.",
        },
        {
          my: "အဆင့် (၂) — ဈေးနှုန်းဘေးရှိ အစိမ်းရောင် (+) သို့မဟုတ် အနီရောင် (-) ရာခိုင်နှုန်းကို ကြည့်ရှုပြီး ယမန်နေ့ထက် ဈေးတက်/ဈေးကျ အခြေအနေကို နှိုင်းယှဉ်သုံးသပ်နိုင်ပါသည်။",
          en: "Step 2 — Review the green (+) or red (-) percentage indicators to compare daily price movements.",
        },
      ],
    },
    {
      icon: Sprout,
      badge: { my: "ကဏ္ဍ (၂)", en: "PART 2" },
      title: {
        my: "တောင်သူများ မိမိသီးနှံကို တိုက်ရိုက်ရောင်းချခြင်း",
        en: "Selling Your Harvest Directly (For Farmers)",
      },
      intro: {
        my: "ပွဲစားအဆင့်ဆင့် မလိုဘဲ မိမိထွက်ရှိသော သီးနှံများကို ပွဲရုံနှင့် ဝယ်လက်များထံ တိုက်ရိုက် ဈေးညှိရောင်းချနိုင်ပါသည်။",
        en: "Connect directly with brokers and buyers without extra middlemen.",
      },
      subSteps: [
        {
          my: "အဆင့် (၁) — အပေါ်ဆုံး Menu ရှိ ‘အကောင့်’ သို့ဝင်ပြီး ‘တောင်သူ (Farmer)’ အဖြစ် အမည်၊ ဖုန်းနံပါတ်၊ လိပ်စာ ဖြည့်၍ အကောင့်အသစ် ဖွင့်ပါ။",
          en: "Step 1 — Open 'Account' from the top menu and register as a 'Farmer' with your name, phone, and address.",
        },
        {
          my: "အဆင့် (၂) — ‘သီးနှံဈေးကွက်’ စာမျက်နှာသို့ သွားပြီး ညာဘက်အပေါ်ထောင့်ရှိ ‘+ သီးနှံတင်မည်’ ခလုတ်ကို နှိပ်ပါ။",
          en: "Step 2 — Navigate to 'Crop Market' and click the '+ Post a crop' button.",
        },
        {
          my: "အဆင့် (၃) — သီးနှံအမျိုးအစား၊ မျိုးကွဲအမည်၊ ရောင်းလိုသော ဈေးနှုန်း၊ ပမာဏ (တင်း/ပိဿာ) နှင့် ဆက်သွယ်ရန် ဖုန်းနံပါတ်တို့ကို တိကျစွာ ဖြည့်သွင်းပြီး တင်လိုက်ပါ။",
          en: "Step 3 — Fill in the crop type, variety, asking price, quantity, and contact phone number, then submit.",
        },
        {
          my: "အဆင့် (၄) — ဝယ်ယူလိုသော ပွဲရုံများက သင့်ကြော်ငြာအောက်ရှိ ‘ဖုန်းဆက်ရန်’ ခလုတ်မှတစ်ဆင့် သင့်ထံ တိုက်ရိုက် ဖုန်းဆက်ညှိနှိုင်း ဝယ်ယူပါလိမ့်မည်။",
          en: "Step 4 — Interested buyers will call you directly using the 'Contact' button on your listing card.",
        },
      ],
    },
    {
      icon: Store,
      badge: { my: "ကဏ္ဍ (၃)", en: "PART 3" },
      title: {
        my: "ပွဲရုံနှင့် ကိုယ်စားလှယ်များ သီးနှံဝယ်လိုအား တင်ခြင်း",
        en: "Posting Buying Demand (For Brokers & Warehouses)",
      },
      intro: {
        my: "ပွဲရုံများအနေဖြင့် မိမိတို့ ဝယ်ယူလိုသော သီးနှံအမျိုးအစားနှင့် ဈေးနှုန်းကို တောင်သူများထံ တိုက်ရိုက် အသိပေးနိုင်ပါသည်။",
        en: "Warehouses and crop brokers can broadcast their buying prices directly to farmers.",
      },
      subSteps: [
        {
          my: "အဆင့် (၁) — ‘အကောင့်’ စာမျက်နှာတွင် ‘ပွဲရုံ / ဝယ်လက် (Buyer)’ အဖြစ် အကောင့်ဖွင့်၍ ဝင်ရောက်ပါ။",
          en: "Step 1 — Register and sign in as a 'Buyer / Broker' on the Account page.",
        },
        {
          my: "အဆင့် (၂) — ‘သီးနှံဈေးကွက်’ တွင် မိမိပွဲရုံနာမည်၊ ဝယ်ယူမည့် ဈေးနှုန်း၊ လိုအပ်သည့် ပမာဏနှင့် ပွဲရုံတည်နေရာတို့ကို ဖြည့်သွင်းတင်ထားနိုင်ပါသည်။",
          en: "Step 2 — Post your warehouse name, buying rate, needed quantity, and location on the Crop Market.",
        },
      ],
    },
    {
      icon: ShoppingBag,
      badge: { my: "ကဏ္ဍ (၄)", en: "PART 4" },
      title: {
        my: "စိုက်ပျိုးရေးဆေး၊ မြေဩဇာနှင့် ကိရိယာများ မှာယူခြင်း",
        en: "Ordering Fertilizers, Seeds & Farm Tools",
      },
      intro: {
        my: "အရည်အသွေးစစ်မှန်သော မြေဩဇာ၊ မျိုးစေ့၊ ပိုးသတ်ဆေးနှင့် လယ်ယာသုံးကိရိယာများကို အိမ်တိုင်ရာရောက် မှာယူနိုင်ပါသည်။",
        en: "Order authentic agricultural supplies and tools with convenient delivery.",
      },
      subSteps: [
        {
          my: "အဆင့် (၁) — ‘စိုက်ပျိုးရေးပစ္စည်း’ စာမျက်နှာတွင် လိုအပ်သော ပစ္စည်းအမျိုးအစား (မြေဩဇာ၊ မျိုးစေ့၊ ပိုးသတ်ဆေး၊ ကိရိယာ) အလိုက် ရွေးချယ်ပြီး ‘ခြင်းထဲထည့်’ ခလုတ်ကို နှိပ်ပါ။",
          en: "Step 1 — Browse by category in 'Agri-Supplies' and click 'Add to cart' on the items you need.",
        },
        {
          my: "အဆင့် (၂) — ညာဘက်အပေါ်ထောင့်ရှိ ‘ခြင်းတောင်း’ ကို နှိပ်ဖွင့်ပြီး မှာယူမည့် အရေအတွက် (အိတ်/ပုလင်း/ခု) ကို စိတ်ကြိုက် အတိုးအလျှော့ ပြုလုပ်ပါ။",
          en: "Step 2 — Open the 'Cart' at the top right and adjust item quantities as needed.",
        },
        {
          my: "အဆင့် (၃) — လက်ခံမည့်သူ အမည်၊ ဖုန်းနံပါတ်နှင့် ပို့ဆောင်ရမည့် ကျေးရွာ/မြို့ လိပ်စာ အပြည့်အစုံ ဖြည့်သွင်းပြီး ‘အော်ဒါတင်မည်’ ကို နှိပ်ပါ။",
          en: "Step 3 — Enter recipient name, phone number, and delivery address, then click 'Place Order'.",
        },
        {
          my: "အဆင့် (၄) — အော်ဒါတင်ပြီးပါက ဆိုင်မှ ဖုန်းဆက်အတည်ပြုပေးမည်ဖြစ်ပြီး ‘အကောင့်’ စာမျက်နှာထဲတွင်လည်း မိမိအော်ဒါ အခြေအနေ (စောင့်ဆိုင်းဆဲ / ပို့ပြီး) ကို အချိန်မရွေး ပြန်စစ်နိုင်ပါသည်။",
          en: "Step 4 — Our shop will call to confirm, and you can track your order status anytime in your Account.",
        },
      ],
    },
  ];
  const faqs = [
    {
      q: {
        my: "သီးနှံရောင်းရန် ကြော်ငြာတင်ခ ပေးရပါသလား?",
        en: "Is there a fee to post a crop listing?",
      },
      a: {
        my: "လုံးဝ အခမဲ့ ဖြစ်ပါသည်။ တောင်သူဦးကြီးများ မိမိသီးနှံကို ဝယ်သူများထံ တိုက်ရိုက်ရောင်းချနိုင်ရန် အခမဲ့ တင်ပေးနိုင်ပါသည်။",
        en: "It is completely free. Farmers can list their harvest at no cost to connect directly with buyers.",
      },
    },
    {
      q: {
        my: "မှာယူထားသော မြေဩဇာနှင့် ဆေးပစ္စည်းများကို ဘယ်လိုပို့ဆောင်ပေးပါသလဲ?",
        en: "How are ordered fertilizers and supplies delivered?",
      },
      a: {
        my: "အော်ဒါတင်ပြီးပါက မိတ္ထီလာမြို့နယ်နှင့် အနီးတစ်ဝိုက် ကျေးရွာများသို့ ဆိုင်မှ ဖုန်းဆက်အတည်ပြုပြီး ကားဂိတ် (သို့) အိမ်အရောက် ပို့ဆောင်ပေးပါသည်။",
        en: "Once you place an order, our shop will call to confirm and arrange delivery to your village or nearest highway gate.",
      },
    },
    {
      q: {
        my: "ငွေပေးချေမှုကို ဘယ်လိုလုပ်ဆောင်ရပါသလဲ?",
        en: "How do I pay for my order?",
      },
      a: {
        my: "ပစ္စည်းရောက်မှ ငွေချေစနစ် (Cash on Delivery) သို့မဟုတ် KBZPay / WavePay တို့ဖြင့် ပေးချေနိုင်ပါသည်။",
        en: "You can pay via Cash on Delivery (COD) upon receiving your items, or transfer via KBZPay / WavePay.",
      },
    },
    {
      q: {
        my: "တင်ထားတဲ့ သီးနှံ ရောင်းထွက်သွားရင် ဘယ်လိုလုပ်ရမလဲ?",
        en: "What should I do after my listed crop is sold?",
      },
      a: {
        my: "သီးနှံရောင်းထွက်သွားပါက အောက်ပါ ဆိုင်ဖုန်းနံပါတ်သို့ ဆက်သွယ်အကြောင်းကြားပေးပါက ဈေးကွက်စာရင်းမှ ဖယ်ရှားပေးပါမည်။",
        en: "Please call our shop phone number below so we can mark your listing as sold and remove it from the active market.",
      },
    },
  ];

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      {/* ခေါင်းစဉ် */}
      <div className="text-center">
        <span className="inline-block rounded-full bg-primary/15 px-3.5 py-1 text-xs font-semibold text-primary">
          USER GUIDE & HELP CENTER
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-foreground md:text-4xl">
          {lang === "my" ? "လယ်ယာ ဈေး အသုံးပြုနည်း လမ်းညွှန်" : "How to Use Lèyar Market"}
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-muted-foreground">
          {lang === "my"
            ? "တောင်သူဦးကြီးများ၊ ပွဲရုံများနှင့် ဝယ်ယူသူများအတွက် လုပ်ဆောင်ချက် တစ်ခုချင်းစီအလိုက် အသေးစိတ် လမ်းညွှန်ချက်များ"
            : "Detailed step-by-step instructions for farmers, brokers, and buyers"}
        </p>
      </div>

      {/* အသုံးပြုပုံ အဆင့်ဆင့် */}
      <div className="mt-8 space-y-5">
        {sections.map((s, idx) => {
          const Icon = s.icon;
          return (
            <section key={idx} className="rounded-2xl border bg-card p-5 shadow-soft sm:p-6">
              <div className="flex flex-wrap items-start gap-4">
                <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary/15 text-primary">
                  <Icon className="size-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="inline-block rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-primary">
                    {s.badge[lang]}
                  </span>
                  <h2 className="mt-1.5 text-lg font-bold text-foreground">{s.title[lang]}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {s.intro[lang]}
                  </p>

                  <div className="mt-4 space-y-2.5 border-t pt-4">
                    {s.subSteps.map((step, sIdx) => (
                      <div
                        key={sIdx}
                        className="flex items-start gap-2.5 rounded-xl bg-muted/40 p-3 text-sm leading-relaxed"
                      >
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                        <span>{step[lang]}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* အမေးများသောမေးခွန်းများ (FAQ) */}
      <section className="mt-12">
        <div className="mb-4 flex items-center gap-2">
          <HelpCircle className="size-6 text-primary" />
          <h2 className="font-display text-2xl font-bold">
            {lang === "my" ? "အမေးများသော မေးခွန်းများ (FAQ)" : "Frequently Asked Questions"}
          </h2>
        </div>
        <Accordion
          type="single"
          collapsible
          className="rounded-2xl border bg-card px-5 shadow-soft"
        >
          {faqs.map((item, idx) => (
            <AccordionItem
              key={idx}
              value={`faq-${idx}`}
              className={idx === faqs.length - 1 ? "border-b-0" : ""}
            >
              <AccordionTrigger className="text-left text-base font-semibold">
                {item.q[lang]}
              </AccordionTrigger>
              <AccordionContent className="leading-relaxed text-muted-foreground">
                {item.a[lang]}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* ဆိုင်လိပ်စာ၊ တခြားမြို့ဆိုင်ခွဲများနှင့် Google Map */}
      <section className="mt-10 overflow-hidden rounded-3xl border bg-card shadow-soft">
        <div className="border-b bg-secondary/40 p-6">
          <h2 className="text-xl font-bold">
            {lang === "my" ? "ဆက်သွယ်မေးမြန်းရန်နှင့် ဆိုင်တည်နေရာများ" : "Contact & Store Locations"}
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {lang === "my"
              ? "မိမိနှင့် နီးစပ်ရာ မြို့နယ်ဆိုင်ခွဲကို ရွေးချယ်၍ လိပ်စာနှင့် Google Map တွင် ကြည့်ရှုနိုင်ပါသည်"
              : "Select a city branch below to view address details and Google Map location"}
          </p>

          {/* မြို့နယ် ဆိုင်ခွဲ ရွေးချယ်ရန် ခလုတ်များ */}
          <div className="mt-4 flex flex-wrap gap-2">
            {branches.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setSelectedId(b.id)}
                className={
                  "rounded-full border px-4 py-1.5 text-xs font-bold transition " +
                  (activeBranch.id === b.id
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "bg-background text-foreground hover:bg-secondary")
                }
              >
                📍 {lang === "my" ? b.cityMy : b.cityEn}
              </button>
            ))}
          </div>
        </div>

        {/* ရွေးချယ်ထားသော ဆိုင်ခွဲ အချက်အလက်များ */}
        <div className="p-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="flex items-start gap-3 rounded-2xl border bg-background/60 p-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <MapPin className="size-5" />
              </div>
              <div className="text-sm">
                <p className="font-semibold">{lang === "my" ? "ဆိုင်လိပ်စာ" : "Address"}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {lang === "my" ? activeBranch.addressMy : activeBranch.addressEn}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border bg-background/60 p-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <PhoneCall className="size-5" />
              </div>
              <div className="text-sm">
                <p className="font-semibold">{lang === "my" ? "ဆိုင်ဖုန်းနံပါတ်" : "Phone"}</p>
                <a
                  href={"tel:" + activeBranch.phone.replace(/\s+/g, "")}
                  className="mt-1 inline-block text-xs font-bold text-primary hover:underline"
                >
                  {activeBranch.phone}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border bg-background/60 p-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <Clock className="size-5" />
              </div>
              <div className="text-sm">
                <p className="font-semibold">{lang === "my" ? "ဆိုင်ဖွင့်ချိန်" : "Opening Hours"}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {lang === "my" ? activeBranch.hoursMy : activeBranch.hoursEn}
                </p>
              </div>
            </div>
          </div>

          {/* Google Map Frame */}
          <div className="mt-5 overflow-hidden rounded-2xl border bg-muted shadow-inner">
            <iframe
              key={activeBranch.id}
              title={activeBranch.cityEn}
              src={mapEmbedUrl}
              className="h-[320px] w-full border-0"
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
            <a
              href={mapAppUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
            >
              🗺️ {lang === "my" ? "Google Maps App ဖြင့် လမ်းညွှန်ကြည့်ရန် ↗" : "Open in Google Maps App ↗"}
            </a>


            <div className="flex gap-2">
              <Button asChild variant="outline" size="sm">
                <Link to="/market">{lang === "my" ? "သီးနှံဈေးကွက်သို့" : "Crop Market"}</Link>
              </Button>
              <Button asChild size="sm">
                <Link to="/store">
                  {lang === "my" ? "ပစ္စည်းဝယ်မည်" : "Shop Now"} <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

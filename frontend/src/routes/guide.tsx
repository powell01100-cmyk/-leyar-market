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
  ShieldCheck,
  CreditCard,
  Star,
  FileText,
  UserCheck,
  Sparkles,
  ExternalLink,
} from "lucide-react";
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

type GuideTab = "customer" | "tips" | "farmer" | "broker";

function UserGuide() {
  const { lang } = useLang();
  const [activeTab, setActiveTab] = useState<GuideTab>("customer");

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
    const apiBase =
      window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
        ? "http://localhost:5000"
        : "https://leyar-market-api.onrender.com";

    fetch(`${apiBase}/api/shop-info`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data?.branches) && data.branches.length > 0) {
          setBranches(data.branches);
          setSelectedId(data.branches[0].id);
        }
      })
      .catch(() => {});
  }, []);

  const activeBranch = branches.find((b) => b.id === selectedId) ?? branches[0];
  const mapQuery =
    activeBranch?.mapQuery?.trim() ||
    activeBranch?.addressEn?.trim() ||
    activeBranch?.addressMy?.trim() ||
    "Meiktila, Myanmar";
  const mapEmbedUrl =
    "https://www.google.com/maps?q=" + encodeURIComponent(mapQuery) + "&z=15&output=embed";
  const mapAppUrl =
    "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(mapQuery);

  // Tab 1: Customer ပစ္စည်းဝယ်ယူနည်း
  const customerSteps = [
    {
      num: "01",
      icon: FileText,
      title: {
        my: "ပစ္စည်းရှာဖွေခြင်းနှင့် ဆေးအညွှန်း ဖတ်ရှုခြင်း",
        en: "Browse & Read Usage Guides",
      },
      desc: {
        my: "‘စိုက်ပျိုးရေးပစ္စည်း’ စာမျက်နှာတွင် ပိုးသတ်ဆေး၊ မှိုသတ်ဆေး၊ ပေါင်းသတ်ဆေး၊ မြေဩဇာ စသဖြင့် အုပ်စုအလိုက် ရွေးချယ်ပါ။ ပစ္စည်းတစ်ခုချင်းစီ၏ ‘အသေးစိတ်’ ခလုတ်ကို နှိပ်၍ ပါဝင်ပစ္စည်း၊ ဆေးဖျန်းနှုန်း (Usage Guide) နှင့် လက်ကျန် (Stock) တို့ကို သေချာဖတ်ရှုနိုင်ပါသည်။",
        en: "Filter supplies by group (Insecticide, Fungicide, Fertilizer, Seeds). Tap 'Details' on any product to inspect active ingredients, dosage guides, barcode, and live stock.",
      },
    },
    {
      num: "02",
      icon: ShoppingBag,
      title: {
        my: "ခြင်းတောင်းထဲ ထည့်၍ အရေအတွက် ညှိခြင်း",
        en: "Add to Cart & Adjust Quantities",
      },
      desc: {
        my: "ဝယ်ယူလိုသော ပစ္စည်းများကို ‘ခြင်းထဲထည့်’ နှိပ်ပါ။ ထို့နောက် အပေါ်ညာဘက်ထောင့်ရှိ ‘ခြင်းတောင်း’ ကို ဖွင့်ပြီး မှာယူမည့် အရေအတွက် (အိတ်/ဘူး/ထုပ်) ကို စိတ်ကြိုက် အတိုးအလျှော့ ပြုလုပ်ပါ။",
        en: "Click 'Add to cart' on desired items, then open the top-right Cart drawer to adjust quantities before checkout.",
      },
    },
    {
      num: "03",
      icon: CreditCard,
      title: {
        my: "လိပ်စာဖြည့်ခြင်းနှင့် ငွေပေးချေမှု ရွေးချယ်ခြင်း",
        en: "Delivery Details & Payment Method",
      },
      desc: {
        my: "Customer အကောင့် ဝင်ထားပါက အမည်၊ ဖုန်းနှင့် လိပ်စာ အလိုအလျောက် ဖြည့်ပေးပါမည်။ ငွေပေးချေရာတွင် ‘ပစ္စည်းရောက်မှ ငွေချေ (COD)’ သို့မဟုတ် KBZPay / WavePay တို့ဖြင့် ငွေလွှဲပြီး Transaction ID ဂဏန်း ၆ လုံးကို တိကျစွာ ထည့်သွင်းပါ။",
        en: "Logged-in customers get auto-filled contact details. Choose Cash on Delivery (COD) or pay via KBZPay/WavePay by entering the exact 6-digit Transaction ID.",
      },
    },
    {
      num: "04",
      icon: Star,
      title: {
        my: "အော်ဒါအခြေအနေ စစ်ဆေးခြင်းနှင့် ကြယ်ပွင့်ပေးခြင်း",
        en: "Track Orders & Rate Experience",
      },
      desc: {
        my: "‘အကောင့်’ စာမျက်နှာထဲတွင် မိမိမှာယူထားသော အော်ဒါမှတ်တမ်းအားလုံးနှင့် ငွေရှင်းအတည်ပြုပြီး/မပြီး အခြေအနေကို အချိန်မရွေး ပြန်ကြည့်နိုင်ပြီး ပစ္စည်းလက်ခံရရှိပါက ကြယ် (၁-၅) ပွင့် မှတ်ချက်ပေးနိုင်ပါသည်။",
        en: "Check order history and payment verification status anytime in your Account profile, and leave a 1–5 star review once delivered.",
      },
    },
  ];

  // Tab 2: Customer သိထားသင့်သည့် အရေးကြီးအချက်များ
  const customerMustKnows = [
    {
      icon: CreditCard,
      color: "text-sky-400 bg-sky-500/15 border-sky-500/30",
      title: {
        my: "၁။ KBZPay / WavePay ငွေလွှဲပါက ဂဏန်း ၆ လုံး ID မဖြစ်မနေ လိုအပ်ပါသည်",
        en: "1. Exact 6-Digit Transaction ID Required for Digital Pay",
      },
      body: {
        my: "မိုဘိုင်းငွေပေးချေမှု (Digital Payment) ဖြင့် ငွေလွှဲပြီးပါက ပြေစာ (Receipt) ပေါ်ရှိ နောက်ဆုံး Transaction ID ဂဏန်း ၆ လုံးကို အတိအကျ ရိုက်ထည့်ပေးရပါမည်။ စာရင်းကိုင် (Accountant) မှ ငွေဝင်ကြောင်း တိုက်ဆိုင်စစ်ဆေးပြီးသည်နှင့် အော်ဒါကို အမြန်ဆုံး ပို့ဆောင်ပေးပါမည်။",
        en: "When paying via KBZPay or WavePay, enter the exact 6-digit Transaction ID from your receipt so our Accountant team can verify and dispatch your order quickly.",
      },
    },
    {
      icon: ShieldCheck,
      color: "text-emerald-400 bg-emerald-500/15 border-emerald-500/30",
      title: {
        my: "၂။ ပစ္စည်းမှန် / ဈေးနှုန်းမှန် နှင့် Barcode စစ်ဆေးမှု အာမခံ",
        en: "2. 100% Authentic Supplies & Barcode Verification",
      },
      body: {
        my: "လယ်ယာဈေးမှ ရောင်းချသော ဆေးဝါးနှင့် မြေဩဇာတိုင်းတွင် သီးသန့် Barcode နံပါတ်နှင့် အသုံးပြုပုံ အညွှန်းများ ပါရှိပါသည်။ ပစ္စည်းလက်ခံရရှိချိန်တွင် မိမိမှာယူထားသော အမျိုးအစား၊ အရေအတွက်နှင့် ဘူးခွံလုံခြုံမှုကို သေချာစစ်ဆေးပြီးမှ လက်ခံနိုင်ပါသည်။",
        en: "Every supply item carries a unique Barcode and usage guide. Please inspect item types, quantities, and packaging seals upon delivery.",
      },
    },
    {
      icon: FileText,
      color: "text-amber-400 bg-amber-500/15 border-amber-500/30",
      title: {
        my: "၃။ ဆေးဖျန်းနှုန်းနှင့် အသုံးပြုပုံ အညွှန်းကို ဦးစွာ ဖတ်ရှုပါ",
        en: "3. Always Read Dosage & Usage Guides Before Applying",
      },
      body: {
        my: "ပိုးသတ်ဆေး၊ မှိုသတ်ဆေးနှင့် ပေါင်းသတ်ဆေးများ အသုံးမပြုမီ ပစ္စည်းတစ်ခုချင်းစီ၏ ‘အသေးစိတ်’ ထဲတွင် ဖော်ပြထားသော ရေ ၂၀ လီတာပုံး တစ်ပုံးလျှင် ထည့်သွင်းရမည့် ဆေးပမာဏနှင့် သီးနှံအမျိုးအစား ကိုက်ညီမှုကို သေချာဖတ်ရှုပါ။",
        en: "Before spraying pesticides or herbicides, check the recommended dosage per 20L tank and crop compatibility inside the product's 'Details' modal.",
      },
    },
    {
      icon: UserCheck,
      color: "text-purple-400 bg-purple-500/15 border-purple-500/30",
      title: {
        my: "၄။ Customer အကောင့် ဖွင့်ထားခြင်း၏ အကျိုးကျေးဇူးများ",
        en: "4. Benefits of Registering a Customer Account",
      },
      body: {
        my: "အကောင့်ဖွင့်ပြီး ဝင်ရောက်ထားပါက နောက်တစ်ကြိမ် မှာယူတိုင်း အမည်၊ ဖုန်းနှင့် လိပ်စာ ပြန်ရိုက်စရာ မလိုဘဲ အလိုအလျောက် ဖြည့်ပေးခြင်း၊ အော်ဒါဟောင်းများ ပြန်ကြည့်နိုင်ခြင်းနှင့် အထူးလျှော့ဈေး ပရိုမိုးရှင်းများ ခံစားခွင့် ရရှိပါမည်။",
        en: "Logged-in customers enjoy auto-filled checkout forms, full order history tracking, and eligibility for bulk order discounts.",
      },
    },
    {
      icon: PhoneCall,
      color: "text-rose-400 bg-rose-500/15 border-rose-500/30",
      title: {
        my: "၅။ ဖုန်းနံပါတ် မှန်ကန်စွာ ဖြည့်သွင်းရန် အရေးကြီးပါသည်",
        en: "5. Provide an Active Phone Number for Delivery",
      },
      body: {
        my: "အော်ဒါတင်ပြီးပါက ဆိုင်ဝန်ထမ်းမှ ဖုန်းဆက်အတည်ပြုပြီးမှ ကားဂိတ် (သို့) အိမ်အရောက် ပို့ဆောင်ပေးမည် ဖြစ်သောကြောင့် ဆက်သွယ်၍ရမည့် ဖုန်းနံပါတ် အမှန်ကို ဖြည့်သွင်းပေးပါရန် မေတ္တာရပ်ခံပါသည်။",
        en: "Our team calls to confirm every order before shipping via highway gate or doorstep delivery, so please ensure your phone number is reachable.",
      },
    },
    {
      icon: Star,
      color: "text-teal-400 bg-teal-500/15 border-teal-500/30",
      title: {
        my: "၆။ ပွဲရုံကိုယ်စားလှယ်နှင့် ဝန်ဆောင်မှုအပေါ် သုံးသပ်ချက် ပေးနိုင်ခြင်း",
        en: "6. Rate Brokers & Share Your Feedback",
      },
      body: {
        my: "သီးနှံဈေးကွက်တွင် ပွဲရုံကိုယ်စားလှယ်များနှင့် ဆက်သွယ်ရာ၌ အဆင်ပြေမှု/မပြေမှုများကို ကြယ်ပွင့် (၁-၅) နှင့် မှတ်ချက်ပေးပို့နိုင်ပြီး Admin အဖွဲ့မှ အမြဲစောင့်ကြည့် စစ်ဆေးပေးနေပါသည်။",
        en: "You can rate brokers (1–5 stars) and send feedback directly to our Admin team to keep the marketplace safe and trustworthy.",
      },
    },
  ];

  // Tab 3: Farmer လမ်းညွှန်
  const farmerSteps = [
    {
      num: "01",
      icon: TrendingUp,
      title: {
        my: "ယနေ့ သီးနှံပေါက်ဈေး ဘားတန်းကို စစ်ဆေးပါ",
        en: "Check Live Daily Crop Ticker Prices",
      },
      desc: {
        my: "စာမျက်နှာထိပ်ဆုံးရှိ Ticker Bar တွင် နှမ်းနက်၊ နှမ်းဖြူ၊ ပဲစဉ်းငုံ၊ မြေပဲ၊ ကြက်သွန် တို့၏ ယနေ့ ဝယ်ဈေး/ရောင်းဈေးနှင့် အတက်အကျ ရာခိုင်နှုန်း (+/-) ကို ဦးစွာ နှိုင်းယှဉ်ကြည့်ရှုပါ။",
        en: "Review live buy/sell prices and daily percentage trends (+/-) for sesame, pulses, groundnut, and onions on the top ticker bar.",
      },
    },
    {
      num: "02",
      icon: Sprout,
      title: {
        my: "တောင်သူအကောင့် ဖွင့်ပြီး သီးနှံကြော်ငြာ တင်ပါ",
        en: "Post Your Harvest Directly (Free)",
      },
      desc: {
        my: "‘သီးနှံဈေးကွက်’ စာမျက်နှာရှိ ‘+ သီးနှံတင်မည်’ ခလုတ်ကို နှိပ်ပြီး သီးနှံအမည်၊ ပမာဏ (တင်း/ပိဿာ)၊ ရောင်းလိုဈေးနှင့် ဖုန်းနံပါတ် ဖြည့်သွင်း၍ အခမဲ့ တင်ရောင်းနိုင်ပါသည်။",
        en: "Click '+ Post a crop' on the Crop Market page, fill in your crop type, quantity, asking price, and phone number—completely free.",
      },
    },
    {
      num: "03",
      icon: PhoneCall,
      title: {
        my: "ပွဲရုံနှင့် ဝယ်လက်များထံ တိုက်ရိုက် ဖုန်းဆက်ညှိနှိုင်းပါ",
        en: "Call Verified Buyers & Brokers Directly",
      },
      desc: {
        my: "မိမိသီးနှံကို ဝယ်ယူလိုသော ပွဲရုံများက တိုက်ရိုက် ဖုန်းဆက်လာမည် ဖြစ်သလို မိမိကိုယ်တိုင်လည်း ပွဲရုံဝယ်လိုအား ကြော်ငြာများမှတစ်ဆင့် ဖုန်းဆက်ရောင်းချနိုင်ပါသည်။",
        en: "Buyers can call you directly from your listing, or you can contact warehouses posting active buying requests.",
      },
    },
  ];

  // Tab 4: Broker လမ်းညွှန်
  const brokerSteps = [
    {
      num: "01",
      icon: Store,
      title: {
        my: "ပွဲရုံ / ကိုယ်စားလှယ် အကောင့်ဖြင့် ဝင်ရောက်ပါ",
        en: "Sign In with Broker / Warehouse Account",
      },
      desc: {
        my: "‘အကောင့်’ စာမျက်နှာတွင် ပွဲရုံ/ဝယ်လက် အဖြစ် မှတ်ပုံတင်ဝင်ရောက်ပြီး မိမိပွဲရုံ တည်နေရာနှင့် ဆက်သွယ်ရန် ဖုန်းနံပါတ်ကို တိကျစွာ ဖြည့်သွင်းပါ။",
        en: "Register and log in as a Broker/Warehouse on the Account page with accurate location and contact details.",
      },
    },
    {
      num: "02",
      icon: TrendingUp,
      title: {
        my: "သီးနှံဝယ်လိုအားနှင့် ပေးဈေး တင်ပြခြင်း",
        en: "Broadcast Buying Prices & Demand",
      },
      desc: {
        my: "‘သီးနှံဈေးကွက်’ တွင် မိမိပွဲရုံမှ ဝယ်ယူလိုသော သီးနှံအမျိုးအစား၊ ဈေးနှုန်းနှင့် လိုအပ်သည့် ပမာဏတို့ကို တင်ထားခြင်းဖြင့် ဒေသခံတောင်သူများထံ တိုက်ရိုက်ရောက်ရှိပါမည်။",
        en: "Post your warehouse buying rates and required quantities on the Crop Market to reach local farmers directly.",
      },
    },
    {
      num: "03",
      icon: Star,
      title: {
        my: "ယုံကြည်စိတ်ချရမှု (Broker Rating) တည်ဆောက်ခြင်း",
        en: "Build Trust with High Broker Ratings",
      },
      desc: {
        my: "အချိန်မှန် ငွေရှင်းပေးခြင်းနှင့် ဈေးနှုန်းမှန်ကန်ခြင်းတို့ကြောင့် တောင်သူများပေးသော ကြယ်ပွင့် Rating မြင့်မားလာပြီး ရောင်းချသူ ပိုမိုများပြားလာပါမည်။",
        en: "Fair pricing and prompt payments earn high 5-star ratings from farmers, attracting more direct harvest supply.",
      },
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
        my: "KBZPay / WavePay ဖြင့် ငွေလွှဲပြီး ဘာဆက်လုပ်ရမလဲ?",
        en: "What should I do after transferring via KBZPay / WavePay?",
      },
      a: {
        my: "ငွေလွှဲပြေစာပေါ်ရှိ Transaction ID နောက်ဆုံး ဂဏန်း ၆ လုံးကို ငွေချေစာမျက်နှာတွင် ရိုက်ထည့်ပြီး အော်ဒါတင်လိုက်ပါ။ စာရင်းကိုင်မှ စစ်ဆေးအတည်ပြုပြီးသည်နှင့် ပစ္စည်းပို့ဆောင်ပေးပါမည်။",
        en: "Enter the last 6 digits of your Transaction ID at checkout and submit. Once verified by our Accountant, your order will be dispatched.",
      },
    },
    {
      q: {
        my: "တင်ထားတဲ့ သီးနှံ ရောင်းထွက်သွားရင် ဘယ်လိုလုပ်ရမလဲ?",
        en: "What should I do after my listed crop is sold?",
      },
      a: {
        my: "သီးနှံဈေးကွက်ရှိ မိမိကြော်ငြာပေါ်တွင် ‘ရောင်းပြီး (Sold)’ ဟု ပြောင်းလဲနိုင်သလို အောက်ပါ ဆိုင်ဖုန်းနံပါတ်သို့လည်း ဆက်သွယ်အကြောင်းကြားနိုင်ပါသည်။",
        en: "You can mark your listing as 'Sold' directly on the Crop Market or call our shop phone number below for assistance.",
      },
    },
  ];

  const activeSteps =
    activeTab === "customer" ? customerSteps : activeTab === "farmer" ? farmerSteps : brokerSteps;

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      {/* 1. Hero Header Card */}
      <div className="relative overflow-hidden rounded-3xl border border-emerald-500/25 bg-gradient-to-br from-emerald-950/50 via-card to-card p-6 text-center shadow-xl sm:p-10">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3.5 py-1 text-xs font-extrabold tracking-wider text-emerald-400">
          <Sparkles className="size-3.5" />
          <span>USER GUIDE & CUSTOMER HANDBOOK</span>
        </span>

        <h1 className="mt-3 font-display text-2xl font-black text-foreground sm:text-4xl">
          {lang === "my" ? "လယ်ယာ ဈေး အသုံးပြုနည်းနှင့် ဝယ်သူလမ်းညွှန်" : "Lèyar Market User & Customer Guide"}
        </h1>

        <p className="mx-auto mt-2.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {lang === "my"
            ? "တောင်သူဦးကြီးများ၊ ပွဲရုံကိုယ်စားလှယ်များနှင့် ဝယ်ယူသူ (Customer) များအတွက် လွယ်ကူရှင်းလင်းသော လမ်းညွှန်ချက်များနှင့် သိထားသင့်သည့် အရေးကြီးအချက်များ"
            : "Clear instructions and essential guidelines for customers, farmers, and crop brokers."}
        </p>

        {/* Quick Navigation Buttons */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/store"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-500 px-5 text-xs font-extrabold text-zinc-950 shadow-md transition hover:bg-emerald-400"
          >
            <ShoppingBag className="size-4" />
            <span>{lang === "my" ? "စိုက်ပျိုးရေးပစ္စည်း ဝယ်မည်" : "Browse Agri-Supplies"}</span>
          </Link>
          <Link
            to="/market"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-5 text-xs font-bold text-emerald-400 transition hover:bg-emerald-500/20"
          >
            <Sprout className="size-4" />
            <span>{lang === "my" ? "သီးနှံဈေးကွက် သွားမည်" : "Go to Crop Market"}</span>
          </Link>
          <Link
            to="/account"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-secondary px-5 text-xs font-bold text-foreground transition hover:bg-muted"
          >
            <UserCheck className="size-4" />
            <span>{lang === "my" ? "အကောင့် ဖွင့်မည် / ဝင်မည်" : "Account / Register"}</span>
          </Link>
        </div>
      </div>

      {/* 2. Interactive Category Tabs */}
      <div className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <button
          type="button"
          onClick={() => setActiveTab("customer")}
          className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl border p-3.5 text-center transition-all ${
            activeTab === "customer"
              ? "border-emerald-500 bg-emerald-500/15 text-emerald-400 shadow-md"
              : "border-border bg-card text-muted-foreground hover:border-emerald-500/40 hover:text-foreground"
          }`}
        >
          <ShoppingBag className="size-5" />
          <span className="text-xs font-extrabold sm:text-sm">
            {lang === "my" ? "ပစ္စည်းဝယ်ယူနည်း" : "How to Buy"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("tips")}
          className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl border p-3.5 text-center transition-all ${
            activeTab === "tips"
              ? "border-amber-500 bg-amber-500/15 text-amber-400 shadow-md"
              : "border-border bg-card text-muted-foreground hover:border-amber-500/40 hover:text-foreground"
          }`}
        >
          <ShieldCheck className="size-5" />
          <span className="text-xs font-extrabold sm:text-sm">
            {lang === "my" ? "ဝယ်သူသိထားသင့်ချက်" : "Customer Must-Knows"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("farmer")}
          className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl border p-3.5 text-center transition-all ${
            activeTab === "farmer"
              ? "border-emerald-500 bg-emerald-500/15 text-emerald-400 shadow-md"
              : "border-border bg-card text-muted-foreground hover:border-emerald-500/40 hover:text-foreground"
          }`}
        >
          <Sprout className="size-5" />
          <span className="text-xs font-extrabold sm:text-sm">
            {lang === "my" ? "တောင်သူလမ်းညွှန်" : "For Farmers"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("broker")}
          className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl border p-3.5 text-center transition-all ${
            activeTab === "broker"
              ? "border-sky-500 bg-sky-500/15 text-sky-400 shadow-md"
              : "border-border bg-card text-muted-foreground hover:border-sky-500/40 hover:text-foreground"
          }`}
        >
          <Store className="size-5" />
          <span className="text-xs font-extrabold sm:text-sm">
            {lang === "my" ? "ပွဲရုံလမ်းညွှန်" : "For Brokers"}
          </span>
        </button>
      </div>

      {/* 3. Tab Content Area */}
      <div className="mt-6">
        {activeTab === "tips" ? (
          /* Customer Must-Knows Grid (6 Cards) */
          <div className="grid gap-4 sm:grid-cols-2">
            {customerMustKnows.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="flex flex-col gap-3 rounded-2xl border border-border/80 bg-card p-5 shadow-sm transition hover:border-emerald-500/40"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`grid size-10 shrink-0 place-items-center rounded-xl border ${item.color}`}
                    >
                      <Icon className="size-5" />
                    </div>
                    <h3 className="text-sm leading-snug font-extrabold text-foreground sm:text-base">
                      {item.title[lang]}
                    </h3>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    {item.body[lang]}
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          /* Step-by-Step Visual Cards */
          <div className="grid gap-4 sm:grid-cols-2">
            {activeSteps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div
                  key={idx}
                  className="flex flex-col justify-between rounded-2xl border border-border/80 bg-card p-5 shadow-sm transition hover:border-emerald-500/40"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded-lg bg-emerald-500/15 px-2.5 py-1 font-mono text-xs font-black text-emerald-400">
                        STEP {step.num}
                      </span>
                      <div className="grid size-9 place-items-center rounded-xl bg-secondary text-emerald-400">
                        <Icon className="size-4" />
                      </div>
                    </div>
                    <h3 className="mt-3.5 text-base font-extrabold text-foreground">
                      {step.title[lang]}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                      {step.desc[lang]}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. FAQ Accordion */}
      <section className="mt-10 rounded-3xl border border-border/80 bg-card p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
          <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-amber-500/15 text-amber-400">
            <HelpCircle className="size-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-foreground sm:text-xl">
              {lang === "my" ? "မေးလေ့ရှိသော မေးခွန်းများ (FAQ)" : "Frequently Asked Questions"}
            </h2>
            <p className="text-xs text-muted-foreground">
              {lang === "my"
                ? "မေးခွန်းတစ်ခုချင်းစီကို နှိပ်၍ အဖြေကို ကြည့်ရှုနိုင်ပါသည်"
                : "Tap any question below to view the answer"}
            </p>
          </div>
        </div>

        <Accordion type="single" collapsible className="mt-5 w-full">
          {faqs.map((f, idx) => (
            <AccordionItem key={idx} value={`faq-${idx}`}>
              <AccordionTrigger className="text-left text-sm font-bold text-foreground hover:text-emerald-400">
                {f.q[lang]}
              </AccordionTrigger>
              <AccordionContent className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                {f.a[lang]}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* 5. Shop Branch & Map Card */}
      <section className="mt-8 rounded-3xl border border-emerald-500/25 bg-card p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="text-xs font-extrabold tracking-wider text-emerald-400 uppercase">
              {lang === "my" ? "ဆိုင်ခွဲနှင့် ဆက်သွယ်ရန်" : "OUR STORE & CONTACT"}
            </span>
            <h2 className="mt-1 text-lg font-extrabold text-foreground sm:text-xl">
              {lang === "my" ? "လယ်ယာ ဈေး ပင်မဆိုင်နှင့် ဆိုင်ခွဲများ" : "Lèyar Market Branches"}
            </h2>
          </div>

          {branches.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {branches.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setSelectedId(b.id)}
                  className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                    activeBranch?.id === b.id
                      ? "border-emerald-500 bg-emerald-500 text-zinc-950"
                      : "border-border bg-secondary text-foreground hover:border-emerald-500/40"
                  }`}
                >
                  {lang === "my" ? b.cityMy : b.cityEn}
                </button>
              ))}
            </div>
          )}
        </div>

        {activeBranch && (
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div className="space-y-3 rounded-2xl border border-border/70 bg-secondary/30 p-5">
              <div className="flex items-center gap-2 text-base font-extrabold text-foreground">
                <CheckCircle2 className="size-5 text-emerald-400" />
                <span>{lang === "my" ? activeBranch.cityMy : activeBranch.cityEn}</span>
              </div>

              <div className="flex items-start gap-2.5 text-xs text-muted-foreground sm:text-sm">
                <MapPin className="mt-0.5 size-4 shrink-0 text-emerald-400" />
                <span>{lang === "my" ? activeBranch.addressMy : activeBranch.addressEn}</span>
              </div>

              <div className="flex items-center gap-2.5 text-xs text-foreground sm:text-sm">
                <PhoneCall className="size-4 shrink-0 text-emerald-400" />
                <a
                  href={`tel:${activeBranch.phone}`}
                  className="font-mono font-bold hover:underline"
                >
                  {activeBranch.phone}
                </a>
              </div>

              <div className="flex items-center gap-2.5 text-xs text-muted-foreground sm:text-sm">
                <Clock className="size-4 shrink-0 text-amber-400" />
                <span>{lang === "my" ? activeBranch.hoursMy : activeBranch.hoursEn}</span>
              </div>

              <div className="pt-2">
                <a
                  href={mapAppUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-500/15 px-4 text-xs font-extrabold text-emerald-400 transition hover:bg-emerald-500 hover:text-zinc-950"
                >
                  <ExternalLink className="size-3.5" />
                  <span>{lang === "my" ? "Google Map တွင် ကြည့်မည်" : "Open in Google Maps"}</span>
                </a>
              </div>
            </div>

            <div className="h-56 overflow-hidden rounded-2xl border border-border/70 sm:h-full">
              <iframe
                title="Store Location Map"
                src={mapEmbedUrl}
                className="h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

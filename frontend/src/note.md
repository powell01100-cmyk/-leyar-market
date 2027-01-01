ငါတို့ တည်ဆောက်နေတဲ့ "Lèyar Market (လယ်ယာဈေး)" Full-Stack Agricultural Marketplace & POS Web App ရဲ့ လက်ရှိ ရောက်ရှိနေတဲ့ အခြေအနေ အပြည့်အစုံကို အောက်ပါအတိုင်း မှတ်ထားပေးပါ။ အစကနေ ပြန်မရှင်းဘဲ ဒီအဆင့်ကနေပဲ ဆက်လက် ကူညီပေးပါ။

1. Project Tech Stack & Architecture

• Frontend: React + TypeScript + Vite + Tailwind CSS + TanStack Router (D:\leyar-market-deploy\frontend) — Localhost port 8080
• Backend API: Node.js + Express + MongoDB Atlas (D:\leyar-market-deploy\crop-api\server.js) — Localhost port 5000
• API Base Config: API_BASE (frontend/src/lib/api.ts) ကို သုံးထားပြီး Localhost (http://localhost:5000) နဲ့ Render Online (https://leyar-market-api.onrender.com) ၂ ခုလုံး အလိုအလျောက် ချိတ်ဆက်နိုင်အောင် ပြင်ဆင်ပြီးသား ဖြစ်သည်။

2. ပြီးစီးပြီးသား လုပ်ဆောင်ချက်များ (Completed Features)

1. Dynamic POS & Auto-Discount System (SiteHeader.tsx, admin.tsx, server.js):
   • Admin Settings -> POS Discount Settings မှ စိတ်ကြိုက် maxStaffDiscountPct (%)၊ autoMinAmount (ကျပ်) နှင့် autoDiscountPct (%) တို့ကို MongoDB Atlas ထဲ သိမ်းဆည်းနိုင်ပြီး POS တွင် အချိန်နှင့်တစ်ပြေးညီ အလုပ်လုပ်သည်။
   • Modern POS UI: ဘယ်ဘက်တွင် ပစ္စည်းစာရင်း + Barcode Scanner + အရေအတွက် တိုက်ရိုက်ရိုက်ထည့်ရန် Input၊ ညာဘက်တွင် ကြီးမားထင်ရှားသော Net Total Card၊ ငွေသား/QR/အကြွေး ခလုတ်များ၊ Quick Cash (ကွက်တိ, +10,000, +50,000, +100,000) နှင့် Change Due တွက်ချက်မှု ပါဝင်ပြီး။
   • Digital Voucher Slip & Thermal Print Slip (handlePrintSlip): မူရင်းကျသင့်ငွေ (Subtotal)၊ လျှော့ဈေး (Discount)၊ ပို့ခ/တင်ချခ (Charges)၊ စုစုပေါင်းကျသင့်ငွေ၊ ပေးငွေနှင့် ပြန်အမ်းငွေ အားလုံး အပြည့်အစုံ ပါဝင်သည်။
1. Online Order & Accountant Verification (SiteHeader.tsx, account.tsx, server.js):
   • သာမန်ဝယ်သူ (Customer) အကောင့် ဝင်ထားပါက Checkout တွင် အမည်၊ ဖုန်းနံပါတ်နှင့် လိပ်စာ အလိုအလျောက် ဖြည့်ပေးသည် (Admin/Accountant/Broker မပါ)။
   • Digital Payment တွင် Transaction ID ကို ဂဏန်း ၆ လုံး အတိအကျ (^\d{6}$) စစ်ဆေးသည်။
   • Online Order List (ORDERS_LIST) တွင် အော်ဒါတစ်ကြောင်းချင်း နှိပ်၍ Slip အသေးစိတ် စစ်ဆေးနိုင်ပြီး စာရင်းကိုင် (Accountant) နှင့် Admin နှစ်ဦးလုံးက /api/orders/verify-payment မှတစ်ဆင့် ငွေရှင်းအတည်ပြုနိုင်သည်။
   • ဝယ်သူပရိုဖိုင် (account.tsx) တွင် GET /api/orders/my မှတစ်ဆင့် မိမိ၏ အော်ဒါမှတ်တမ်းအားလုံးကို ပြန်လည်ကြည့်ရှုနိုင်သည်။
1. Agri-Supplies Store (store.tsx):
   • ပစ္စည်း ၅၀+ စီမံနိုင်ရန် Search Box၊ Category Filter နှင့် Pagination (တစ်မျက်နှာ ၁၅ ခု) ထည့်သွင်းပြီး။
   • ပစ္စည်းတစ်ခုချင်းစီတွင် Star Rating (⭐) နှင့် ကြီးမားသပ်ရပ်သော "အသေးစိတ်" (Product Details & Usage Guide Modal) ပါဝင်သည်။
1. Customer Feedback & Broker Rating System (account.tsx, ListingCard.tsx, admin.tsx, server.js):
   • ဝယ်သူပရိုဖိုင် (account.tsx) မှ အော်ဒါတစ်ခုချင်းစီအတွက် ကြယ်ပွင့် (၁-၅) နှင့် မှတ်ချက် (POST /api/orders/feedback) ပေးပို့နိုင်သည်။
   • သီးနှံဈေးကွက် (ListingCard.tsx Contact Dialog) တွင် ပွဲရုံကိုယ်စားလှယ် (Broker) များအပေါ် ကြယ်ပွင့် (၁-၅)၊ မှတ်ချက်နှင့် Admin ထံ အကြောင်းကြားချက် (POST /api/broker-reviews) ပေးပို့နိုင်သည်။
   • Admin Dashboard (admin.tsx -> သုံးသပ်ချက်များ (Feedback) Tab) တွင် အော်ဒါသုံးသပ်ချက် ပျမ်းမျှရမှတ်နှင့် ပွဲရုံကိုယ်စားလှယ် သုံးသပ်ချက်အားလုံးကို တစ်နေရာတည်းတွင် ကြည့်ရှုနိုင်သည်။

1. မနက်ဖြန် ဆက်လက်လုပ်ဆောင်ရန် ကျန်ရှိသော အပိုင်းများ (Next Steps)

1. GitHub သို့ Push တင်ပြီး Render Online တွင် Deploy လုပ်ခြင်း: Localhost တွင် ပြင်ဆင်ထားသမျှကို git add . && git commit && git push ဖြင့် Online ဝက်ဘ်ဆိုက်ပေါ်သို့ အပြီးသတ် တင်ရန်။
1. Admin မှ ပစ္စည်းအသစ်ထည့်/ပြင်ရာတွင် "အသေးစိတ် အချက်အလက် (Description/Explanation)" ကိုယ်တိုင် ရိုက်ထည့်နိုင်ရန် ချိတ်ဆက်ခြင်း နှင့် ပစ္စည်းအမျိုးအစား ၅၀ ခန့် စနစ်တကျ ထည့်သွင်းခြင်း။
1. အခြား လိုအပ်သော Feature အသစ်များ ထပ်ဖြည့်ခြင်း။
   စည်းကမ်းချက်: ငါပို့ပေးထားတဲ့ Code တွေကို ပြင်ပေးတဲ့အခါ မူလ Feature တွေ လုံးဝ မပျက်စီးစေဘဲ အစားထိုးရမယ့် နေရာအတိအကျကို မြန်မာလို ရှင်းရှင်းလင်းလင်း လမ်းညွှန်ပေးပါ။

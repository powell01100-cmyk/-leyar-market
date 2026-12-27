const express = require("express");
const cors = require("cors");
const crypto = require("crypto");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { MongoClient } = require("mongodb");

const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/uploads", express.static(path.join(__dirname, "public", "uploads")));

const ADMIN_PASSWORD = "admin969024";

// MongoDB Atlas Cloud Connection
const MONGO_URI =
  process.env.MONGO_URI ||
  "mongodb+srv://powell01100_db_user:1Trh2o92yVTTlxWy@cluster0.xlpsji9.mongodb.net/?retryWrites=true&w=majority";

const client = new MongoClient(MONGO_URI);
let storeCol = null;
const defaultData = {
  ticker: [
    { id: 1, name: { en: "Black Sesame", my: "နှမ်းနက်" }, buyPrice: 9700, buyChange: -1.2, sellPrice: 9800, sellChange: -1.2, price: 9800, unit: "viss", change: -1.2 },
    { id: 2, name: { en: "White Sesame", my: "နှမ်းဖြူ" }, buyPrice: 8800, buyChange: 0.9, sellPrice: 8900, sellChange: 0.9, price: 8900, unit: "viss", change: 0.9 },
    { id: 3, name: { en: "Pigeon Pea", my: "ပဲစဉ်းငုံ" }, buyPrice: 3000, buyChange: 1.4, sellPrice: 3100, sellChange: 1.4, price: 3100, unit: "viss", change: 1.4 },
    { id: 4, name: { en: "Groundnut", my: "မြေပဲ" }, buyPrice: 47000, buyChange: 2.1, sellPrice: 48000, sellChange: 2.1, price: 48000, unit: "basket", change: 2.1 },
    { id: 5, name: { en: "Onion", my: "ကြက်သွန်နီ" }, buyPrice: 1400, buyChange: -2.5, sellPrice: 1500, sellChange: -2.5, price: 1500, unit: "viss", change: -2.5 },
    { id: 6, name: { en: "Garlic", my: "ကြက်သွန်ဖြူ" }, buyPrice: 6400, buyChange: 0.6, sellPrice: 6500, sellChange: 0.6, price: 6500, unit: "viss", change: 0.6 },
    { id: 7, name: { en: "Dried Chili", my: "ငရုတ်ခြောက်" }, buyPrice: 11800, buyChange: 3.2, sellPrice: 12000, sellChange: 3.2, price: 12000, unit: "viss", change: 3.2 },
    { id: 8, name: { en: "Green Gram", my: "ပဲတီစိမ်း" }, buyPrice: 4100, buyChange: 0.4, sellPrice: 4200, sellChange: 0.4, price: 4200, unit: "viss", change: 0.4 },
    { id: 9, name: { en: "Chickpea", my: "ကုလားပဲ" }, buyPrice: 3500, buyChange: -0.3, sellPrice: 3600, sellChange: -0.3, price: 3600, unit: "viss", change: -0.3 },
    { id: 10, name: { en: "Cotton", my: "ဝါ" }, buyPrice: 2700, buyChange: 1.0, sellPrice: 2800, sellChange: 1.0, price: 2800, unit: "viss", change: 1.0 }
  ],
  listings: [
    { id: "l1", crop: "sesame", title: { en: "Black Sesame", my: "နှမ်းနက်" }, price: 9800, qty: 120, unit: "viss", location: { en: "Magway", my: "မကွေး" }, seller: { en: "U Kyaw Win", my: "ဦးကျော်ဝင်း" }, phone: "09 421 556 781", status: "active", date: "2026-12-12", image: "/crop/seasame-black.jpg" },
    { id: "l2", crop: "sesame", title: { en: "White Sesame", my: "နှမ်းဖြူ" }, price: 8900, qty: 200, unit: "viss", location: { en: "Pakokku", my: "ပခုက္ကူ" }, seller: { en: "Daw Hla Myint", my: "ဒေါ်လှမြင့်" }, phone: "09 795 220 134", status: "active", date: "2026-12-12", image: "/crop/sesame-seed.jpg" },
    { id: "l3", crop: "pigeonpea", title: { en: "Pigeon Pea", my: "ပဲစဉ်းငုံ" }, price: 3100, qty: 1500, unit: "viss", location: { en: "Myingyan", my: "မြင်းခြံ" }, seller: { en: "Ko Zaw Min", my: "ကိုဇော်မင်း" }, phone: "09 250 118 902", status: "active", date: "2026-12-12", image: "/crop/pigeon.jpg" },
    { id: "l4", crop: "groundnut", title: { en: "Groundnut", my: "မြေပဲ" }, price: 48000, qty: 300, unit: "basket", location: { en: "Magway", my: "မကွေး" }, seller: { en: "U Aung Naing", my: "ဦးအောင်နိုင်" }, phone: "09 961 330 228", status: "active", date: "2026-12-11", image: "/crop/groundnut.jpg" },
    { id: "l5", crop: "cotton", title: { en: "Cotton", my: "ဝါ" }, price: 2800, qty: 2500, unit: "viss", location: { en: "Meiktila", my: "မိတ္ထီလာ" }, seller: { en: "U Than Htay", my: "ဦးသန်းဌေး" }, phone: "09 444 812 307", status: "active", date: "2026-12-11", image: "/crop/cotton.jpg" },
    { id: "l6", crop: "onion", title: { en: "Onion", my: "ကြက်သွန်နီ" }, price: 1500, qty: 3000, unit: "viss", location: { en: "Myittha", my: "မြစ်သား" }, seller: { en: "Ma Thida", my: "မသီတာ" }, phone: "09 772 019 455", status: "active", date: "2026-12-11", image: "/crop/onion.jpg" },
    { id: "l7", crop: "garlic", title: { en: "Garlic", my: "ကြက်သွန်ဖြူ" }, price: 6500, qty: 400, unit: "viss", location: { en: "Aungban", my: "အောင်ပန်း" }, seller: { en: "U Sai Leng", my: "ဦးစိုင်းလင်း" }, phone: "09 251 663 019", status: "active", date: "2026-12-10", image: "/crop/garlic.jpg" },
    { id: "l8", crop: "chili", title: { en: "Dried Chili", my: "ငရုတ်ခြောက်" }, price: 12000, qty: 250, unit: "viss", location: { en: "Monywa", my: "မုံရွာ" }, seller: { en: "Daw Khin Aye", my: "ဒေါ်ခင်အေး" }, phone: "09 420 118 776", status: "active", date: "2026-12-10", image: "/crop/chilie.jpg" },
    { id: "l9", crop: "tomato", title: { en: "Tomato", my: "ခရမ်းချဉ်သီး" }, price: 1200, qty: 1800, unit: "viss", location: { en: "Kyaukpadaung", my: "ကျောက်ပန်းတောင်း" }, seller: { en: "Ko Min Thu", my: "ကိုမင်းသူ" }, phone: "09 788 340 912", status: "active", date: "2026-12-10", image: "/crop/Tomato.jpg" },
    { id: "l10", crop: "beans", title: { en: "Green Gram", my: "ပဲတီစိမ်း" }, price: 4200, qty: 900, unit: "viss", location: { en: "Sagaing", my: "စစ်ကိုင်း" }, seller: { en: "U Win Naing", my: "ဦးဝင်းနိုင်" }, phone: "09 973 221 450", status: "active", date: "2026-12-09", image: "/crop/Green-beans.jpg" },
    { id: "l11", crop: "beans", title: { en: "Chickpea", my: "ကုလားပဲ" }, price: 3600, qty: 1200, unit: "viss", location: { en: "Shwebo", my: "ရွှေဘို" }, seller: { en: "Daw Mya Mya", my: "ဒေါ်မြမြ" }, phone: "09 401 552 873", status: "active", date: "2026-12-09", image: "/crop/chickpea.jpg" },
    { id: "l12", crop: "beans", title: { en: "Butter Bean", my: "ထောပတ်ပဲ" }, price: 25000, qty: 150, unit: "basket", location: { en: "Yamethin", my: "ရမည်းသင်း" }, seller: { en: "U Hla Tun", my: "ဦးလှထွန်း" }, phone: "09 254 007 661", status: "active", date: "2026-12-09", image: "/crop/butter-bean.jpg" }
  ],
  products: [
    { dbId: 1, id: "p1", name: { en: "Urea 46% N", my: "ယူရီးယား ၄၆%" }, category: "fertilizer", price: 98000, previousPrice: 95000, change: 3.2, unit: { en: "50kg bag", my: "၅၀ ကီလို တစ်အိတ်" }, image: "/crop_medicine/urea.jpg", inStock: true },
    { dbId: 2, id: "p2", name: { en: "Compound NPK 15-15-15", my: "ကွန်ပေါင်း NPK" }, category: "fertilizer", price: 112000, previousPrice: 112000, change: 0, unit: { en: "50kg bag", my: "၅၀ ကီလို တစ်အိတ်" }, image: "/crop_medicine/npk.jpg", inStock: true },
    { dbId: 3, id: "p3", name: { en: "Organic Compost", my: "သဘာဝ မြေဩဇာ" }, category: "fertilizer", price: 25000, previousPrice: 25000, change: 0, unit: { en: "25kg bag", my: "၂၅ ကီလို တစ်အိတ်" }, image: "/crop_medicine/compost-.jpg", inStock: true },
    { dbId: 4, id: "p4", name: { en: "Paw San Rice Seed", my: "ပေါ်ဆန်း မျိုးစပါး" }, category: "seed", price: 45000, previousPrice: 45000, change: 0, unit: { en: "basket", my: "တစ်တင်း" }, image: "/crop/rice-seed.jpg", inStock: true },
    { dbId: 5, id: "p5", name: { en: "Hybrid Corn Seed", my: "ပြောင်းမျိုးစေ့" }, category: "seed", price: 38000, previousPrice: 38000, change: 0, unit: { en: "2kg pack", my: "၂ ကီလို တစ်ထုပ်" }, image: "/crop/corn-seed.jpg", inStock: true },
    { dbId: 6, id: "p6", name: { en: "Black Sesame Seed", my: "နှမ်းနက်မျိုး" }, category: "seed", price: 18000, previousPrice: 18000, change: 0, unit: { en: "viss", my: "တစ်ပိဿာ" }, image: "/crop/sesame-seed.jpg", inStock: true },
    { dbId: 7, id: "p7", name: { en: "Insecticide Spray 1L", my: "ပိုးသတ်ဆေး ၁လီတာ" }, category: "pesticide", price: 22000, previousPrice: 22000, change: 0, unit: { en: "bottle", my: "တစ်ပုလင်း" }, image: "/crop_medicine/petscide.jpg", inStock: true },
    { dbId: 8, id: "p8", name: { en: "Fungicide Powder", my: "မှိုသတ်ဆေးမှုန့်" }, category: "pesticide", price: 15000, previousPrice: 15000, change: 0, unit: { en: "500g", my: "၅၀၀ ဂရမ် တစ်ထုပ်" }, image: "/crop_medicine/petscide-powder.jpg", inStock: true },
    { dbId: 9, id: "p9", name: { en: "Steel Hoe", my: "ပေါက်တူး" }, category: "tool", price: 14000, previousPrice: 14000, change: 0, unit: { en: "piece", my: "တစ်ခု" }, image: "/product/hoe.jpg", inStock: true },
    { dbId: 10, id: "p10", name: { en: "Knapsack Sprayer 16L", my: "ကျောပိုးဆေးဖျန်းစက်" }, category: "tool", price: 65000, previousPrice: 65000, change: 0, unit: { en: "piece", my: "တစ်လုံး" }, image: "/product/sprayer.jpg", inStock: true },
    { dbId: 11, id: "p11", name: { en: "Sickle", my: "တံစဉ်" }, category: "tool", price: 6000, previousPrice: 6000, change: 0, unit: { en: "piece", my: "တစ်လက်" }, image: "/product/sickle.jpg", inStock: true },
    { dbId: 12, id: "p12", name: { en: "Drip Irrigation Kit", my: "ရေစက်ချ စနစ်" }, category: "tool", price: 120000, previousPrice: 120000, change: 0, unit: { en: "set", my: "တစ်စုံ" }, image: "/product/drip.jpg", inStock: true }
  ],
  orders: [],
  users: [],
  shopInfo: {
    branches: [],
    loginBg: "/crop/seasame-black.jpg",
    loginLogo: "",
    allowedBrokers: ["broker@gmail.com"],
    allowedAccountants: ["accountant@gmail.com"],
    paymentAccounts: [],
  }
};

let memoryCache = JSON.parse(JSON.stringify(defaultData));

async function initMongo() {
  try {
    await client.connect();
    const db = client.db("leyar_market");
    storeCol = db.collection("app_state");
    const doc = await storeCol.findOne({ _id: "main" });
    if (doc && doc.data) {
      memoryCache = {
        ...JSON.parse(JSON.stringify(defaultData)),
        ...doc.data,
        listings: doc.data.listings && doc.data.listings.length > 0 ? doc.data.listings : defaultData.listings,
        products: doc.data.products && doc.data.products.length > 2 ? doc.data.products : defaultData.products,
        ticker: doc.data.ticker && doc.data.ticker.length > 6 ? doc.data.ticker : defaultData.ticker,
      };
      await storeCol.updateOne({ _id: "main" }, { $set: { data: memoryCache } }, { upsert: true });
      console.log("Loaded and seeded data from MongoDB Atlas!");
    } else {
      await storeCol.updateOne({ _id: "main" }, { $set: { data: memoryCache } }, { upsert: true });
      console.log("Initialized MongoDB Atlas with full default data!");
    }
  } catch (err) {
    console.error("MongoDB connection error:", err.message);
  }
}




async function initMongo() {
  try {
    await client.connect();
    const db = client.db("leyar_market");
    storeCol = db.collection("app_state");
    const doc = await storeCol.findOne({ _id: "main" });
    if (doc && doc.data) {
      memoryCache = {
        ...JSON.parse(JSON.stringify(defaultData)),
        ...doc.data,
      };
      console.log("Loaded data from MongoDB Atlas!");
    } else {
      await storeCol.updateOne({ _id: "main" }, { $set: { data: memoryCache } }, { upsert: true });
      console.log("Initialized MongoDB Atlas with default data!");
    }
  } catch (err) {
    console.error("MongoDB connection error:", err.message);
  }
}

function readDB() {
  return memoryCache;
}

async function writeDB(data) {
  memoryCache = data;
  if (storeCol) {
    try {
      await storeCol.updateOne({ _id: "main" }, { $set: { data: memoryCache } }, { upsert: true });
    } catch (err) {
      console.error("MongoDB write error:", err.message);
    }
  }
}

function hashPassword(password) {
  return crypto.createHash("sha256").update(String(password)).digest("hex");
}

function createSecureHash(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifySecureHash(password, storedHash) {
  if (!storedHash) return false;
  if (!storedHash.includes(":")) return hashPassword(password) === storedHash;
  const [salt, key] = storedHash.split(":");
  const derived = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(key, "hex"), Buffer.from(derived, "hex"));
}

function isAuthorizedBrokerGmail(email) {
  const cleanEmail = String(email || "").trim().toLowerCase();
  const info = readDB().shopInfo || defaultData.shopInfo;
  const list = Array.isArray(info.allowedBrokers) ? info.allowedBrokers : ["broker@gmail.com"];
  return list.map((e) => String(e).trim().toLowerCase()).includes(cleanEmail);
}

function isAuthorizedAccountantGmail(email) {
  const cleanEmail = String(email || "").trim().toLowerCase();
  const info = readDB().shopInfo || defaultData.shopInfo;
  const list = Array.isArray(info.allowedAccountants) ? info.allowedAccountants : ["accountant@gmail.com"];
  return list.map((e) => String(e).trim().toLowerCase()).includes(cleanEmail);
}

// Admin Login
app.post("/api/admin/login", (req, res) => {
  const { password } = req.body;
  if (password === ADMIN_PASSWORD) return res.json({ success: true });
  return res.status(401).json({ success: false, message: "Password မှားယွင်းနေပါသည်!" });
});

// Ticker
app.get("/api/ticker", (req, res) => res.json(readDB().ticker));

app.post("/api/ticker/update", async (req, res) => {
  const { id, newBuyPrice, newSellPrice, password } = req.body;
  if (password !== ADMIN_PASSWORD) return res.status(401).json({ success: false, message: "Not allowed" });
  const db = readDB();
  const item = db.ticker.find((t) => Number(t.id) === Number(id));
  if (item) {
    const oldSell = Number(item.sellPrice || item.price || 1);
    const nextSell = Number(newSellPrice);
    const change = oldSell > 0 ? Number((((nextSell - oldSell) / oldSell) * 100).toFixed(1)) : 0;
    item.buyPrice = Number(newBuyPrice);
    item.sellPrice = nextSell;
    item.price = nextSell;
    item.buyChange = change;
    item.sellChange = change;
    item.change = change;
    await writeDB(db);
  }
  res.json({ success: true, message: "Prices updated successfully!" });
});

app.post("/api/ticker/broker-update", async (req, res) => {
  const { id, newBuyPrice, newSellPrice, brokerEmail } = req.body;
  if (!isAuthorizedBrokerGmail(brokerEmail)) {
    return res.status(403).json({ success: false, message: "❌ ခွင့်ပြုထားသော ပွဲရုံ Gmail မဟုတ်ပါ" });
  }
  const db = readDB();
  const item = db.ticker.find((t) => Number(t.id) === Number(id));
  if (item) {
    const oldSell = Number(item.sellPrice || item.price || 1);
    const nextSell = Number(newSellPrice);
    const change = oldSell > 0 ? Number((((nextSell - oldSell) / oldSell) * 100).toFixed(1)) : 0;
    item.buyPrice = Number(newBuyPrice);
    item.sellPrice = nextSell;
    item.price = nextSell;
    item.buyChange = change;
    item.sellChange = change;
    item.change = change;
    await writeDB(db);
  }
  res.json({ success: true });
});

// Listings
app.get("/api/listings", (req, res) => {
  const showAll = req.query.all === "1";
  const db = readDB();
  res.json(showAll ? db.listings : db.listings.filter((l) => l.status === "active"));
});

app.post("/api/listings", async (req, res) => {
  const { crop, title, price, qty, unit, location, seller, phone, image } = req.body;
  const db = readDB();
  const newId = String(Date.now());
  db.listings.unshift({
    id: newId,
    crop: crop || "other",
    title: title?.en ? { en: title.en, my: title.my || title.en } : title || { en: crop, my: crop },
    price: Number(price || 0),
    qty: Number(qty || 0),
    unit: unit || "တစ်ပိဿာ",
    location: typeof location === "object" ? location : { en: location || "", my: location || "" },
    seller: typeof seller === "object" ? seller : { en: seller || "", my: seller || "" },
    phone: String(phone || ""),
    status: "active",
    image: image || "",
    date: new Date().toISOString().split("T")[0],
  });
  await writeDB(db);
  res.json({ success: true, id: newId });
});

app.post("/api/listings/status", async (req, res) => {
  const { id, status, password, phone } = req.body;
  const nextStatus = status === "sold" ? "sold" : "active";
  const db = readDB();
  const item = db.listings.find((l) => String(l.id) === String(id));
  if (!item) return res.status(404).json({ success: false, message: "စာရင်းမတွေ့ပါ" });

  let isAllowed = password === ADMIN_PASSWORD;
  if (!isAllowed && phone) {
    const normalize = (p) => String(p || "").replace(/\s+/g, "").replace(/^\+95/, "0");
    if (normalize(item.phone) === normalize(phone)) isAllowed = true;
  }
  if (!isAllowed) return res.status(401).json({ success: false, message: "ခွင့်ပြုချက် မရှိပါ" });

  item.status = nextStatus;
  await writeDB(db);
  res.json({ success: true });
});

app.post("/api/listings/delete", async (req, res) => {
  const { id, password } = req.body;
  if (password !== ADMIN_PASSWORD) return res.status(401).json({ success: false, message: "Not allowed" });
  const db = readDB();
  db.listings = db.listings.filter((l) => String(l.id) !== String(id));
  await writeDB(db);
  res.json({ success: true });
});

app.post("/api/listings/edit", async (req, res) => {
  const { id, titleMy, titleEn, price, qty, unit, locationMy, sellerMy, phone, imagePath, password } = req.body;
  if (password !== ADMIN_PASSWORD) return res.status(401).json({ success: false, message: "ခွင့်ပြုချက် မရှိပါ" });
  const db = readDB();
  const item = db.listings.find((l) => String(l.id) === String(id));
  if (item) {
    item.title = { en: titleEn || titleMy, my: titleMy };
    item.price = Number(price);
    item.qty = Number(qty);
    item.unit = unit;
    item.location = { en: locationMy, my: locationMy };
    item.seller = { en: sellerMy, my: sellerMy };
    item.phone = phone;
    if (imagePath) item.image = imagePath;
    await writeDB(db);
  }
  res.json({ success: true });
});

// Products
app.get("/api/products", (req, res) => res.json(readDB().products));

app.post("/api/products/update", async (req, res) => {
  const { dbId, newPrice, inStock, password } = req.body;
  if (password !== ADMIN_PASSWORD) return res.status(401).json({ success: false, message: "Not allowed" });
  const db = readDB();
  const p = db.products.find((x) => Number(x.dbId) === Number(dbId));
  if (p) {
    if (Number(p.price) !== Number(newPrice)) p.previousPrice = Number(p.price);
    p.price = Number(newPrice);
    p.change = p.previousPrice > 0 ? Number((((p.price - p.previousPrice) / p.previousPrice) * 100).toFixed(1)) : 0;
    p.inStock = Boolean(inStock);
    await writeDB(db);
  }
  res.json({ success: true });
});

app.post("/api/products/add", async (req, res) => {
  const { nameMy, nameEn, category, price, unitMy, unitEn, imagePath, password } = req.body;
  if (password !== ADMIN_PASSWORD) return res.status(401).json({ success: false, message: "ခွင့်ပြုချက် မရှိပါ" });
  const db = readDB();
  const newDbId = Date.now();
  db.products.push({
    dbId: newDbId,
    id: "p" + newDbId,
    name: { en: nameEn || nameMy, my: nameMy },
    category: category || "fertilizer",
    price: Number(price),
    previousPrice: Number(price),
    change: 0,
    unit: { en: unitEn || unitMy, my: unitMy },
    image: imagePath || "/crop_medicine/urea.jpg",
    inStock: true,
  });
  await writeDB(db);
  res.json({ success: true });
});

app.post("/api/products/edit-full", async (req, res) => {
  const { dbId, id, nameMy, nameEn, price, unitMy, unitEn, imagePath, inStock, password } = req.body;
  if (password !== ADMIN_PASSWORD) return res.status(401).json({ success: false, message: "ခွင့်ပြုချက် မရှိပါ" });
  const db = readDB();
  const p = db.products.find((x) => Number(x.dbId) === Number(dbId) || String(x.id) === String(id));
  if (p) {
    p.name = { en: nameEn || nameMy, my: nameMy };
    if (Number(p.price) !== Number(price)) p.previousPrice = Number(p.price);
    p.price = Number(price);
    p.unit = { en: unitEn || unitMy, my: unitMy };
    if (imagePath) p.image = imagePath;
    p.inStock = Boolean(inStock);
    await writeDB(db);
  }
  res.json({ success: true });
});

app.post("/api/products/delete", async (req, res) => {
  const { dbId, id, password } = req.body;
  if (password !== ADMIN_PASSWORD) return res.status(401).json({ success: false, message: "ခွင့်ပြုချက် မရှိပါ" });
  const db = readDB();
  db.products = db.products.filter((x) => Number(x.dbId) !== Number(dbId) && String(x.id) !== String(id));
  await writeDB(db);
  res.json({ success: true });
});

// Orders
app.post("/api/orders", async (req, res) => {
  const { customerName, phone, address, items, orderChannel, paymentMethod, transactionId, paymentSlipUrl } = req.body;
  const channel = orderChannel === "POS" ? "POS" : "ONLINE";
  const payMethod = String(paymentMethod || (channel === "POS" ? "CASH" : "COD")).toUpperCase();
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ success: false, message: "ခြင်းတောင်းထဲတွင် ပစ္စည်းမရှိပါ" });
  }

  const db = readDB();
  let verifiedTotal = 0;
  const verifiedItems = items.map((item) => {
    const found = db.products.find((p) => p.id === item.id);
    const unitPrice = found ? Number(found.price) : Number(item.price || 0);
    const qty = Math.max(1, Number(item.qty || 1));
    const subtotal = unitPrice * qty;
    verifiedTotal += subtotal;
    return {
      id: item.id,
      name: found ? found.name.my : item.name || item.nameMy,
      nameMy: found ? found.name.my : item.nameMy || item.name,
      nameEn: found ? found.name.en : item.nameEn || item.name,
      unit: found ? found.unit.my : item.unit || "",
      price: unitPrice,
      qty,
      subtotal,
    };
  });

  const isDigitalPay = ["KPAY", "WAVEPAY", "AYAPAY", "CBPAY"].includes(payMethod);
  const newId = db.orders.length + 1;
  const slipNo = `ORD-${String(newId).padStart(4, "0")}`;
  const initialPayStatus = channel === "POS" ? "verified" : isDigitalPay ? "pending_verify" : "cod_unpaid";

  const orderObj = {
    id: newId,
    slipNo,
    customerName: String(customerName || (channel === "POS" ? "ဆိုင်တွင်းဝယ်သူ (Walk-in)" : "")).trim(),
    phone: String(phone || "-").trim(),
    address: String(address || (channel === "POS" ? "ဆိုင်ကောင်တာ (In-Store POS)" : "")).trim(),
    orderChannel: channel,
    paymentMethod: payMethod,
    transactionId: String(transactionId || "").trim(),
    paymentSlipUrl: String(paymentSlipUrl || "").trim(),
    paymentStatus: initialPayStatus,
    items: verifiedItems,
    totalAmount: verifiedTotal,
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  db.orders.unshift(orderObj);
  await writeDB(db);
  res.json({ success: true, orderId: newId, ...orderObj });
});

app.post("/api/orders/list", (req, res) => {
  const { password } = req.body;
  if (password !== ADMIN_PASSWORD) return res.status(401).json({ success: false, message: "Not allowed" });
  res.json(readDB().orders);
});

app.post("/api/orders/verify-payment", async (req, res) => {
  const { id, paymentStatus, password } = req.body;
  if (password !== ADMIN_PASSWORD) return res.status(401).json({ success: false, message: "ခွင့်ပြုချက် မရှိပါ" });
  const db = readDB();
  const o = db.orders.find((x) => Number(x.id) === Number(id));
  if (o) {
    o.paymentStatus = paymentStatus === "verified" ? "verified" : "rejected";
    await writeDB(db);
  }
  res.json({ success: true });
});

app.post("/api/orders/status", async (req, res) => {
  const { id, status, password } = req.body;
  if (password !== ADMIN_PASSWORD) return res.status(401).json({ success: false, message: "ခွင့်ပြုချက် မရှိပါ" });
  const db = readDB();
  const o = db.orders.find((x) => Number(x.id) === Number(id));
  if (o) {
    o.status = status === "completed" ? "completed" : "pending";
    await writeDB(db);
  }
  res.json({ success: true });
});

app.get("/api/orders/my", (req, res) => {
  const phone = String(req.query.phone || "").trim();
  if (!phone) return res.json([]);
  res.json(readDB().orders.filter((o) => o.phone === phone));
});

// Upload API
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

app.post("/api/upload", upload.single("image"), (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: "ပုံဖိုင် မတွေ့ပါ" });
  res.json({ success: true, imagePath: `/uploads/${req.file.filename}` });
});

// Shop Info
app.get("/api/shop-info", (req, res) => res.json(readDB().shopInfo || defaultData.shopInfo));
app.post("/api/shop-info/update", async (req, res) => {
  const { branches, loginBg, loginLogo, allowedBrokers, allowedAccountants, paymentAccounts, password } = req.body;
  if (password !== ADMIN_PASSWORD) return res.status(401).json({ success: false, message: "ခွင့်ပြုချက် မရှိပါ" });
  const db = readDB();
  const current = db.shopInfo || defaultData.shopInfo;
  db.shopInfo = {
    ...current,
    ...(branches !== undefined ? { branches } : {}),
    ...(loginBg !== undefined ? { loginBg } : {}),
    ...(loginLogo !== undefined ? { loginLogo } : {}),
    ...(allowedBrokers !== undefined ? { allowedBrokers } : {}),
    ...(allowedAccountants !== undefined ? { allowedAccountants } : {}),
    ...(paymentAccounts !== undefined ? { paymentAccounts } : {}),
  };
  await writeDB(db);
  res.json({ success: true, shopInfo: db.shopInfo });
});

// Users, Brokers & Accountants
app.post("/api/users/register", async (req, res) => {
  const { fullName, username, phone, email, password, address } = req.body;
  const identifier = String(username || phone || email || "").trim();
  if (!identifier || !password) return res.status(400).json({ success: false, message: "အချက်အလက် ပြည့်စုံစွာ ဖြည့်ပါ" });

  const db = readDB();
  if (db.users.some((u) => u.phone === identifier)) {
    return res.status(400).json({ success: false, message: "ဤအကောင့်ဖြင့် စာရင်းသွင်းပြီးသား ဖြစ်ပါသည်" });
  }

  const newUser = {
    id: Date.now(),
    fullName: String(fullName || identifier).trim(),
    phone: identifier,
    passwordHash: createSecureHash(password),
    address: String(address || "").trim(),
    role: "user",
    createdAt: new Date().toISOString(),
  };
  db.users.unshift(newUser);
  await writeDB(db);
  res.json({ success: true, user: { id: newUser.id, fullName: newUser.fullName, phone: newUser.phone, address: newUser.address, role: "user" } });
});

app.post("/api/users/login", (req, res) => {
  const { username, phone, email, password } = req.body;
  const identifier = String(username || phone || email || "").trim();
  const db = readDB();
  const u = db.users.find((x) => x.phone === identifier && (x.role === "user" || !x.role));
  if (!u || !verifySecureHash(password, u.passwordHash)) {
    return res.status(401).json({ success: false, message: "အကောင့် သို့မဟုတ် Password မှားယွင်းနေပါသည်" });
  }
  res.json({ success: true, user: { id: u.id, fullName: u.fullName, phone: u.phone, address: u.address, role: "user" } });
});

app.post("/api/users/update", async (req, res) => {
  const { id, fullName, address } = req.body;
  const db = readDB();
  const u = db.users.find((x) => Number(x.id) === Number(id));
  if (u) {
    if (fullName) u.fullName = fullName;
    if (address !== undefined) u.address = address;
    await writeDB(db);
  }
  res.json({ success: true });
});

app.post("/api/users/forgot-password", async (req, res) => {
  const { username, newPassword } = req.body;
  const db = readDB();
  const u = db.users.find((x) => x.phone === String(username || "").trim());
  if (!u) return res.status(404).json({ success: false, message: "အကောင့် မတွေ့ပါ" });
  if (newPassword) {
    u.passwordHash = createSecureHash(newPassword);
    await writeDB(db);
  }
  res.json({ success: true, message: "Password ပြောင်းလဲပြီးပါပြီ" });
});

app.post("/api/brokers/register", async (req, res) => {
  const { email, password, fullName, address } = req.body;
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (!isAuthorizedBrokerGmail(cleanEmail)) {
    return res.status(403).json({ success: false, message: "❌ Admin မှ ခွင့်ပြုထားသော ပွဲရုံ Gmail မဟုတ်ပါ!" });
  }
  const db = readDB();
  if (db.users.some((u) => u.phone === cleanEmail)) {
    return res.status(400).json({ success: false, message: "ဤ Gmail ဖြင့် အကောင့်ဖွင့်ပြီးသား ဖြစ်ပါသည်" });
  }
  const newUser = {
    id: Date.now(),
    fullName: String(fullName || cleanEmail.split("@")[0]).trim(),
    phone: cleanEmail,
    passwordHash: createSecureHash(password),
    address: String(address || "").trim(),
    role: "broker",
    createdAt: new Date().toISOString(),
  };
  db.users.unshift(newUser);
  await writeDB(db);
  res.json({ success: true, user: { id: newUser.id, fullName: newUser.fullName, email: newUser.phone, address: newUser.address, role: "broker", provider: "local" } });
});

app.post("/api/brokers/login", (req, res) => {
  const { email, password } = req.body;
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (!isAuthorizedBrokerGmail(cleanEmail)) {
    return res.status(403).json({ success: false, message: "❌ ခွင့်ပြုထားသော ပွဲရုံ Gmail မဟုတ်ပါ!" });
  }
  const db = readDB();
  const u = db.users.find((x) => x.phone === cleanEmail && x.role === "broker");
  if (!u || !verifySecureHash(password, u.passwordHash)) {
    return res.status(401).json({ success: false, message: "Gmail သို့မဟုတ် Password မှားယွင်းနေပါသည်" });
  }
  res.json({ success: true, user: { id: u.id, fullName: u.fullName, email: u.phone, address: u.address, role: "broker", provider: "local" } });
});

app.post("/api/accountants/register", async (req, res) => {
  const { email, password, fullName, address } = req.body;
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (!isAuthorizedAccountantGmail(cleanEmail)) {
    return res.status(403).json({ success: false, message: "❌ Admin မှ ခွင့်ပြုထားသော စာရင်းကိုင် Gmail မဟုတ်ပါ!" });
  }
  const db = readDB();
  if (db.users.some((u) => u.phone === cleanEmail)) {
    return res.status(400).json({ success: false, message: "ဤစာရင်းကိုင် Gmail ဖြင့် အကောင့်ဖွင့်ပြီးသား ဖြစ်ပါသည်" });
  }
  const newUser = {
    id: Date.now(),
    fullName: String(fullName || cleanEmail.split("@")[0]).trim(),
    phone: cleanEmail,
    passwordHash: createSecureHash(password),
    address: String(address || "").trim(),
    role: "accountant",
    createdAt: new Date().toISOString(),
  };
  db.users.unshift(newUser);
  await writeDB(db);
  res.json({ success: true, user: { id: newUser.id, fullName: newUser.fullName, email: newUser.phone, address: newUser.address, role: "accountant", provider: "local" } });
});

app.post("/api/accountants/login", (req, res) => {
  const { email, password } = req.body;
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (!isAuthorizedAccountantGmail(cleanEmail)) {
    return res.status(403).json({ success: false, message: "❌ ခွင့်ပြုထားသော စာရင်းကိုင် Gmail မဟုတ်ပါ!" });
  }
  const db = readDB();
  const u = db.users.find((x) => x.phone === cleanEmail && x.role === "accountant");
  if (!u || !verifySecureHash(password, u.passwordHash)) {
    return res.status(401).json({ success: false, message: "Gmail သို့မဟုတ် Password မှားယွင်းနေပါသည်" });
  }
  res.json({ success: true, user: { id: u.id, fullName: u.fullName, email: u.phone, address: u.address, role: "accountant", provider: "local" } });
});

app.post("/api/admin/users/list", (req, res) => {
  const { password } = req.body;
  if (password !== ADMIN_PASSWORD) return res.status(401).json({ success: false, message: "ခွင့်ပြုချက် မရှိပါ" });
  const db = readDB();
  const formatted = db.users.map((u) => ({
    id: u.id,
    fullName: u.fullName || "-",
    account: u.phone || "-",
    address: u.address || "-",
    role: u.role || "user",
    createdAt: u.createdAt || null,
  }));
  res.json({ success: true, users: formatted });
});

app.post("/api/admin/users/delete", async (req, res) => {
  const { id, password } = req.body;
  if (password !== ADMIN_PASSWORD) return res.status(401).json({ success: false, message: "ခွင့်ပြုချက် မရှိပါ" });
  const db = readDB();
  db.users = db.users.filter((u) => Number(u.id) !== Number(id));
  await writeDB(db);
  res.json({ success: true });
});

const PORT = process.env.PORT || 5000;
initMongo().then(() => {
  app.listen(PORT, () => {
    console.log(`Backend API is running on port ${PORT} with MongoDB Atlas`);
  });
});

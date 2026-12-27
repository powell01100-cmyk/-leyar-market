const express = require("express");
const cors = require("cors");
const crypto = require("crypto");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/uploads", express.static(path.join(__dirname, "public", "uploads")));

const ADMIN_PASSWORD = "admin969024";

// JSON Database စနစ် (SQL Server အစား Render ပေါ်တွင် တိုက်ရိုက်သိမ်းဆည်းရန်)
const dbFile = path.join(__dirname, "database.json");
const shopInfoFile = path.join(__dirname, "shop-info.json");

const defaultData = {
  ticker: [
    {
      id: 1,
      name: { en: "Black Sesame", my: "နှမ်းနက်" },
      buyPrice: 9800,
      buyChange: 1.2,
      sellPrice: 9900,
      sellChange: 1.2,
      price: 9900,
      unit: "တစ်ပိဿာ",
      change: 1.2,
    },
    {
      id: 2,
      name: { en: "White Sesame", my: "နှမ်းဖြူ" },
      buyPrice: 8900,
      buyChange: 0.8,
      sellPrice: 9000,
      sellChange: 0.8,
      price: 9000,
      unit: "တစ်ပိဿာ",
      change: 0.8,
    },
    {
      id: 3,
      name: { en: "Pigeon Pea", my: "ပဲစဉ်းငုံ" },
      buyPrice: 3100,
      buyChange: 1.4,
      sellPrice: 3200,
      sellChange: 1.4,
      price: 3200,
      unit: "တစ်ပိဿာ",
      change: 1.4,
    },
    {
      id: 4,
      name: { en: "Groundnut", my: "မြေပဲ" },
      buyPrice: 48000,
      buyChange: 2.1,
      sellPrice: 49000,
      sellChange: 2.1,
      price: 49000,
      unit: "တစ်တင်း",
      change: 2.1,
    },
    {
      id: 5,
      name: { en: "Onion", my: "ကြက်သွန်နီ" },
      buyPrice: 1500,
      buyChange: 2.5,
      sellPrice: 1600,
      sellChange: 2.5,
      price: 1600,
      unit: "တစ်ပိဿာ",
      change: 2.5,
    },
    {
      id: 6,
      name: { en: "Green Gram", my: "ပဲတီစိမ်း" },
      buyPrice: 4200,
      buyChange: 0.9,
      sellPrice: 4300,
      sellChange: 0.9,
      price: 4300,
      unit: "တစ်ပိဿာ",
      change: 0.9,
    },
  ],
  listings: [],
  products: [
    {
      dbId: 1,
      id: "p1",
      name: { en: "Urea Fertilizer", my: "ယူရီးယား ဓာတ်မြေဩဇာ" },
      category: "fertilizer",
      price: 85000,
      previousPrice: 82000,
      change: 3.7,
      unit: { en: "1 Bag (50kg)", my: "တစ်အိတ် (၅၀ ကီလို)" },
      image: "/crop_medicine/urea.jpg",
      inStock: true,
    },
    {
      dbId: 2,
      id: "p2",
      name: { en: "NPK Compound", my: "ကွန်ပေါင်း ဓာတ်မြေဩဇာ" },
      category: "fertilizer",
      price: 95000,
      previousPrice: 95000,
      change: 0,
      unit: { en: "1 Bag (50kg)", my: "တစ်အိတ် (၅၀ ကီလို)" },
      image: "/crop_medicine/urea.jpg",
      inStock: true,
    },
  ],
  orders: [],
  users: [],
};

function readDB() {
  try {
    if (fs.existsSync(dbFile)) {
      const parsed = JSON.parse(fs.readFileSync(dbFile, "utf8"));
      return {
        ticker: Array.isArray(parsed.ticker)
          ? parsed.ticker
          : defaultData.ticker,
        listings: Array.isArray(parsed.listings) ? parsed.listings : [],
        products: Array.isArray(parsed.products)
          ? parsed.products
          : defaultData.products,
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
        users: Array.isArray(parsed.users) ? parsed.users : [],
      };
    }
  } catch (e) {
    console.error("DB Read Error:", e);
  }
  writeDB(defaultData);
  return JSON.parse(JSON.stringify(defaultData));
}

function writeDB(data) {
  fs.writeFileSync(dbFile, JSON.stringify(data, null, 2), "utf8");
}

function readShopInfo() {
  try {
    if (fs.existsSync(shopInfoFile)) {
      return JSON.parse(fs.readFileSync(shopInfoFile, "utf8"));
    }
  } catch {}
  return {
    branches: [],
    loginBg: "/crop/seasame-black.jpg",
    loginLogo: "",
    allowedBrokers: ["broker@gmail.com"],
    allowedAccountants: ["accountant@gmail.com"],
    paymentAccounts: [],
  };
}

function writeShopInfo(data) {
  fs.writeFileSync(shopInfoFile, JSON.stringify(data, null, 2), "utf8");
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
  return crypto.timingSafeEqual(
    Buffer.from(key, "hex"),
    Buffer.from(derived, "hex"),
  );
}

function isAuthorizedBrokerGmail(email) {
  const cleanEmail = String(email || "")
    .trim()
    .toLowerCase();
  const info = readShopInfo();
  const list = Array.isArray(info.allowedBrokers)
    ? info.allowedBrokers
    : ["broker@gmail.com"];
  return list.map((e) => String(e).trim().toLowerCase()).includes(cleanEmail);
}

function isAuthorizedAccountantGmail(email) {
  const cleanEmail = String(email || "")
    .trim()
    .toLowerCase();
  const info = readShopInfo();
  const list = Array.isArray(info.allowedAccountants)
    ? info.allowedAccountants
    : ["accountant@gmail.com"];
  return list.map((e) => String(e).trim().toLowerCase()).includes(cleanEmail);
}

// ၀။ Admin Login
app.post("/api/admin/login", (req, res) => {
  const { password } = req.body;
  if (password === ADMIN_PASSWORD) return res.json({ success: true });
  return res
    .status(401)
    .json({ success: false, message: "Password မှားယွင်းနေပါသည်!" });
});

// ၁။ ဈေးနှုန်း Ticker
app.get("/api/ticker", (req, res) => {
  const db = readDB();
  res.json(db.ticker);
});

// ၂။ ဈေးနှုန်း Ticker ပြင်ဆင်ရန် (Admin)
app.post("/api/ticker/update", (req, res) => {
  const { id, newBuyPrice, newSellPrice, password } = req.body;
  if (password !== ADMIN_PASSWORD) {
    return res
      .status(401)
      .json({ success: false, message: "You are not allowed" });
  }
  const db = readDB();
  const item = db.ticker.find((t) => Number(t.id) === Number(id));
  if (item) {
    const oldSell = Number(item.sellPrice || item.price || 1);
    const nextSell = Number(newSellPrice);
    const change =
      oldSell > 0
        ? Number((((nextSell - oldSell) / oldSell) * 100).toFixed(1))
        : 0;
    item.buyPrice = Number(newBuyPrice);
    item.sellPrice = nextSell;
    item.price = nextSell;
    item.buyChange = change;
    item.sellChange = change;
    item.change = change;
    writeDB(db);
  }
  res.json({ success: true, message: "Prices updated successfully!" });
});

// Broker မှ နေ့စဉ်ပေါက်ဈေး ပြင်ဆင်ရန်
app.post("/api/ticker/broker-update", (req, res) => {
  const { id, newBuyPrice, newSellPrice, brokerEmail } = req.body;
  if (!isAuthorizedBrokerGmail(brokerEmail)) {
    return res
      .status(403)
      .json({
        success: false,
        message: "❌ ခွင့်ပြုထားသော ပွဲရုံ Gmail မဟုတ်ပါ",
      });
  }
  const db = readDB();
  const item = db.ticker.find((t) => Number(t.id) === Number(id));
  if (item) {
    const oldSell = Number(item.sellPrice || item.price || 1);
    const nextSell = Number(newSellPrice);
    const change =
      oldSell > 0
        ? Number((((nextSell - oldSell) / oldSell) * 100).toFixed(1))
        : 0;
    item.buyPrice = Number(newBuyPrice);
    item.sellPrice = nextSell;
    item.price = nextSell;
    item.buyChange = change;
    item.sellChange = change;
    item.change = change;
    writeDB(db);
  }
  res.json({ success: true });
});

// ၄။ သီးနှံရောင်းချမှုစာရင်း (Listings) လှမ်းယူရန်
app.get("/api/listings", (req, res) => {
  const showAll = req.query.all === "1";
  const db = readDB();
  const list = showAll
    ? db.listings
    : db.listings.filter((l) => l.status === "active");
  res.json(list);
});

// ၅။ သီးနှံအသစ် ရောင်းရန်တင်ခြင်း
app.post("/api/listings", (req, res) => {
  const { crop, title, price, qty, unit, location, seller, phone, image } =
    req.body;
  const db = readDB();
  const newId = String(Date.now());
  const newItem = {
    id: newId,
    crop: crop || "other",
    title: title?.en
      ? { en: title.en, my: title.my || title.en }
      : title || { en: crop, my: crop },
    price: Number(price || 0),
    qty: Number(qty || 0),
    unit: unit || "တစ်ပိဿာ",
    location:
      typeof location === "object"
        ? location
        : { en: location || "", my: location || "" },
    seller:
      typeof seller === "object"
        ? seller
        : { en: seller || "", my: seller || "" },
    phone: String(phone || ""),
    status: "active",
    image: image || "",
    date: new Date().toISOString().split("T")[0],
  };
  db.listings.unshift(newItem);
  writeDB(db);
  res.json({ success: true, id: newId });
});

// ၆။ Listing အခြေအနေ ပြောင်းရန်
app.post("/api/listings/status", (req, res) => {
  const { id, status, password, phone } = req.body;
  const nextStatus = status === "sold" ? "sold" : "active";
  const db = readDB();
  const item = db.listings.find((l) => String(l.id) === String(id));
  if (!item)
    return res.status(404).json({ success: false, message: "စာရင်းမတွေ့ပါ" });

  let isAllowed = password === ADMIN_PASSWORD;
  if (!isAllowed && phone) {
    const normalize = (p) =>
      String(p || "")
        .replace(/\s+/g, "")
        .replace(/^\+95/, "0");
    if (normalize(item.phone) === normalize(phone)) isAllowed = true;
  }
  if (!isAllowed)
    return res
      .status(401)
      .json({ success: false, message: "ခွင့်ပြုချက် မရှိပါ" });

  item.status = nextStatus;
  writeDB(db);
  res.json({ success: true });
});

// ၇။ Listing ဖျက်ရန်
app.post("/api/listings/delete", (req, res) => {
  const { id, password } = req.body;
  if (password !== ADMIN_PASSWORD)
    return res.status(401).json({ success: false, message: "Not allowed" });
  const db = readDB();
  db.listings = db.listings.filter((l) => String(l.id) !== String(id));
  writeDB(db);
  res.json({ success: true });
});

// ၂၀။ Listing ပြင်ဆင်ရန်
app.post("/api/listings/edit", (req, res) => {
  const {
    id,
    titleMy,
    titleEn,
    price,
    qty,
    unit,
    locationMy,
    sellerMy,
    phone,
    imagePath,
    password,
  } = req.body;
  if (password !== ADMIN_PASSWORD)
    return res
      .status(401)
      .json({ success: false, message: "ခွင့်ပြုချက် မရှိပါ" });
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
    writeDB(db);
  }
  res.json({ success: true });
});

// ၈။ Products စာရင်း လှမ်းယူရန်
app.get("/api/products", (req, res) => {
  const db = readDB();
  res.json(db.products);
});

// ၉။ Product Update
app.post("/api/products/update", (req, res) => {
  const { dbId, newPrice, inStock, password } = req.body;
  if (password !== ADMIN_PASSWORD)
    return res.status(401).json({ success: false, message: "Not allowed" });
  const db = readDB();
  const p = db.products.find((x) => Number(x.dbId) === Number(dbId));
  if (p) {
    if (Number(p.price) !== Number(newPrice)) p.previousPrice = Number(p.price);
    p.price = Number(newPrice);
    p.change =
      p.previousPrice > 0
        ? Number(
            (((p.price - p.previousPrice) / p.previousPrice) * 100).toFixed(1),
          )
        : 0;
    p.inStock = Boolean(inStock);
    writeDB(db);
  }
  res.json({ success: true });
});

// ၁၆။ Product အသစ်ထည့်ရန်
app.post("/api/products/add", (req, res) => {
  const {
    nameMy,
    nameEn,
    category,
    price,
    unitMy,
    unitEn,
    imagePath,
    password,
  } = req.body;
  if (password !== ADMIN_PASSWORD)
    return res
      .status(401)
      .json({ success: false, message: "ခွင့်ပြုချက် မရှိပါ" });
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
  writeDB(db);
  res.json({ success: true });
});

// ၁၈။ Product အပြည့်အစုံ ပြင်ရန်
app.post("/api/products/edit-full", (req, res) => {
  const {
    dbId,
    id,
    nameMy,
    nameEn,
    price,
    unitMy,
    unitEn,
    imagePath,
    inStock,
    password,
  } = req.body;
  if (password !== ADMIN_PASSWORD)
    return res
      .status(401)
      .json({ success: false, message: "ခွင့်ပြုချက် မရှိပါ" });
  const db = readDB();
  const p = db.products.find(
    (x) => Number(x.dbId) === Number(dbId) || String(x.id) === String(id),
  );
  if (p) {
    p.name = { en: nameEn || nameMy, my: nameMy };
    if (Number(p.price) !== Number(price)) p.previousPrice = Number(p.price);
    p.price = Number(price);
    p.unit = { en: unitEn || unitMy, my: unitMy };
    if (imagePath) p.image = imagePath;
    p.inStock = Boolean(inStock);
    writeDB(db);
  }
  res.json({ success: true });
});

// ၁၉။ Product ဖျက်ရန်
app.post("/api/products/delete", (req, res) => {
  const { dbId, id, password } = req.body;
  if (password !== ADMIN_PASSWORD)
    return res
      .status(401)
      .json({ success: false, message: "ခွင့်ပြုချက် မရှိပါ" });
  const db = readDB();
  db.products = db.products.filter(
    (x) => Number(x.dbId) !== Number(dbId) && String(x.id) !== String(id),
  );
  writeDB(db);
  res.json({ success: true });
});

// ၁၀။ အော်ဒါမှာယူခြင်း
app.post("/api/orders", (req, res) => {
  const {
    customerName,
    phone,
    address,
    items,
    orderChannel,
    paymentMethod,
    transactionId,
    paymentSlipUrl,
  } = req.body;
  const channel = orderChannel === "POS" ? "POS" : "ONLINE";
  const payMethod = String(
    paymentMethod || (channel === "POS" ? "CASH" : "COD"),
  ).toUpperCase();
  if (!Array.isArray(items) || items.length === 0) {
    return res
      .status(400)
      .json({ success: false, message: "ခြင်းတောင်းထဲတွင် ပစ္စည်းမရှိပါ" });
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

  const isDigitalPay = ["KPAY", "WAVEPAY", "AYAPAY", "CBPAY"].includes(
    payMethod,
  );
  const newId = db.orders.length + 1;
  const slipNo = `ORD-${String(newId).padStart(4, "0")}`;
  const initialPayStatus =
    channel === "POS"
      ? "verified"
      : isDigitalPay
        ? "pending_verify"
        : "cod_unpaid";

  const orderObj = {
    id: newId,
    slipNo,
    customerName: String(
      customerName || (channel === "POS" ? "ဆိုင်တွင်းဝယ်သူ (Walk-in)" : ""),
    ).trim(),
    phone: String(phone || "-").trim(),
    address: String(
      address || (channel === "POS" ? "ဆိုင်ကောင်တာ (In-Store POS)" : ""),
    ).trim(),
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
  writeDB(db);
  res.json({ success: true, orderId: newId, ...orderObj });
});

// ၁၁။ အော်ဒါစာရင်း (Admin)
app.post("/api/orders/list", (req, res) => {
  const { password } = req.body;
  if (password !== ADMIN_PASSWORD)
    return res.status(401).json({ success: false, message: "Not allowed" });
  const db = readDB();
  res.json(db.orders);
});

app.post("/api/orders/verify-payment", (req, res) => {
  const { id, paymentStatus, password } = req.body;
  if (password !== ADMIN_PASSWORD)
    return res
      .status(401)
      .json({ success: false, message: "ခွင့်ပြုချက် မရှိပါ" });
  const db = readDB();
  const o = db.orders.find((x) => Number(x.id) === Number(id));
  if (o) {
    o.paymentStatus = paymentStatus === "verified" ? "verified" : "rejected";
    writeDB(db);
  }
  res.json({ success: true });
});

app.post("/api/orders/status", (req, res) => {
  const { id, status, password } = req.body;
  if (password !== ADMIN_PASSWORD)
    return res
      .status(401)
      .json({ success: false, message: "ခွင့်ပြုချက် မရှိပါ" });
  const db = readDB();
  const o = db.orders.find((x) => Number(x.id) === Number(id));
  if (o) {
    o.status = status === "completed" ? "completed" : "pending";
    writeDB(db);
  }
  res.json({ success: true });
});

app.get("/api/orders/my", (req, res) => {
  const phone = String(req.query.phone || "").trim();
  if (!phone) return res.json([]);
  const db = readDB();
  res.json(db.orders.filter((o) => o.phone === phone));
});

// ၁၇။ Upload API
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

app.post("/api/upload", upload.single("image"), (req, res) => {
  if (!req.file)
    return res
      .status(400)
      .json({ success: false, message: "ပုံဖိုင် မတွေ့ပါ" });
  res.json({ success: true, imagePath: `/uploads/${req.file.filename}` });
});

// ၂၁။ Shop Info
app.get("/api/shop-info", (req, res) => res.json(readShopInfo()));
app.post("/api/shop-info/update", (req, res) => {
  const {
    branches,
    loginBg,
    loginLogo,
    allowedBrokers,
    allowedAccountants,
    paymentAccounts,
    password,
  } = req.body;
  if (password !== ADMIN_PASSWORD)
    return res
      .status(401)
      .json({ success: false, message: "ခွင့်ပြုချက် မရှိပါ" });
  const current = readShopInfo();
  const updated = {
    ...current,
    ...(branches !== undefined ? { branches } : {}),
    ...(loginBg !== undefined ? { loginBg } : {}),
    ...(loginLogo !== undefined ? { loginLogo } : {}),
    ...(allowedBrokers !== undefined ? { allowedBrokers } : {}),
    ...(allowedAccountants !== undefined ? { allowedAccountants } : {}),
    ...(paymentAccounts !== undefined ? { paymentAccounts } : {}),
  };
  writeShopInfo(updated);
  res.json({ success: true, shopInfo: updated });
});

// Users, Brokers & Accountants Register / Login / Update
app.post("/api/users/register", (req, res) => {
  const { fullName, username, phone, email, password, address } = req.body;
  const identifier = String(username || phone || email || "").trim();
  if (!identifier || !password)
    return res
      .status(400)
      .json({ success: false, message: "အချက်အလက် ပြည့်စုံစွာ ဖြည့်ပါ" });

  const db = readDB();
  if (db.users.some((u) => u.phone === identifier)) {
    return res
      .status(400)
      .json({
        success: false,
        message: "ဤအကောင့်ဖြင့် စာရင်းသွင်းပြီးသား ဖြစ်ပါသည်",
      });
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
  writeDB(db);
  res.json({
    success: true,
    user: {
      id: newUser.id,
      fullName: newUser.fullName,
      phone: newUser.phone,
      address: newUser.address,
      role: "user",
    },
  });
});

app.post("/api/users/login", (req, res) => {
  const { username, phone, email, password } = req.body;
  const identifier = String(username || phone || email || "").trim();
  const db = readDB();
  const u = db.users.find(
    (x) => x.phone === identifier && (x.role === "user" || !x.role),
  );
  if (!u || !verifySecureHash(password, u.passwordHash)) {
    return res
      .status(401)
      .json({
        success: false,
        message: "အကောင့် သို့မဟုတ် Password မှားယွင်းနေပါသည်",
      });
  }
  res.json({
    success: true,
    user: {
      id: u.id,
      fullName: u.fullName,
      phone: u.phone,
      address: u.address,
      role: "user",
    },
  });
});

app.post("/api/users/update", (req, res) => {
  const { id, fullName, address } = req.body;
  const db = readDB();
  const u = db.users.find((x) => Number(x.id) === Number(id));
  if (u) {
    if (fullName) u.fullName = fullName;
    if (address !== undefined) u.address = address;
    writeDB(db);
  }
  res.json({ success: true });
});

app.post("/api/users/forgot-password", (req, res) => {
  const { username, newPassword } = req.body;
  const db = readDB();
  const u = db.users.find((x) => x.phone === String(username || "").trim());
  if (!u)
    return res.status(404).json({ success: false, message: "အကောင့် မတွေ့ပါ" });
  if (newPassword) {
    u.passwordHash = createSecureHash(newPassword);
    writeDB(db);
  }
  res.json({ success: true, message: "Password ပြောင်းလဲပြီးပါပြီ" });
});

// Broker Register & Login
app.post("/api/brokers/register", (req, res) => {
  const { email, password, fullName, address } = req.body;
  const cleanEmail = String(email || "")
    .trim()
    .toLowerCase();
  if (!isAuthorizedBrokerGmail(cleanEmail)) {
    return res
      .status(403)
      .json({
        success: false,
        message: "❌ Admin မှ ခွင့်ပြုထားသော ပွဲရုံ Gmail မဟုတ်ပါ!",
      });
  }
  const db = readDB();
  if (db.users.some((u) => u.phone === cleanEmail)) {
    return res
      .status(400)
      .json({
        success: false,
        message: "ဤ Gmail ဖြင့် အကောင့်ဖွင့်ပြီးသား ဖြစ်ပါသည်",
      });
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
  writeDB(db);
  res.json({
    success: true,
    user: {
      id: newUser.id,
      fullName: newUser.fullName,
      email: newUser.phone,
      address: newUser.address,
      role: "broker",
      provider: "local",
    },
  });
});

app.post("/api/brokers/login", (req, res) => {
  const { email, password } = req.body;
  const cleanEmail = String(email || "")
    .trim()
    .toLowerCase();
  if (!isAuthorizedBrokerGmail(cleanEmail)) {
    return res
      .status(403)
      .json({
        success: false,
        message: "❌ ခွင့်ပြုထားသော ပွဲရုံ Gmail မဟုတ်ပါ!",
      });
  }
  const db = readDB();
  const u = db.users.find((x) => x.phone === cleanEmail && x.role === "broker");
  if (!u || !verifySecureHash(password, u.passwordHash)) {
    return res
      .status(401)
      .json({
        success: false,
        message: "Gmail သို့မဟုတ် Password မှားယွင်းနေပါသည်",
      });
  }
  res.json({
    success: true,
    user: {
      id: u.id,
      fullName: u.fullName,
      email: u.phone,
      address: u.address,
      role: "broker",
      provider: "local",
    },
  });
});

// Accountant Register & Login
app.post("/api/accountants/register", (req, res) => {
  const { email, password, fullName, address } = req.body;
  const cleanEmail = String(email || "")
    .trim()
    .toLowerCase();
  if (!isAuthorizedAccountantGmail(cleanEmail)) {
    return res
      .status(403)
      .json({
        success: false,
        message: "❌ Admin မှ ခွင့်ပြုထားသော စာရင်းကိုင် Gmail မဟုတ်ပါ!",
      });
  }
  const db = readDB();
  if (db.users.some((u) => u.phone === cleanEmail)) {
    return res
      .status(400)
      .json({
        success: false,
        message: "ဤစာရင်းကိုင် Gmail ဖြင့် အကောင့်ဖွင့်ပြီးသား ဖြစ်ပါသည်",
      });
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
  writeDB(db);
  res.json({
    success: true,
    user: {
      id: newUser.id,
      fullName: newUser.fullName,
      email: newUser.phone,
      address: newUser.address,
      role: "accountant",
      provider: "local",
    },
  });
});

app.post("/api/accountants/login", (req, res) => {
  const { email, password } = req.body;
  const cleanEmail = String(email || "")
    .trim()
    .toLowerCase();
  if (!isAuthorizedAccountantGmail(cleanEmail)) {
    return res
      .status(403)
      .json({
        success: false,
        message: "❌ ခွင့်ပြုထားသော စာရင်းကိုင် Gmail မဟုတ်ပါ!",
      });
  }
  const db = readDB();
  const u = db.users.find(
    (x) => x.phone === cleanEmail && x.role === "accountant",
  );
  if (!u || !verifySecureHash(password, u.passwordHash)) {
    return res
      .status(401)
      .json({
        success: false,
        message: "Gmail သို့မဟုတ် Password မှားယွင်းနေပါသည်",
      });
  }
  res.json({
    success: true,
    user: {
      id: u.id,
      fullName: u.fullName,
      email: u.phone,
      address: u.address,
      role: "accountant",
      provider: "local",
    },
  });
});

// Admin Users Management
app.post("/api/admin/users/list", (req, res) => {
  const { password } = req.body;
  if (password !== ADMIN_PASSWORD)
    return res
      .status(401)
      .json({ success: false, message: "ခွင့်ပြုချက် မရှိပါ" });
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

app.post("/api/admin/users/delete", (req, res) => {
  const { id, password } = req.body;
  if (password !== ADMIN_PASSWORD)
    return res
      .status(401)
      .json({ success: false, message: "ခွင့်ပြုချက် မရှိပါ" });
  const db = readDB();
  db.users = db.users.filter((u) => Number(u.id) !== Number(id));
  writeDB(db);
  res.json({ success: true });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Backend API is running on port ${PORT}`);
});

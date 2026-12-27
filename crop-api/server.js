const express = require("express");
const sql = require("mssql");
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


const dbConfig = {
  user: "sa",
  password: "789456",
  server: "POWELL",
  database: "CropExchangeDB",
  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
};

function hashPassword(password) {
  return crypto.createHash("sha256").update(String(password)).digest("hex");
}

// ၀။ Admin Login စစ်ဆေးရန် API
app.post("https://leyar-market-api.onrender.com
/api/
admin/login", (req, res) => {
  const { password } = req.body;
  if (password === ADMIN_PASSWORD) {
    return res.json({ success: true });
  }
  return res
    .status(401)
    .json({ success: false, message: "Password မှားယွင်းနေပါသည်!" });
});

// ၁။ ဈေးနှုန်း Ticker များ လှမ်းယူရန် API
app.get("https://leyar-market-api.onrender.com
/api/
ticker", async (req, res) => {
  try {
    let pool = await sql.connect(dbConfig);
    let result = await pool.request().execute("sp_GetMarketTicker");

    const formatted = result.recordset.map((item) => ({
      id: item.Id,
      name: { en: item.NameEn, my: item.NameMy },
      buyPrice: Number(item.buyPrice),
      buyChange: Number(item.buyChange),
      sellPrice: Number(item.sellPrice),
      sellChange: Number(item.sellChange),
      price: Number(item.price),
      unit: item.unit,
      change: Number(item.change),
    }));

    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ၂။ ဈေးနှုန်း Ticker ပြင်ဆင်ရန် API (Admin)
app.post("https://leyar-market-api.onrender.com
/api/
ticker/update", async (req, res) => {
  const { id, newBuyPrice, newSellPrice, password } = req.body;

  if (password !== ADMIN_PASSWORD) {
    return res
      .status(401)
      .json({ success: false, message: "Your are not allowed😡" });
  }

  try {
    let pool = await sql.connect(dbConfig);
    await pool
      .request()
      .input("Id", sql.Int, Number(id))
      .input("NewBuyPrice", sql.Decimal(18, 2), Number(newBuyPrice))
      .input("NewSellPrice", sql.Decimal(18, 2), Number(newSellPrice))
      .execute("sp_UpdateMarketPrice");

    res.json({ success: true, message: "Prices updated successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ၄။ သီးနှံရောင်းချမှုစာရင်း (Listings) လှမ်းယူရန် API
app.get("https://leyar-market-api.onrender.com
/api/
listings", async (req, res) => {
  const showAll = req.query.all === "1";
  try {
    let pool = await sql.connect(dbConfig);
    await pool.request().query(`
      IF COL_LENGTH('Listings', 'ImageUrl') IS NULL
      ALTER TABLE Listings ADD ImageUrl NVARCHAR(255) NULL;
    `);
    let result = await pool
      .request()
      .query(
        showAll
          ? "SELECT * FROM Listings ORDER BY CreatedAt DESC, Id DESC"
          : "SELECT * FROM Listings WHERE Status = 'active' ORDER BY CreatedAt DESC, Id DESC",
      );

    const formatted = result.recordset.map((item) => ({
      id: String(item.Id),
      crop: item.CropId,
      title: item.TitleEn
        ? { en: item.TitleEn, my: item.TitleMy || item.TitleEn }
        : undefined,
      price: item.Price,
      qty: item.Qty,
      unit: item.Unit,
      location: { en: item.LocationEn, my: item.LocationMy },
      seller: { en: item.SellerEn, my: item.SellerMy },
      phone: item.Phone,
      status: item.Status || "active",
      image: item.ImageUrl || "",
      date: item.CreatedAt
        ? new Date(item.CreatedAt).toISOString().split("T")[0]
        : "",
    }));

    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ၅။ တောင်သူများ သီးနှံအသစ် ရောင်းရန်တင်ခြင်း API
// Listing အသစ် တင်ရန် (ပုံလမ်းကြောင်း ImageUrl ပါ တစ်ခါတည်း သိမ်းပေးသည်)
app.post("https://leyar-market-api.onrender.com
/api/
listings", async (req, res) => {
  const { crop, title, price, qty, unit, location, seller, phone, image } = req.body;
  try {
    let pool = await sql.connect(dbConfig);
    await pool.request().query(`
      IF COL_LENGTH('Listings', 'ImageUrl') IS NULL
      ALTER TABLE Listings ADD ImageUrl NVARCHAR(255) NULL;
    `);
    let result = await pool
      .request()
      .input("CropId", sql.VarChar(50), crop)
      .input("TitleEn", sql.NVarChar(150), title?.en || null)
      .input("TitleMy", sql.NVarChar(150), title?.my || null)
      .input("Price", sql.Decimal(18, 2), price)
      .input("Qty", sql.Decimal(18, 2), qty)
      .input("Unit", sql.VarChar(50), unit)
      .input("LocationEn", sql.NVarChar(100), location?.en || location)
      .input("LocationMy", sql.NVarChar(100), location?.my || location)
      .input("SellerEn", sql.NVarChar(100), seller?.en || seller)
      .input("SellerMy", sql.NVarChar(100), seller?.my || seller)
      .input("Phone", sql.VarChar(50), phone)
      .input("ImageUrl", sql.NVarChar(255), image || null).query(`
        INSERT INTO Listings (CropId, TitleEn, TitleMy, Price, Qty, Unit, LocationEn, LocationMy, SellerEn, SellerMy, Phone, ImageUrl)
        OUTPUT INSERTED.Id
        VALUES (@CropId, @TitleEn, @TitleMy, @Price, @Qty, @Unit, @LocationEn, @LocationMy, @SellerEn, @SellerMy, @Phone, @ImageUrl)
      `);

    res.json({ success: true, id: String(result.recordset[0].Id) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});


// ၆။ Listing အခြေအနေ (active <-> sold) ပြောင်းရန် API (Admin)
// ၆။ Listing အခြေအနေ (active <-> sold) ပြောင်းရန် API (Admin နှင့် ပိုင်ရှင်တောင်သူ)
app.post("https://leyar-market-api.onrender.com
/api/
listings/status", async (req, res) => {
  const { id, status, password, phone } = req.body;
  const nextStatus = status === "sold" ? "sold" : "active";

  try {
    let pool = await sql.connect(dbConfig);

    // Admin ဟုတ်မဟုတ် စစ်ဆေးခြင်း
    let isAllowed = password === ADMIN_PASSWORD;

    // Admin မဟုတ်ပါက စာရင်းတင်ထားသည့် ပိုင်ရှင်ဖုန်းနံပါတ် ဟုတ်မဟုတ် စစ်ဆေးခြင်း
    if (!isAllowed && phone) {
      const checkRes = await pool
        .request()
        .input("Id", sql.Int, Number(id))
        .query("SELECT Phone FROM Listings WHERE Id = @Id");

      if (checkRes.recordset.length > 0) {
        const normalize = (p) => String(p || "").replace(/\s+/g, "").replace(/^\+95/, "0");
        if (normalize(checkRes.recordset[0].Phone) === normalize(phone)) {
          isAllowed = true;
        }
      }
    }

    if (!isAllowed) {
      return res
        .status(401)
        .json({ success: false, message: "ခွင့်ပြုချက် မရှိပါ (Not allowed)" });
    }

    await pool
      .request()
      .input("Id", sql.Int, Number(id))
      .input("Status", sql.VarChar(20), nextStatus)
      .query("UPDATE Listings SET Status = @Status WHERE Id = @Id");

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ၇။ Listing ဖျက်ရန် API (Admin)
app.post("https://leyar-market-api.onrender.com
/api/
listings/delete", async (req, res) => {
  const { id, password } = req.body;
  if (password !== ADMIN_PASSWORD) {
    return res
      .status(401)
      .json({ success: false, message: "Your are not allowed😡" });
  }
  try {
    let pool = await sql.connect(dbConfig);
    await pool
      .request()
      .input("Id", sql.Int, Number(id))
      .query("DELETE FROM Listings WHERE Id = @Id");

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ၈။ ဆေးနှင့် ကိရိယာ (Products) စာရင်း လှမ်းယူရန် API
app.get("https://leyar-market-api.onrender.com
/api/
products", async (req, res) => {
  try {
    let pool = await sql.connect(dbConfig);
    let result = await pool
      .request()
      .query("SELECT * FROM Products ORDER BY Id");

    const formatted = result.recordset.map((item) => {
      const prev = Number(item.PreviousPrice || 0);
      const curr = Number(item.CurrentPrice || 0);
      const change =
        prev > 0 ? Number((((curr - prev) / prev) * 100).toFixed(1)) : 0;
      return {
        dbId: item.Id,
        id: item.ProductCode,
        name: { en: item.NameEn, my: item.NameMy },
        category: item.Category,
        price: curr,
        previousPrice: prev,
        change,
        unit: { en: item.UnitEn, my: item.UnitMy },
        image: item.ImagePath,
        inStock: Boolean(item.InStock),
      };
    });

    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ၉။ ဆေးနှင့် ကိရိယာ (Products) ဈေးနှုန်းနှင့် InStock ပြင်ဆင်ရန် API (Admin)
app.post("https://leyar-market-api.onrender.com
/api/
products/update", async (req, res) => {
  const { dbId, newPrice, inStock, password } = req.body;
  if (password !== ADMIN_PASSWORD) {
    return res
      .status(401)
      .json({ success: false, message: "Your are not allowed😡" });
  }
  try {
    let pool = await sql.connect(dbConfig);
    await pool
      .request()
      .input("Id", sql.Int, Number(dbId))
      .input("NewPrice", sql.Decimal(18, 2), Number(newPrice))
      .input("InStock", sql.Bit, inStock ? 1 : 0).query(`
        UPDATE Products
        SET
          PreviousPrice = CASE WHEN CurrentPrice <> @NewPrice THEN CurrentPrice ELSE PreviousPrice END,
          CurrentPrice = @NewPrice,
          InStock = @InStock,
          UpdatedAt = GETDATE()
        WHERE Id = @Id
      `);

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});
// ၁၀။ တောင်သူများ Online မှ အော်ဒါမှာယူခြင်း (KPay/WavePay/COD) & ဆိုင်တွင်း POS အရောင်း သိမ်းဆည်းခြင်း API
app.post("https://leyar-market-api.onrender.com
/api/
orders", async (req, res) => {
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
  const payMethod = String(paymentMethod || (channel === "POS" ? "CASH" : "COD")).toUpperCase();

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ success: false, message: "ခြင်းတောင်းထဲတွင် ပစ္စည်းမရှိပါ" });
  }
  if (channel === "ONLINE" && (!customerName || !phone || !address)) {
    return res.status(400).json({ success: false, message: "အမည်၊ ဖုန်းနံပါတ်နှင့် လိပ်စာ ပြည့်စုံစွာ ဖြည့်ပါ" });
  }

  // Digital Pay (KBZPay, WavePay, AYA Pay, CB Pay) ရွေးထားပါက ပြေစာပုံ သို့မဟုတ် Transaction ID စစ်ဆေးခြင်း
  const isDigitalPay = ["KPAY", "WAVEPAY", "AYAPAY", "CBPAY"].includes(payMethod);
  if (channel === "ONLINE" && isDigitalPay && !paymentSlipUrl && !transactionId) {
    return res.status(400).json({
      success: false,
      message: "ငွေလွှဲပြေစာ (Screenshot) သို့မဟုတ် လုပ်ငန်းစဉ်နံပါတ် (Transaction ID) ထည့်သွင်းပါ",
    });
  }

  try {
    let pool = await sql.connect(dbConfig);
    await pool.request().query(`
      IF COL_LENGTH('Orders', 'OrderChannel') IS NULL ALTER TABLE Orders ADD OrderChannel VARCHAR(20) DEFAULT 'ONLINE';
      IF COL_LENGTH('Orders', 'PaymentMethod') IS NULL ALTER TABLE Orders ADD PaymentMethod VARCHAR(30) DEFAULT 'COD';
      IF COL_LENGTH('Orders', 'TransactionId') IS NULL ALTER TABLE Orders ADD TransactionId VARCHAR(100) NULL;
      IF COL_LENGTH('Orders', 'PaymentSlipUrl') IS NULL ALTER TABLE Orders ADD PaymentSlipUrl NVARCHAR(255) NULL;
      IF COL_LENGTH('Orders', 'PaymentStatus') IS NULL ALTER TABLE Orders ADD PaymentStatus VARCHAR(30) DEFAULT 'unpaid';
    `);

    // Database ထဲမှ လက်ရှိဈေးနှုန်းအမှန်များကို ပြန်တိုက်စစ်တွက်ချက်ခြင်း
    const prodRes = await pool.request().query("SELECT ProductCode, NameMy, NameEn, CurrentPrice, UnitMy FROM Products");
    const dbProducts = prodRes.recordset;

    let verifiedTotal = 0;
    const verifiedItems = items.map((item) => {
      const found = dbProducts.find((p) => p.ProductCode === item.id);
      const unitPrice = found ? Number(found.CurrentPrice) : Number(item.price || 0);
      const qty = Math.max(1, Number(item.qty || 1));
      const subtotal = unitPrice * qty;
      verifiedTotal += subtotal;

      return {
        id: item.id,
        name: found ? found.NameMy : item.name || item.nameMy,
        nameMy: found ? found.NameMy : item.nameMy || item.name,
        nameEn: found ? found.NameEn : item.nameEn || item.name,
        unit: found ? found.UnitMy : item.unit || "",
        price: unitPrice,
        qty,
        subtotal,
      };
    });

    const finalName = String(customerName || (channel === "POS" ? "ဆိုင်တွင်းဝယ်သူ (Walk-in)" : "")).trim();
    const finalPhone = String(phone || "-").trim();
    const finalAddress = String(address || (channel === "POS" ? "ဆိုင်ကောင်တာ (In-Store POS)" : "")).trim();
    const initialPayStatus = channel === "POS" ? "verified" : isDigitalPay ? "pending_verify" : "cod_unpaid";

    let result = await pool
      .request()
      .input("CustomerName", sql.NVarChar(100), finalName)
      .input("Phone", sql.VarChar(50), finalPhone)
      .input("Address", sql.NVarChar(255), finalAddress)
      .input("ItemsJson", sql.NVarChar(sql.MAX), JSON.stringify(verifiedItems))
      .input("TotalAmount", sql.Decimal(18, 2), verifiedTotal)
      .input("OrderChannel", sql.VarChar(20), channel)
      .input("PaymentMethod", sql.VarChar(30), payMethod)
      .input("TransactionId", sql.VarChar(100), String(transactionId || "").trim() || null)
      .input("PaymentSlipUrl", sql.NVarChar(255), String(paymentSlipUrl || "").trim() || null)
      .input("PaymentStatus", sql.VarChar(30), initialPayStatus).query(`
        INSERT INTO Orders (CustomerName, Phone, Address, ItemsJson, TotalAmount, OrderChannel, PaymentMethod, TransactionId, PaymentSlipUrl, PaymentStatus)
        OUTPUT INSERTED.Id, INSERTED.CreatedAt
        VALUES (@CustomerName, @Phone, @Address, @ItemsJson, @TotalAmount, @OrderChannel, @PaymentMethod, @TransactionId, @PaymentSlipUrl, @PaymentStatus)
      `);

    const inserted = result.recordset[0];
    const slipNo = `ORD-${String(inserted.Id).padStart(4, "0")}`;

    res.json({
      success: true,
      orderId: inserted.Id,
      slipNo,
      createdAt: inserted.CreatedAt,
      customerName: finalName,
      phone: finalPhone,
      address: finalAddress,
      orderChannel: channel,
      paymentMethod: payMethod,
      transactionId: transactionId || "",
      paymentSlipUrl: paymentSlipUrl || "",
      paymentStatus: initialPayStatus,
      items: verifiedItems,
      totalAmount: verifiedTotal,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ၁၁။ အော်ဒါစာရင်း အားလုံး ကြည့်ရှုရန် API (Admin)
app.post("https://leyar-market-api.onrender.com
/api/
orders/list", async (req, res) => {
  const { password } = req.body;
  if (password !== ADMIN_PASSWORD) {
    return res.status(401).json({ success: false, message: "Your are not allowed😡" });
  }
  try {
    let pool = await sql.connect(dbConfig);
    let result = await pool.request().query("SELECT * FROM Orders ORDER BY CreatedAt DESC, Id DESC");

    const formatted = result.recordset.map((o) => ({
      id: o.Id,
      slipNo: `ORD-${String(o.Id).padStart(4, "0")}`,
      customerName: o.CustomerName,
      phone: o.Phone,
      address: o.Address,
      orderChannel: o.OrderChannel || "ONLINE",
      paymentMethod: o.PaymentMethod || "COD",
      transactionId: o.TransactionId || "",
      paymentSlipUrl: o.PaymentSlipUrl || "",
      paymentStatus: o.PaymentStatus || "cod_unpaid",
      items: JSON.parse(o.ItemsJson || "[]"),
      totalAmount: Number(o.TotalAmount),
      status: o.Status,
      createdAt: o.CreatedAt,
    }));

    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ၁၁ (ခ)။ Admin မှ ငွေပေးချေမှု ပြေစာ (KPay/WavePay) ကို စစ်ဆေးပြီး အတည်ပြုရန် API
app.post("https://leyar-market-api.onrender.com
/api/
orders/verify-payment", async (req, res) => {
  const { id, paymentStatus, password } = req.body;
  if (password !== ADMIN_PASSWORD) {
    return res.status(401).json({ success: false, message: "ခွင့်ပြုချက် မရှိပါ" });
  }
  const nextPayStatus = paymentStatus === "verified" ? "verified" : "rejected";
  try {
    let pool = await sql.connect(dbConfig);
    await pool
      .request()
      .input("Id", sql.Int, Number(id))
      .input("PaymentStatus", sql.VarChar(30), nextPayStatus)
      .query("UPDATE Orders SET PaymentStatus = @PaymentStatus WHERE Id = @Id");

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
});


// ၁၁။ အော်ဒါစာရင်း အားလုံး ကြည့်ရှုရန် API (Admin)
app.post("https://leyar-market-api.onrender.com
/api/
orders/list", async (req, res) => {
  const { password } = req.body;
  if (password !== ADMIN_PASSWORD) {
    return res
      .status(401)
      .json({ success: false, message: "Your are not allowed😡" });
  }
  try {
    let pool = await sql.connect(dbConfig);
    let result = await pool
      .request()
      .query("SELECT * FROM Orders ORDER BY CreatedAt DESC, Id DESC");

    const formatted = result.recordset.map((o) => ({
      id: o.Id,
      customerName: o.CustomerName,
      phone: o.Phone,
      address: o.Address,
      items: JSON.parse(o.ItemsJson || "[]"),
      totalAmount: Number(o.TotalAmount),
      status: o.Status,
      createdAt: o.CreatedAt,
    }));

    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ၁၂။ အော်ဒါ အခြေအနေ (pending <-> completed) ပြောင်းရန် API (Admin)
app.post("https://leyar-market-api.onrender.com
/api/
orders/status", async (req, res) => {
  const { id, status, password } = req.body;
  if (password !== ADMIN_PASSWORD) {
    return res
      .status(401)
      .json({ success: false, message: "ခွင့်ပြုချက် မရှိပါ" });
  }
  const nextStatus = status === "completed" ? "completed" : "pending";
  try {
    let pool = await sql.connect(dbConfig);
    await pool
      .request()
      .input("Id", sql.Int, Number(id))
      .input("Status", sql.VarChar(20), nextStatus)
      .query("UPDATE Orders SET Status = @Status WHERE Id = @Id");

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});



// ၁၅။ အသုံးပြုသူ၏ ကိုယ်ပိုင် အော်ဒါမှတ်တမ်း ကြည့်ရှုရန် API
app.get("https://leyar-market-api.onrender.com
/api/
orders/my", async (req, res) => {
  const phone = String(req.query.phone || "").trim();
  if (!phone) return res.json([]);
  try {
    let pool = await sql.connect(dbConfig);
    const result = await pool
      .request()
      .input("Phone", sql.VarChar(50), phone)
      .query(
        "SELECT * FROM Orders WHERE Phone = @Phone ORDER BY CreatedAt DESC, Id DESC",
      );

    const formatted = result.recordset.map((o) => ({
      id: o.Id,
      items: JSON.parse(o.ItemsJson || "[]"),
      totalAmount: Number(o.TotalAmount),
      status: o.Status,
      createdAt: o.CreatedAt,
    }));
    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ၁၆။ ဆေးနှင့် ကိရိယာ Product အသစ် ထည့်သွင်းရန် API (Admin)
app.post("https://leyar-market-api.onrender.com
/api/
products/add", async (req, res) => {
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
  if (password !== ADMIN_PASSWORD) {
    return res
      .status(401)
      .json({ success: false, message: "ခွင့်ပြုချက် မရှိပါ" });
  }
  try {
    let pool = await sql.connect(dbConfig);
    const code = "p" + Date.now();
    await pool
      .request()
      .input("ProductCode", sql.VarChar(50), code)
      .input("NameEn", sql.NVarChar(150), nameEn || nameMy)
      .input("NameMy", sql.NVarChar(150), nameMy)
      .input("Category", sql.VarChar(50), category)
      .input("CurrentPrice", sql.Decimal(18, 2), Number(price))
      .input("PreviousPrice", sql.Decimal(18, 2), Number(price))
      .input("UnitEn", sql.NVarChar(50), unitEn || unitMy)
      .input("UnitMy", sql.NVarChar(50), unitMy)
      .input(
        "ImagePath",
        sql.VarChar(255),
        imagePath || "/crop_medicine/urea.jpg",
      )
      .input("InStock", sql.Bit, 1).query(`
        INSERT INTO Products (ProductCode, NameEn, NameMy, Category, CurrentPrice, PreviousPrice, UnitEn, UnitMy, ImagePath, InStock)
        VALUES (@ProductCode, @NameEn, @NameMy, @Category, @CurrentPrice, @PreviousPrice, @UnitEn, @UnitMy, @ImagePath, @InStock)
      `);

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
});

const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
app.use("/uploads", express.static(uploadDir));

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

// ၁၇။ Admin ပစ္စည်းပုံ တိုက်ရိုက် Upload တင်ရန် API
app.post("https://leyar-market-api.onrender.com
/api/
upload", upload.single("image"), (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: "ပုံဖိုင် မတွေ့ပါ" });
  res.json({ success: true, imagePath: `/uploads/${req.file.filename}` });
});


// ၁၈။ Product အပြည့်အစုံ ပြင်ဆင်ရန် API (နာမည်၊ ဈေးနှုန်း၊ ယူနစ်၊ ပုံ၊ လက်ကျန်)
app.post("https://leyar-market-api.onrender.com
/api/
products/edit-full", async (req, res) => {
  const { dbId, id, nameMy, nameEn, price, unitMy, unitEn, imagePath, inStock, password } = req.body;
  if (password !== ADMIN_PASSWORD) {
    return res.status(401).json({ success: false, message: "ခွင့်ပြုချက် မရှိပါ" });
  }
  try {
    let pool = await sql.connect(dbConfig);
    await pool
      .request()
      .input("Id", sql.Int, Number(dbId || 0))
      .input("ProductCode", sql.VarChar(50), String(id || ""))
      .input("NameMy", sql.NVarChar(150), nameMy)
      .input("NameEn", sql.NVarChar(150), nameEn || nameMy)
      .input("NewPrice", sql.Decimal(18, 2), Number(price))
      .input("UnitMy", sql.NVarChar(50), unitMy)
      .input("UnitEn", sql.NVarChar(50), unitEn || unitMy)
      .input("ImagePath", sql.VarChar(255), imagePath)
      .input("InStock", sql.Bit, inStock ? 1 : 0).query(`
        UPDATE Products
        SET
          NameMy = @NameMy,
          NameEn = @NameEn,
          PreviousPrice = CASE WHEN CurrentPrice <> @NewPrice THEN CurrentPrice ELSE PreviousPrice END,
          CurrentPrice = @NewPrice,
          UnitMy = @UnitMy,
          UnitEn = @UnitEn,
          ImagePath = @ImagePath,
          InStock = @InStock,
          UpdatedAt = GETDATE()
        WHERE Id = @Id OR ProductCode = @ProductCode
      `);

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ၁၉။ Product အပြီးတိုင် ဖျက်ရန် API
app.post("https://leyar-market-api.onrender.com
/api/
products/delete", async (req, res) => {
  const { dbId, id, password } = req.body;
  if (password !== ADMIN_PASSWORD) {
    return res.status(401).json({ success: false, message: "ခွင့်ပြုချက် မရှိပါ" });
  }
  try {
    let pool = await sql.connect(dbConfig);
    await pool
      .request()
      .input("Id", sql.Int, Number(dbId || 0))
      .input("ProductCode", sql.VarChar(50), String(id || ""))
      .query("DELETE FROM Products WHERE Id = @Id OR ProductCode = @ProductCode");

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ၂၀။ Market Listing အပြည့်အစုံ ပြင်ဆင်ရန် API (ခေါင်းစဉ်၊ ဈေးနှုန်း၊ ပမာဏ၊ တည်နေရာ၊ ပွဲရုံ၊ ဖုန်း)
// ၂၀။ Market Listing အပြည့်အစုံ ပြင်ဆင်ရန် API (ပုံအပါအဝင်)
app.post("https://leyar-market-api.onrender.com
/api/
listings/edit", async (req, res) => {
  const { id, titleMy, titleEn, price, qty, unit, locationMy, sellerMy, phone, imagePath, password } = req.body;
  if (password !== ADMIN_PASSWORD) {
    return res.status(401).json({ success: false, message: "ခွင့်ပြုချက် မရှိပါ" });
  }
  try {
    let pool = await sql.connect(dbConfig);
    await pool
      .request()
      .input("Id", sql.Int, Number(id))
      .input("TitleMy", sql.NVarChar(150), titleMy)
      .input("TitleEn", sql.NVarChar(150), titleEn || titleMy)
      .input("Price", sql.Decimal(18, 2), Number(price))
      .input("Qty", sql.Decimal(18, 2), Number(qty))
      .input("Unit", sql.VarChar(50), unit)
      .input("LocationMy", sql.NVarChar(100), locationMy)
      .input("LocationEn", sql.NVarChar(100), locationMy)
      .input("SellerMy", sql.NVarChar(100), sellerMy)
      .input("SellerEn", sql.NVarChar(100), sellerMy)
      .input("Phone", sql.VarChar(50), phone)
      .input("ImagePath", sql.VarChar(255), imagePath || null).query(`
        UPDATE Listings
        SET
          TitleMy = @TitleMy,
          TitleEn = @TitleEn,
          Price = @Price,
          Qty = @Qty,
          Unit = @Unit,
          LocationMy = @LocationMy,
          LocationEn = @LocationEn,
          SellerMy = @SellerMy,
          SellerEn = @SellerEn,
          Phone = @Phone
        WHERE Id = @Id
      `);

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
});



// Password ကို Salt ဖြင့် လုံခြုံစွာ Hash လုပ်ရန်နှင့် စစ်ဆေးရန်
function createSecureHash(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifySecureHash(password, storedHash) {
  if (!storedHash || !storedHash.includes(":")) {
    return hashPassword(password) === storedHash;
  }
  const [salt, key] = storedHash.split(":");
  const derived = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(key, "hex"), Buffer.from(derived, "hex"));
}

// ၂၁။ ဆိုင်ခွဲများ၊ Login ဒီဇိုင်း နှင့် ခွင့်ပြုထားသော ပွဲရုံ Gmail စာရင်း (Whitelist)
const shopInfoFile = path.join(__dirname, "shop-info.json");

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
  };
}

function writeShopInfo(data) {
  fs.writeFileSync(shopInfoFile, JSON.stringify(data, null, 2), "utf8");
}

app.get("https://leyar-market-api.onrender.com
/api/
shop-info", (req, res) => {
  res.json(readShopInfo());
});
app.post("https://leyar-market-api.onrender.com
/api/
shop-info/update", (req, res) => {
  const {
    branches,
    loginBg,
    loginLogo,
    allowedBrokers,
    allowedAccountants,
    paymentAccounts,
    password,
  } = req.body;
  if (password !== ADMIN_PASSWORD) {
    return res.status(401).json({ success: false, message: "ခွင့်ပြုချက် မရှိပါ" });
  }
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
  res.json({ success: true, data: updated });
});



// ၂၂။ User Account (Username + Password) Register, Login & Forgot Password
app.post("https://leyar-market-api.onrender.com
/api/
users/register", async (req, res) => {
  const { fullName, username, password, address } = req.body;
  const cleanUser = String(username || "").trim();
  if (!cleanUser || !password) {
    return res.status(400).json({ success: false, message: "Username နှင့် Password ဖြည့်ပါ" });
  }
  try {
    let pool = await sql.connect(dbConfig);
    const check = await pool
      .request()
      .input("Phone", sql.VarChar(50), cleanUser)
      .query("SELECT Id FROM Users WHERE Phone = @Phone");

    if (check.recordset.length > 0) {
      return res.status(400).json({ success: false, message: "ဤ Username ဖြင့် အကောင့်ရှိပြီးသား ဖြစ်နေပါသည်" });
    }

    const result = await pool
      .request()
      .input("FullName", sql.NVarChar(100), String(fullName || cleanUser).trim())
      .input("Phone", sql.VarChar(50), cleanUser)
      .input("PasswordHash", sql.VarChar(255), createSecureHash(password))
      .input("Address", sql.NVarChar(255), String(address || "").trim())
      .input("Role", sql.VarChar(20), "user").query(`
        INSERT INTO Users (FullName, Phone, PasswordHash, Address, Role)
        OUTPUT INSERTED.Id, INSERTED.FullName, INSERTED.Phone, INSERTED.Address, INSERTED.Role
        VALUES (@FullName, @Phone, @PasswordHash, @Address, @Role)
      `);

    const u = result.recordset[0];
    res.json({
      success: true,
      user: { id: u.Id, fullName: u.FullName, username: u.Phone, address: u.Address, role: "user", provider: "local" },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post("https://leyar-market-api.onrender.com
/api/
users/login", async (req, res) => {
  const { username, password } = req.body;
  const cleanUser = String(username || "").trim();
  try {
    let pool = await sql.connect(dbConfig);
    const result = await pool
      .request()
      .input("Phone", sql.VarChar(50), cleanUser)
      .query("SELECT Id, FullName, Phone, PasswordHash, Address, Role FROM Users WHERE Phone = @Phone AND Role = 'user'");

    if (result.recordset.length === 0 || !verifySecureHash(password, result.recordset[0].PasswordHash)) {
      return res.status(401).json({ success: false, message: "Username သို့မဟုတ် Password မှားယွင်းနေပါသည်" });
    }

    const u = result.recordset[0];
    res.json({
      success: true,
      user: { id: u.Id, fullName: u.FullName, username: u.Phone, address: u.Address, role: "user", provider: "local" },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post("https://leyar-market-api.onrender.com
/api/
users/forgot-password", async (req, res) => {
  const cleanUser = String(req.body.username || "").trim();
  if (!cleanUser) return res.status(400).json({ success: false, message: "Username ထည့်သွင်းပါ" });
  try {
    let pool = await sql.connect(dbConfig);
    const result = await pool.request().input("Phone", sql.VarChar(50), cleanUser).query("SELECT Id FROM Users WHERE Phone = @Phone");
    if (result.recordset.length === 0) {
      return res.status(404).json({ success: false, message: "ဤ Username ဖြင့် အကောင့် မတွေ့ပါ" });
    }
    res.json({ success: true, message: "✅ စကားဝှက် ပြန်လည်သတ်မှတ်ရန် တောင်းဆိုမှု လက်ခံရရှိပါပြီ။" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ၂၃။ ပွဲရုံကိုယ်စားလှယ် (Broker) - Whitelisted Gmail ဖြင့်သာ ဝင်ခွင့်/ဖွင့်ခွင့် နှင့် ပေါက်ဈေးပြင်ခွင့်
function isAuthorizedBrokerGmail(email) {
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (!cleanEmail.endsWith("@gmail.com")) return false;
  const info = readShopInfo();
  const list = Array.isArray(info.allowedBrokers) ? info.allowedBrokers : [];
  return list.map((e) => String(e).trim().toLowerCase()).includes(cleanEmail);
}

app.post("https://leyar-market-api.onrender.com
/api/
brokers/register", async (req, res) => {
  const { email, password, fullName, address } = req.body;
  const cleanEmail = String(email || "").trim().toLowerCase();

  if (!isAuthorizedBrokerGmail(cleanEmail)) {
    return res.status(403).json({ success: false, message: "❌ Admin မှ ခွင့်ပြုစာရင်းသွင်းထားသော ပွဲရုံ Gmail မဟုတ်ပါ!" });
  }

  try {
    let pool = await sql.connect(dbConfig);
    const check = await pool.request().input("Phone", sql.VarChar(50), cleanEmail).query("SELECT Id FROM Users WHERE Phone = @Phone");
    if (check.recordset.length > 0) {
      return res.status(400).json({ success: false, message: "ဤပွဲရုံ Gmail ဖြင့် အကောင့်ဖွင့်ပြီးသား ဖြစ်ပါသည်" });
    }

    const result = await pool
      .request()
      .input("FullName", sql.NVarChar(100), String(fullName || cleanEmail.split("@")[0]).trim())
      .input("Phone", sql.VarChar(50), cleanEmail)
      .input("PasswordHash", sql.VarChar(255), createSecureHash(password))
      .input("Address", sql.NVarChar(255), String(address || "").trim())
      .input("Role", sql.VarChar(20), "broker").query(`
        INSERT INTO Users (FullName, Phone, PasswordHash, Address, Role)
        OUTPUT INSERTED.Id, INSERTED.FullName, INSERTED.Phone, INSERTED.Address, INSERTED.Role
        VALUES (@FullName, @Phone, @PasswordHash, @Address, @Role)
      `);

    const u = result.recordset[0];
    res.json({
      success: true,
      user: { id: u.Id, fullName: u.FullName, email: u.Phone, address: u.Address, role: "broker", provider: "local" },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post("https://leyar-market-api.onrender.com
/api/
brokers/login", async (req, res) => {
  const { email, password } = req.body;
  const cleanEmail = String(email || "").trim().toLowerCase();

  if (!isAuthorizedBrokerGmail(cleanEmail)) {
    return res.status(403).json({ success: false, message: "❌ ခွင့်ပြုထားသော ပွဲရုံ Gmail မဟုတ်ပါ!" });
  }

  try {
    let pool = await sql.connect(dbConfig);
    const result = await pool
      .request()
      .input("Phone", sql.VarChar(50), cleanEmail)
      .query("SELECT Id, FullName, Phone, PasswordHash, Address, Role FROM Users WHERE Phone = @Phone AND Role = 'broker'");

    if (result.recordset.length === 0 || !verifySecureHash(password, result.recordset[0].PasswordHash)) {
      return res.status(401).json({ success: false, message: "Gmail သို့မဟုတ် Password မှားယွင်းနေပါသည်" });
    }

    const u = result.recordset[0];
    res.json({
      success: true,
      user: { id: u.Id, fullName: u.FullName, email: u.Phone, address: u.Address, role: "broker", provider: "local" },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
// ၂၅။ စာရင်းကိုင် (Accountant) - Whitelisted Gmail ဖြင့်သာ အကောင့်ဖွင့်/ဝင်ခွင့်
function isAuthorizedAccountantGmail(email) {
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (!cleanEmail.endsWith("@gmail.com")) return false;
  const info = readShopInfo();
  const list = Array.isArray(info.allowedAccountants) ? info.allowedAccountants : [];
  return list.map((e) => String(e).trim().toLowerCase()).includes(cleanEmail);
}

app.post("https://leyar-market-api.onrender.com
/api/
accountants/register", async (req, res) => {
  const { email, password, fullName, address } = req.body;
  const cleanEmail = String(email || "").trim().toLowerCase();

  if (!isAuthorizedAccountantGmail(cleanEmail)) {
    return res.status(403).json({
      success: false,
      message: "❌ Admin မှ ခွင့်ပြုထားသော စာရင်းကိုင် Gmail မဟုတ်ပါ!",
    }); 
  }

  try {
    let pool = await sql.connect(dbConfig);
    const check = await pool
      .request()
      .input("Phone", sql.VarChar(50), cleanEmail)
      .query("SELECT Id FROM Users WHERE Phone = @Phone");
    if (check.recordset.length > 0) {
      return res
        .status(400)
        .json({ success: false, message: "ဤစာရင်းကိုင် Gmail ဖြင့် အကောင့်ဖွင့်ပြီးသား ဖြစ်ပါသည်" });
    }

    const result = await pool
      .request()
      .input("FullName", sql.NVarChar(100), String(fullName || cleanEmail.split("@")[0]).trim())
      .input("Phone", sql.VarChar(50), cleanEmail)
      .input("PasswordHash", sql.VarChar(255), createSecureHash(password))
      .input("Address", sql.NVarChar(255), String(address || "").trim())
      .input("Role", sql.VarChar(20), "accountant").query(`
        INSERT INTO Users (FullName, Phone, PasswordHash, Address, Role)
        OUTPUT INSERTED.Id, INSERTED.FullName, INSERTED.Phone, INSERTED.Address, INSERTED.Role
        VALUES (@FullName, @Phone, @PasswordHash, @Address, @Role)
      `);

    const u = result.recordset[0];
    res.json({
      success: true,
      user: {
        id: u.Id,
        fullName: u.FullName,
        email: u.Phone,
        address: u.Address,
        role: "accountant",
        provider: "local",
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post("https://leyar-market-api.onrender.com
/api/
accountants/login", async (req, res) => {
  const { email, password } = req.body;
  const cleanEmail = String(email || "").trim().toLowerCase();

  if (!isAuthorizedAccountantGmail(cleanEmail)) {
    return res.status(403).json({
      success: false,
      message: "❌ ခွင့်ပြုထားသော စာရင်းကိုင် Gmail မဟုတ်ပါ!",
    });
  }

  try {
    let pool = await sql.connect(dbConfig);
    const result = await pool
      .request()
      .input("Phone", sql.VarChar(50), cleanEmail)
      .query(
        "SELECT Id, FullName, Phone, PasswordHash, Address, Role FROM Users WHERE Phone = @Phone AND Role = 'accountant'",
      );

    if (
      result.recordset.length === 0 ||
      !verifySecureHash(password, result.recordset[0].PasswordHash)
    ) {
      return res
        .status(401)
        .json({ success: false, message: "Gmail သို့မဟုတ် Password မှားယွင်းနေပါသည်" });
    }

    const u = result.recordset[0];
    res.json({
      success: true,
      user: {
        id: u.Id,
        fullName: u.FullName,
        email: u.Phone,
        address: u.Address,
        role: "accountant",
        provider: "local",
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Broker မှ နေ့စဉ်ပေါက်ဈေး ပြင်ဆင်ရန် API
app.post("https://leyar-market-api.onrender.com
/api/
ticker/broker-update", async (req, res) => {
  const { id, newBuyPrice, newSellPrice, brokerEmail } = req.body;
  if (!isAuthorizedBrokerGmail(brokerEmail)) {
    return res.status(403).json({ success: false, message: "❌ ခွင့်ပြုထားသော ပွဲရုံ Gmail မဟုတ်ပါ" });
  }
  try {
    let pool = await sql.connect(dbConfig);
    await pool
      .request()
      .input("Id", sql.Int, Number(id))
      .input("NewBuyPrice", sql.Decimal(18, 2), Number(newBuyPrice))
      .input("NewSellPrice", sql.Decimal(18, 2), Number(newSellPrice))
      .execute("sp_UpdateMarketPrice");
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ၂၄။ Social OAuth Login (Google / Facebook / TikTok)
app.get("https://leyar-market-api.onrender.com
/api/
auth/:provider", (req, res) => {
  const { provider } = req.params;
  const role = req.query.role === "broker" ? "broker" : "user";
  const CALLBACK_URL = `http://localhost:3000/api/auth/${provider}/callback`;

  if (provider === "google" && process.env.GOOGLE_CLIENT_ID) {
    return res.redirect(`https://google.com{process.env.GOOGLE_CLIENT_ID}&redirect_uri=${encodeURIComponent(CALLBACK_URL)}&response_type=code&scope=email%20profile&state=${role}`);
  }
  if (provider === "facebook" && process.env.FACEBOOK_APP_ID) {
    return res.redirect(
      `https://facebook.com{process.env.FACEBOOK_APP_ID}&redirect_uri=${encodeURIComponent(CALLBACK_URL)}&scope=email,public_profile&state=${role}`,
    );
  }
  if (provider === "tiktok" && process.env.TIKTOK_CLIENT_KEY) {
    return res.redirect(
      `https://tiktok.com{process.env.TIKTOK_CLIENT_KEY}&response_type=code&scope=user.info.basic&redirect_uri=${encodeURIComponent(CALLBACK_URL)}&state=${role}`,
    );
  }

  return res.redirect(`/account?oauth_missing=${provider}`);
});


// ၂၆။ Admin မှ တောင်သူ၊ ကိုယ်စားလှယ်နှင့် စာရင်းကိုင် Register စာရင်းအားလုံး ကြည့်ရှုရန် API
app.post("https://leyar-market-api.onrender.com
/api/
admin/users/list", async (req, res) => {
  const { password } = req.body;
  if (password !== ADMIN_PASSWORD) {
    return res.status(401).json({ success: false, message: "ခွင့်ပြုချက် မရှိပါ" });
  }
  try {
    let pool = await sql.connect(dbConfig);
    // CreatedAt column မရှိသေးပါက အလိုအလျောက် ထပ်တိုးပေးခြင်း (လက်ရှိ data မပျက်စီးပါ)
    await pool.request().query(`
      IF COL_LENGTH('Users', 'CreatedAt') IS NULL
      ALTER TABLE Users ADD CreatedAt DATETIME DEFAULT GETDATE();
    `);

    const result = await pool.request().query(`
      SELECT Id, FullName, Phone, Address, Role, CreatedAt
      FROM Users
      ORDER BY Id DESC
    `);

    const formatted = result.recordset.map((u) => ({
      id: u.Id,
      fullName: u.FullName || "-",
      account: u.Phone || "-", // Username သို့မဟုတ် Gmail
      address: u.Address || "-",
      role: u.Role || "user", // 'user' (တောင်သူ), 'broker' (ကိုယ်စားလှယ်), 'accountant' (စာရင်းကိုင်)
      createdAt: u.CreatedAt || null,
    }));

    res.json({ success: true, users: formatted });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ၂၇။ Admin မှ Register စာရင်းထဲမှ အကောင့်တစ်ခုကို ဖျက်ရန် API
app.post("https://leyar-market-api.onrender.com
/api/
admin/users/delete", async (req, res) => {
  const { id, password } = req.body;
  if (password !== ADMIN_PASSWORD) {
    return res.status(401).json({ success: false, message: "ခွင့်ပြုချက် မရှိပါ" });
  }
  try {
    let pool = await sql.connect(dbConfig);
    await pool
      .request()
      .input("Id", sql.Int, Number(id))
      .query("DELETE FROM Users WHERE Id = @Id");

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
});


app.listen(5000, () => {
  console.log("Backend API is running on port 5000");
});

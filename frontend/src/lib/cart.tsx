import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { products as fallbackProducts, type Product } from "./data";
import { useAuth } from "./auth";

export type LiveProduct = Product & {
  dbId?: number;
  inStock?: boolean;
  change?: number;
};

type Line = { id: string; qty: number };
type CartCtx = {
  catalog: LiveProduct[];
  lines: (Line & { product: LiveProduct })[];
  count: number;
  total: number;
  add: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  refreshCatalog: () => Promise<void>;
};

const Ctx = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, isAdmin } = useAuth();
  const [lines, setLines] = useState<Line[]>([]);
  const [catalog, setCatalog] = useState<LiveProduct[]>(fallbackProducts);

  // အကောင့်တစ်ခုချင်းစီအတွက် သီးသန့် Cart Key သတ်မှတ်ခြင်း
  const cartStorageKey = user?.id
    ? `cart_user_${user.id}`
    : isAdmin
      ? "cart_admin"
      : "cart_guest";

  // အကောင့်ပြောင်းဝင်လိုက်တိုင်း သက်ဆိုင်ရာ အကောင့်၏ ခြင်းတောင်းကိုသာ ပြန်ဖတ်ခြင်း
  useEffect(() => {
    try {
      const s = localStorage.getItem(cartStorageKey);
      setLines(s ? (JSON.parse(s) as Line[]) : []);
    } catch {
      setLines([]);
    }
  }, [cartStorageKey]);

  const refreshCatalog = async () => {
    try {
      const res = await fetch("https://https://leyar-market-apiabout:sanitizedproducts");
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        setCatalog(data);
      }
    } catch {}
  };

  useEffect(() => {
    refreshCatalog();
    const interval = setInterval(refreshCatalog, 10000);
    return () => clearInterval(interval);
  }, []);

  const save = (l: Line[]) => {
    setLines(l);
    localStorage.setItem(cartStorageKey, JSON.stringify(l));
  };

  const full = lines.flatMap((l) => {
    const product = catalog.find((p) => p.id === l.id);
    return product ? [{ ...l, product }] : [];
  });

  const value: CartCtx = {
    catalog,
    lines: full,
    count: full.reduce((a, l) => a + l.qty, 0),
    total: full.reduce((a, l) => a + l.qty * l.product.price, 0),
    add: (id) => {
      const ex = lines.find((l) => l.id === id);
      save(
        ex
          ? lines.map((l) => (l.id === id ? { ...l, qty: l.qty + 1 } : l))
          : [...lines, { id, qty: 1 }],
      );
    },
    setQty: (id, qty) =>
      save(
        qty <= 0
          ? lines.filter((l) => l.id !== id)
          : lines.map((l) => (l.id === id ? { ...l, qty } : l)),
      ),
    clear: () => save([]),
    refreshCatalog,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
}

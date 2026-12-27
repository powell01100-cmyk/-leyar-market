import { createContext, useContext, useState, type ReactNode } from "react";

export type User = {
  id: number;
  fullName: string;
  username?: string;
  email?: string;
  phone?: string;
  address?: string;
   role: "user" | "broker" | "accountant";
  provider?: "local" | "google" | "facebook" | "tiktok";
};

type AuthCtx = {
  user: User | null;
  loginUser: (u: User) => void;
  logoutUser: () => void;

  isAdmin: boolean;
  adminPassword: string;
  loginAdmin: (password: string) => void;
  logoutAdmin: () => void;
};

const AuthContext = createContext<AuthCtx>({
  user: null,
  loginUser: () => {},
  logoutUser: () => {},
  isAdmin: false,
  adminPassword: "",
  loginAdmin: () => {},
  logoutAdmin: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const savedUser = localStorage.getItem("leyar-user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [adminPassword, setAdminPassword] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    try {
      return localStorage.getItem("leyar-admin") || sessionStorage.getItem("leyar-admin") || "";
    } catch {
      return "";
    }
  });

  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    try {
      return Boolean(localStorage.getItem("leyar-admin") || sessionStorage.getItem("leyar-admin"));
    } catch {
      return false;
    }
  });

  // Broker သို့မဟုတ် User ဝင်လိုက်ပါက Admin ကို အလိုအလျောက် ပိတ်မည်
  const loginUser = (u: User) => {
    setUser(u);
    localStorage.setItem("leyar-user", JSON.stringify(u));

    setIsAdmin(false);
    setAdminPassword("");
    sessionStorage.removeItem("leyar-admin");
    localStorage.removeItem("leyar-admin");
  };

  const logoutUser = () => {
    setUser(null);
    localStorage.removeItem("leyar-user");
  };

  // Admin ဝင်လိုက်ပါက Broker / User အကောင့်ကို အလိုအလျောက် ပိတ်မည်
  const loginAdmin = (password: string) => {
    setIsAdmin(true);
    setAdminPassword(password);
    localStorage.setItem("leyar-admin", password);
    sessionStorage.setItem("leyar-admin", password);

    setUser(null);
    localStorage.removeItem("leyar-user");
  };

  const logoutAdmin = () => {
    setIsAdmin(false);
    setAdminPassword("");
    sessionStorage.removeItem("leyar-admin");
    localStorage.removeItem("leyar-admin");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loginUser,
        logoutUser,
        isAdmin,
        adminPassword,
        loginAdmin,
        logoutAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

import { createContext, useContext, useState, useEffect, type ReactNode } from "react";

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
  isAuthReady: boolean;
  loginAdmin: (password: string) => void;
  logoutAdmin: () => void;
};

const AuthContext = createContext<AuthCtx>({
  user: null,
  loginUser: () => {},
  logoutUser: () => {},
  isAdmin: false,
  adminPassword: "",
  isAuthReady: false,
  loginAdmin: () => {},
  logoutAdmin: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [adminPassword, setAdminPassword] = useState<string>("");
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [isAuthReady, setIsAuthReady] = useState<boolean>(false);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem("leyar-user");
      if (savedUser) setUser(JSON.parse(savedUser));

      const savedAdmin = localStorage.getItem("leyar-admin") || sessionStorage.getItem("leyar-admin") || "";
      if (savedAdmin) {
        setAdminPassword(savedAdmin);
        setIsAdmin(true);
      }
    } catch {}
    setIsAuthReady(true);
  }, []);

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
        isAuthReady,
        loginAdmin,
        logoutAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

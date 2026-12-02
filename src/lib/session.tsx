import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Role = "investor" | "land_owner" | "roof_owner" | "supplier" | "contractor" | "consultant" | "industry" | "public" | "admin";
export const roleLabel: Record<Role, string> = {
  investor: "سرمایه‌گذار", land_owner: "مالک زمین", roof_owner: "مالک سقف / سوله", supplier: "تأمین‌کننده", contractor: "پیمانکار", consultant: "مشاور / متخصص", industry: "صنعت", public: "نهاد عمومی", admin: "مدیر سیستم",
};
export const roleHome: Record<Role, string> = {
  investor: "/dashboard/investor", land_owner: "/dashboard/assets", roof_owner: "/dashboard/assets", supplier: "/dashboard/supplier", contractor: "/dashboard/contractor", consultant: "/dashboard/contractor", industry: "/dashboard/industry", public: "/dashboard/community", admin: "/admin",
};
export type User = { name: string; email: string; role: Role };

// Demo session kept in the browser until a real backend is connected.
const KEY = "nirono-session";
const Ctx = createContext<{ user: User | null; signIn: (u: User) => void; signOut: () => void }>({ user: null, signIn: () => {}, signOut: () => {} });

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) setUser(JSON.parse(raw)); } catch { /* ignore */ }
  }, []);
  const signIn = (u: User) => { localStorage.setItem(KEY, JSON.stringify(u)); setUser(u); };
  const signOut = () => { localStorage.removeItem(KEY); setUser(null); };
  return <Ctx.Provider value={{ user, signIn, signOut }}>{children}</Ctx.Provider>;
}
export const useSession = () => useContext(Ctx);

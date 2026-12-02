import { Link } from "@tanstack/react-router";
import { Bell, Briefcase, FileText, FolderKanban, Home, LayoutDashboard, LogOut, Menu, MessageSquare, Receipt, Search, Settings, Sparkles, User, Wallet, Warehouse, Send, Shield } from "lucide-react";
import type { ReactNode } from "react";
import { Logo } from "@/components/nirono";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { notifications } from "@/lib/data";
import { roleHome, roleLabel, useSession } from "@/lib/session";
import { cn } from "@/lib/utils";

const nav = [
  { href: "home", label: "داشبورد", icon: LayoutDashboard },
  { href: "/dashboard/profile", label: "پروفایل", icon: User },
  { href: "/projects", label: "پروژه‌ها", icon: FolderKanban },
  { href: "/dashboard/investor", label: "سرمایه‌گذاری‌ها", icon: Wallet },
  { href: "/dashboard/assets", label: "دارایی‌های من", icon: Warehouse },
  { href: "/matching", label: "تطبیق", icon: Sparkles },
  { href: "/dashboard/requests", label: "درخواست‌ها", icon: Send },
  { href: "/messages", label: "پیام‌ها", icon: MessageSquare },
  { href: "/dashboard/contracts", label: "قراردادها", icon: Briefcase },
  { href: "/dashboard/investor#transactions", label: "تراکنش‌ها", icon: Receipt },
  { href: "/dashboard/contracts#documents", label: "اسناد", icon: FileText },
  { href: "/dashboard/profile#settings", label: "تنظیمات", icon: Settings },
];

function SideNav({ current }: { current: string }) {
  const { user, signOut } = useSession();
  const home = user ? roleHome[user.role] : "/dashboard/investor";
  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex h-16 items-center px-5"><Logo light /></div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-2">
        {nav.map((n) => { const href = n.href === "home" ? home : n.href; const active = href === current; return (
          <a key={n.label} href={href} className={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm transition", active ? "bg-sidebar-accent font-semibold text-sidebar-accent-foreground" : "opacity-80 hover:bg-sidebar-accent hover:opacity-100")}><n.icon className="size-4" />{n.label}</a>
        ); })}
        {user?.role === "admin" && <a href="/admin" className="flex items-center gap-3 rounded-md px-3 py-2 text-sm opacity-80 hover:bg-sidebar-accent"><Shield className="size-4" />پنل مدیریت</a>}
      </nav>
      <div className="space-y-0.5 border-t border-sidebar-border p-3">
        <Link to="/" className="flex items-center gap-3 rounded-md px-3 py-2 text-sm opacity-80 hover:bg-sidebar-accent"><Home className="size-4" />سایت نیرونو</Link>
        {user && <button onClick={() => { signOut(); window.location.href = "/"; }} className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm opacity-80 hover:bg-sidebar-accent"><LogOut className="size-4" />خروج</button>}
      </div>
    </div>
  );
}

export function DashboardShell({ title, current, children, actions }: { title: string; current: string; children: ReactNode; actions?: ReactNode }) {
  const { user } = useSession();
  return (
    <div className="flex min-h-screen bg-background">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 lg:block"><SideNav current={current} /></aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-card/95 px-4 backdrop-blur md:px-6">
          <Sheet><SheetTrigger asChild><Button variant="ghost" size="icon" className="lg:hidden" aria-label="منو"><Menu /></Button></SheetTrigger><SheetContent side="right" className="w-64 p-0"><SheetTitle className="sr-only">منو</SheetTitle><SideNav current={current} /></SheetContent></Sheet>
          <div className="relative hidden max-w-sm flex-1 md:block"><Search className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input placeholder="جستجو..." className="pr-9" /></div>
          <div className="mr-auto flex items-center gap-3">
            <Popover><PopoverTrigger asChild><Button variant="ghost" size="icon" className="relative" aria-label="اعلان‌ها"><Bell className="size-5" /><span className="absolute top-1.5 left-1.5 size-2 rounded-full bg-destructive" /></Button></PopoverTrigger>
              <PopoverContent align="end" className="w-80 p-0"><div className="border-b p-3 font-semibold">اعلان‌ها</div><ul className="divide-y">{notifications.map((n) => <li key={n.title} className="p-3 text-sm"><div className="font-medium">{n.title}</div><div className="text-muted-foreground">{n.body}</div><div className="mt-1 text-xs text-muted-foreground">{n.time}</div></li>)}</ul></PopoverContent></Popover>
            <div className="flex items-center gap-2"><div className="grid size-9 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{(user?.name ?? "م").slice(0, 1)}</div><div className="hidden text-right leading-tight sm:block"><div className="text-sm font-semibold">{user?.name ?? "کاربر مهمان"}</div><div className="text-xs text-muted-foreground">{user ? roleLabel[user.role] : "حالت نمایشی"}</div></div></div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 p-4 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-extrabold">{title}</h1>{actions}</div>
          {children}
        </main>
      </div>
    </div>
  );
}

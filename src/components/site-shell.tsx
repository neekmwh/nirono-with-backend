import { Link, useNavigate } from "@tanstack/react-router";
import { Menu, LayoutDashboard, LogOut } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Logo } from "@/components/nirono";
import { roleHome, roleLabel, useSession } from "@/lib/session";

export const mainNav = [
  { to: "/", label: "خانه" },
  { to: "/projects", label: "پروژه‌ها" },
  { to: "/community-power", label: "نیروگاه محله من" },
  { to: "/marketplace", label: "بازار نیرونو" },
  { to: "/industries", label: "برای صنایع" },
  { to: "/about", label: "درباره نیرونو" },
] as const;

export function SiteHeader() {
  const { user, signOut } = useSession();
  const navigate = useNavigate();
  return (
    <header className="sticky top-0 z-40 border-b bg-card/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 md:px-6">
        <Logo />
        <nav className="hidden flex-1 items-center gap-1 lg:flex">
          {mainNav.map((n) => (
            <Link key={n.to} to={n.to} activeOptions={{ exact: n.to === "/" }} className="rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-foreground" activeProps={{ className: "text-foreground font-semibold" }}>{n.label}</Link>
          ))}
        </nav>
        <div className="mr-auto hidden items-center gap-2 lg:flex">
          {user ? (
            <>
              <span className="text-xs text-muted-foreground">{roleLabel[user.role]}</span>
              <Button asChild variant="outline" size="sm"><a href={roleHome[user.role]}><LayoutDashboard className="size-4" />داشبورد من</a></Button>
              <Button variant="ghost" size="sm" onClick={() => { signOut(); navigate({ to: "/" }); }}><LogOut className="size-4" /></Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm"><Link to="/login">ورود</Link></Button>
              <Button asChild variant="ghost" size="sm"><Link to="/register">ثبت‌نام</Link></Button>
              <Button asChild size="sm"><Link to="/register">شروع همکاری</Link></Button>
            </>
          )}
        </div>
        <Sheet>
          <SheetTrigger asChild><Button variant="ghost" size="icon" className="mr-auto lg:hidden" aria-label="منو"><Menu /></Button></SheetTrigger>
          <SheetContent side="right" className="w-72">
            <SheetTitle className="sr-only">منو</SheetTitle>
            <div className="mt-8 flex flex-col gap-1">
              {mainNav.map((n) => <Link key={n.to} to={n.to} className="rounded-md px-3 py-2.5 hover:bg-muted">{n.label}</Link>)}
              <div className="my-3 border-t" />
              {user ? <a href={roleHome[user.role]} className="rounded-md px-3 py-2.5 hover:bg-muted">داشبورد من</a> : <>
                <Link to="/login" className="rounded-md px-3 py-2.5 hover:bg-muted">ورود</Link>
                <Button asChild className="mt-2"><Link to="/register">شروع همکاری</Link></Button>
              </>}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-primary-deep text-primary-deep-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-4 md:px-6">
        <div className="space-y-3"><Logo light /><p className="text-sm opacity-75">سیستم‌عامل دیجیتال اکوسیستم انرژی خورشیدی ایران.</p></div>
        <FooterCol title="محصول" links={[["/projects", "پروژه‌ها"], ["/community-power", "نیروگاه محله"], ["/marketplace", "بازار نیرونو"], ["/matching", "موتور تطبیق"]]} />
        <FooterCol title="مشارکت" links={[["/marketplace/land/new", "ثبت زمین"], ["/marketplace/roof/new", "ثبت سقف / سوله"], ["/industries/request", "درخواست راهکار"], ["/register", "ثبت‌نام"]]} />
        <FooterCol title="نیرونو" links={[["/about", "درباره ما"], ["/marketplace/suppliers", "تأمین‌کنندگان"], ["/marketplace/contractors", "پیمانکاران"]]} />
      </div>
      <div className="border-t border-sidebar-border py-5 text-center text-xs opacity-60">© ۱۴۰۵ نیرونو — تمامی حقوق محفوظ است.</div>
    </footer>
  );
}
function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return <div><h4 className="mb-3 font-semibold">{title}</h4><ul className="space-y-2 text-sm opacity-75">{links.map(([h, l]) => <li key={h}><a href={h} className="hover:opacity-100">{l}</a></li>)}</ul></div>;
}

export function SiteLayout({ children }: { children: ReactNode }) {
  return <div className="flex min-h-screen flex-col"><SiteHeader /><main className="flex-1">{children}</main><SiteFooter /></div>;
}

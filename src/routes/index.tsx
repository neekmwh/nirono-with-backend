import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Banknote, Building2, Factory, HardHat, LandPlot, Package, Users, Warehouse, Zap, ShieldCheck, Network } from "lucide-react";
import { SiteLayout } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { ProjectCard, FundingBar } from "@/components/nirono";
import { projects } from "@/lib/data";
import { fa } from "@/lib/format";

const HERO = "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1600&q=75";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "نیرونو — انرژی خورشیدی را به سرمایه و فرصت تبدیل کنید" },
      { name: "description", content: "سرمایه‌گذاری در پروژه‌های خورشیدی، ثبت زمین و سقف، بازار تجهیزات و پیمانکاران و راهکار انرژی صنایع در یک پلتفرم." },
      { property: "og:title", content: "نیرونو — پلتفرم دیجیتال انرژی خورشیدی" },
      { property: "og:description", content: "سرمایه، دارایی، پروژه، اجرا و انرژی را در یک اکوسیستم به هم متصل کنید." },
      { property: "og:image", content: HERO },
      { name: "twitter:image", content: HERO },
    ],
  }),
  component: Home,
});

const haves = [
  { icon: Banknote, title: "سرمایه دارم", cta: "مشاهده پروژه‌ها", to: "/projects" },
  { icon: LandPlot, title: "زمین دارم", cta: "ثبت زمین", to: "/marketplace/land/new" },
  { icon: Warehouse, title: "سقف یا سوله دارم", cta: "ثبت ظرفیت", to: "/marketplace/roof/new" },
  { icon: Package, title: "تجهیزات تأمین می‌کنم", cta: "ثبت شرکت", to: "/register" },
  { icon: HardHat, title: "تخصص دارم", cta: "ثبت پروفایل", to: "/register" },
  { icon: Building2, title: "شرکت پیمانکاری دارم", cta: "ثبت شرکت", to: "/register" },
  { icon: Factory, title: "نیاز به انرژی دارم", cta: "دریافت راهکار", to: "/industries/request" },
] as const;

const flows = [
  { title: "سرمایه‌گذاری", chain: ["سرمایه", "پروژه خورشیدی"], cta: "مشاهده پروژه‌ها", to: "/projects", icon: Banknote },
  { title: "نیروگاه محله من", chain: ["جامعه", "نیروگاه محلی", "تولید انرژی"], cta: "مشاهده نیروگاه‌ها", to: "/community-power", icon: Users },
  { title: "بازار نیرونو", chain: ["زمین + سقف + تجهیزات + پیمانکار", "پروژه"], cta: "ورود به بازار نیرونو", to: "/marketplace", icon: Network },
  { title: "راهکارهای صنایع", chain: ["صنعت", "نیاز انرژی", "راهکار خورشیدی"], cta: "درخواست راهکار انرژی", to: "/industries/request", icon: Factory },
] as const;

function Home() {
  return (
    <SiteLayout>
      <section className="relative overflow-hidden border-b">
        <div className="absolute inset-0 grid-lines opacity-50" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 md:px-6 lg:grid-cols-2 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium text-primary-deep"><Zap className="size-3.5 text-primary" />پلتفرم زیرساخت انرژی خورشیدی</span>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.3] tracking-tight md:text-5xl lg:text-6xl">انرژی خورشیدی را به <span className="text-primary">سرمایه، دارایی</span> و فرصت تبدیل کنید</h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">نیرونو سرمایه‌گذاران، پروژه‌های خورشیدی، زمین، سقف، تجهیزات، متخصصان و صنایع را در یک اکوسیستم متصل می‌کند.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg"><Link to="/projects">مشاهده پروژه‌ها<ArrowLeft className="size-4" /></Link></Button>
              <Button asChild size="lg" variant="outline"><Link to="/marketplace/land/new">ثبت دارایی</Link></Button>
            </div>
            <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t pt-6">
              {[["۴۲.۷", "مگاوات ظرفیت"], ["۸,۷۹۰", "سرمایه‌گذار"], ["۱۲۶", "شریک تأییدشده"]].map(([v, k]) => <div key={k}><dt className="text-2xl font-extrabold">{v}</dt><dd className="text-xs text-muted-foreground">{k}</dd></div>)}
            </dl>
          </div>
          <div className="relative">
            <div className="overflow-hidden rounded-xl border shadow-xl"><img src={HERO} alt="نیروگاه خورشیدی" className="aspect-[4/3] w-full object-cover" /></div>
            <div className="absolute -bottom-6 right-6 w-64 rounded-lg border bg-card p-4 shadow-lg">
              <div className="text-xs text-muted-foreground">نیروگاه رفسنجان ۱ · ۱۰ مگاوات</div>
              <div className="mt-1 flex justify-between text-sm font-bold"><span>تأمین مالی</span><span className="text-primary">۸۵٪</span></div>
              <FundingBar value={85} className="mt-2" />
            </div>
            <div className="absolute -top-5 left-6 hidden rounded-lg border bg-card p-3 shadow-lg sm:block">
              <div className="flex items-center gap-2 text-sm"><ShieldCheck className="size-4 text-primary" /><span className="font-semibold">۹۲٪ تطبیق</span></div>
              <div className="text-xs text-muted-foreground">زمین بم ↔ پروژه کرمان</div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 md:px-6">
        <h2 className="text-3xl font-extrabold">شما چه چیزی دارید؟</h2>
        <p className="mt-2 text-muted-foreground">مسیر خود را انتخاب کنید تا نیرونو فرصت‌های مناسب را به شما پیشنهاد دهد.</p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {haves.map((h) => (
            <Link key={h.title} to={h.to} className="group flex flex-col justify-between gap-8 rounded-lg border bg-card p-6 transition hover:border-primary hover:shadow-md">
              <h.icon className="size-9 text-primary" strokeWidth={1.5} />
              <div>
                <div className="text-lg font-bold">{h.title}</div>
                <div className="mt-1 flex items-center gap-1 text-sm text-primary">{h.cta}<ArrowLeft className="size-4 transition group-hover:-translate-x-1" /></div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-primary-deep py-20 text-primary-deep-foreground">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <h2 className="text-3xl font-extrabold">چهار جریان اصلی نیرونو</h2>
          <p className="mt-2 opacity-70">سرمایه + دارایی + پروژه + اجرا + انرژی در یک اکوسیستم واحد</p>
          <div className="mt-10 grid gap-px overflow-hidden rounded-lg bg-sidebar-border md:grid-cols-2">
            {flows.map((f) => (
              <div key={f.title} className="flex flex-col gap-6 bg-primary-deep p-8">
                <f.icon className="size-8 text-sidebar-primary" strokeWidth={1.5} />
                <h3 className="text-2xl font-bold">{f.title}</h3>
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  {f.chain.map((c, i) => <span key={c} className="flex items-center gap-2"><span className="rounded border border-sidebar-border px-2.5 py-1">{c}</span>{i < f.chain.length - 1 && <ArrowLeft className="size-4 opacity-60" />}</span>)}
                </div>
                <Button asChild variant="secondary" className="w-fit"><Link to={f.to}>{f.cta}</Link></Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 md:px-6">
        <div className="flex items-end justify-between"><div><h2 className="text-3xl font-extrabold">پروژه‌های در حال تأمین مالی</h2><p className="mt-2 text-muted-foreground">{fa(projects.filter((p) => p.status === "funding").length)} پروژه منتخب آماده مشارکت</p></div><Button asChild variant="ghost"><Link to="/projects">همه پروژه‌ها<ArrowLeft className="size-4" /></Link></Button></div>
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{projects.filter((p) => p.status === "funding").slice(0, 3).map((p) => <ProjectCard key={p.id} p={p} />)}</div>
      </section>
    </SiteLayout>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { SiteLayout } from "@/components/site-shell";
import { FundingBar, StatusBadge, toneFor } from "@/components/nirono";
import { Button } from "@/components/ui/button";
import { communityPlants } from "@/lib/data";
import { fa, pct, toman } from "@/lib/format";

export const Route = createFileRoute("/community-power")({
  head: () => ({ meta: [{ title: "نیروگاه محله من | نیرونو" }, { name: "description", content: "با همسایگان خود نیروگاه خورشیدی محله را بسازید و از تولید آن درآمد کسب کنید." }, { property: "og:title", content: "نیروگاه خورشیدی محله خود را بسازید" }, { property: "og:description", content: "نیروگاه‌های محله‌ای نیرونو" }] }),
  component: Page,
});
const process = ["شناسایی مکان", "بررسی ساختمان", "بررسی فنی", "اخذ مجوز", "تعیین ظرفیت", "محاسبه هزینه", "تعریف مدل مالی", "عرضه به ساکنان", "تأمین مالی", "ساخت", "اتصال به شبکه", "بهره‌برداری"];

function Page() {
  return (
    <SiteLayout>
      <section className="bg-primary-deep text-primary-deep-foreground"><div className="mx-auto max-w-7xl px-4 py-20 md:px-6">
        <h1 className="max-w-2xl text-4xl font-extrabold leading-tight md:text-5xl">نیروگاه خورشیدی محله خود را بسازید</h1>
        <p className="mt-5 max-w-xl text-lg opacity-75">ساکنان یک محله با هم مالک یک نیروگاه می‌شوند، برق پاک تولید می‌کنند و از فروش آن درآمد دارند.</p>
        <div className="mt-8 flex gap-3"><Button asChild size="lg" variant="secondary"><Link to="/dashboard/community">داشبورد نیروگاه من</Link></Button><Button asChild size="lg"><Link to="/marketplace/roof/new">پیشنهاد مکان</Link></Button></div>
      </div></section>
      <section className="mx-auto max-w-7xl px-4 py-16 md:px-6">
        <h2 className="text-2xl font-extrabold">مسیر ساخت نیروگاه محله</h2>
        <ol className="mt-8 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">{process.map((s, i) => <li key={s} className="rounded-lg border bg-card p-4"><div className="text-2xl font-extrabold text-primary">{fa(i + 1)}</div><div className="mt-2 text-sm font-medium">{s}</div></li>)}</ol>
      </section>
      <section className="mx-auto max-w-7xl px-4 md:px-6">
        <h2 className="text-2xl font-extrabold">نیروگاه‌های محله‌ای فعال</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">{communityPlants.map((c) => (
          <div key={c.id} className="rounded-lg border bg-card p-6">
            <div className="flex items-start justify-between"><div><h3 className="text-lg font-bold">{c.name}</h3><p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="size-3.5" />{c.location}</p></div><StatusBadge tone={toneFor(c.status)}>{c.status}</StatusBadge></div>
            <div className="mt-5"><div className="mb-1 flex justify-between text-sm"><span>مشارکت ساکنان</span><span className="font-bold">{pct(c.participation)}</span></div><FundingBar value={c.participation} /></div>
            <dl className="mt-5 grid grid-cols-3 gap-3 text-sm"><div><dt className="text-xs text-muted-foreground">ظرفیت</dt><dd className="font-semibold">{fa(c.capacityKw)} کیلووات</dd></div><div><dt className="text-xs text-muted-foreground">تولید</dt><dd className="font-semibold">{fa(c.productionMwh)} MWh</dd></div><div><dt className="text-xs text-muted-foreground">درآمد</dt><dd className="font-semibold">{c.revenue ? toman(c.revenue) : "—"}</dd></div></dl>
          </div>))}</div>
      </section>
    </SiteLayout>
  );
}

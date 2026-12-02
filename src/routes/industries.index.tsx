import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity, ClipboardCheck, Cog, Gauge, HardHat, LineChart, Package, PlugZap, Sun, Workflow } from "lucide-react";
import { SiteLayout } from "@/components/site-shell";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/industries/")({
  head: () => ({ meta: [{ title: "راهکار انرژی خورشیدی برای صنایع | نیرونو" }, { name: "description", content: "از بررسی مصرف تا طراحی، اجرا و پایش نیروگاه خورشیدی برای کارخانه و کسب‌وکار شما." }, { property: "og:title", content: "راهکار انرژی خورشیدی برای کسب‌وکار شما" }, { property: "og:description", content: "خدمات انرژی نیرونو برای صنایع" }] }),
  component: Page,
});
const services: [typeof Sun, string][] = [[Gauge, "بررسی نیاز انرژی"], [Activity, "بررسی مصرف"], [Sun, "بررسی ظرفیت تجدیدپذیر"], [Cog, "طراحی راهکار"], [Workflow, "توسعه پروژه"], [PlugZap, "تأمین انرژی"], [ClipboardCheck, "مدیریت پروژه"], [Package, "تأمین تجهیزات"], [HardHat, "هماهنگی پیمانکاران"], [LineChart, "پایش پروژه"]];
function Page() {
  return (
    <SiteLayout>
      <section className="border-b"><div className="mx-auto max-w-7xl px-4 py-20 md:px-6">
        <h1 className="max-w-3xl text-4xl font-extrabold leading-tight md:text-5xl">راهکار انرژی خورشیدی برای کسب‌وکار شما</h1>
        <p className="mt-5 max-w-2xl text-lg text-muted-foreground">هزینه برق را کاهش دهید، انرژی پایدار داشته باشید و نیرونو پروژه را از تحلیل تا بهره‌برداری مدیریت کند.</p>
        <Button asChild size="lg" className="mt-8"><Link to="/industries/request">درخواست راهکار انرژی</Link></Button>
      </div></section>
      <section className="mx-auto max-w-7xl px-4 py-16 md:px-6">
        <h2 className="text-2xl font-extrabold">خدمات</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">{services.map(([I, t]) => <div key={t} className="rounded-lg border bg-card p-5"><I className="size-7 text-primary" strokeWidth={1.5} /><div className="mt-4 font-semibold">{t}</div></div>)}</div>
      </section>
    </SiteLayout>
  );
}

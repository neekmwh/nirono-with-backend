import { createFileRoute, Link } from "@tanstack/react-router";
import { DashboardShell } from "@/components/dashboard-shell";
import { FundingBar, KpiCard, Panel, StatusBadge, Timeline, toneFor } from "@/components/nirono";
import { AreaTrend } from "@/components/charts";
import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { contractors, industries, milestones, productionSeries, suppliers } from "@/lib/data";
import { fa } from "@/lib/format";

export const Route = createFileRoute("/dashboard/industry")({
  head: () => ({ meta: [{ title: "داشبورد صنعت | نیرونو" }, { name: "description", content: "درخواست‌ها، پروژه‌ها، تولید و وضعیت نیروگاه صنعت شما." }, { property: "og:title", content: "داشبورد صنعت" }, { property: "og:description", content: "مدیریت پروژه انرژی صنعتی" }, { name: "robots", content: "noindex" }] }),
  component: () => (
    <DashboardShell title="داشبورد صنعت — نساجی نخ‌تاب" current="/dashboard/industry" actions={<Button asChild><Link to="/industries/request">درخواست جدید</Link></Button>}>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><KpiCard label="درخواست‌های فعال" value="۲" /><KpiCard label="ظرفیت در حال اجرا" value="۱ مگاوات" /><KpiCard label="پیشرفت پروژه" value="۷۰٪" /><KpiCard label="کاهش هزینه برق" value="۳۸٪" hint="پیش‌بینی سالانه" /></div>
      <Panel title="پروژه‌های صنعتی"><DataTable head={["شرکت", "نیاز", "وضعیت", "پیشرفت"]} rows={industries.map((i) => [i.company, i.need, <StatusBadge key="s" tone={toneFor(i.status)}>{i.status}</StatusBadge>, <div key="p" className="flex w-40 items-center gap-2"><FundingBar value={i.progress} /><span className="text-xs">{fa(i.progress)}٪</span></div>])} /></Panel>
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="تولید انرژی نیروگاه (kWh)" className="lg:col-span-2"><AreaTrend data={productionSeries} x="month" y="kwh" /></Panel>
        <Panel title="گزارش پیشرفت"><Timeline items={milestones.map((m, i) => ({ ...m, done: i < 4 }))} /></Panel>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="پیمانکار پروژه"><div className="font-semibold">{contractors[1]!.name}</div><div className="text-sm text-muted-foreground">{contractors[1]!.categories.join("، ")}</div></Panel>
        <Panel title="تأمین‌کنندگان"><ul className="space-y-1 text-sm">{suppliers.slice(0, 3).map((s) => <li key={s.id}>{s.name} — {s.field}</li>)}</ul></Panel>
      </div>
    </DashboardShell>
  ),
});

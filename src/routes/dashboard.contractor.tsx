import { createFileRoute } from "@tanstack/react-router";
import { DashboardShell } from "@/components/dashboard-shell";
import { FundingBar, KpiCard, Panel, StatusBadge, VerificationBadge } from "@/components/nirono";
import { MatchCard } from "@/components/market-cards";
import { DataTable } from "@/components/data-table";
import { contractors, matches } from "@/lib/data";
import { fa } from "@/lib/format";

export const Route = createFileRoute("/dashboard/contractor")({
  head: () => ({ meta: [{ title: "داشبورد پیمانکار | نیرونو" }, { name: "description", content: "تخصص‌ها، ظرفیت اجرایی، پروژه‌های فعال و پیشنهادی." }, { property: "og:title", content: "داشبورد پیمانکار" }, { property: "og:description", content: "مدیریت پروژه‌های اجرایی" }, { name: "robots", content: "noindex" }] }),
  component: () => {
    const c = contractors[0]!;
    return (
      <DashboardShell title={`داشبورد ${c.name}`} current="/dashboard/contractor" actions={<VerificationBadge verified={c.verified} />}>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><KpiCard label="پروژه‌های فعال" value="۳" /><KpiCard label="ظرفیت اجرایی" value={`${fa(c.capacityMw)} مگاوات`} /><KpiCard label="پروژه‌های انجام‌شده" value={fa(c.projects)} /><KpiCard label="سابقه" value={`${fa(c.years)} سال`} /></div>
        <Panel title="تخصص‌ها"><div className="flex flex-wrap gap-2">{c.categories.map((x) => <StatusBadge key={x} tone="info">{x}</StatusBadge>)}</div></Panel>
        <Panel title="پروژه‌های فعال و گزارش پروژه"><DataTable head={["پروژه", "نقش", "پیشرفت", "گزارش بعدی"]} rows={[["مزرعه خورشیدی اردکان", "EPC", 62, "۱۴۰۵/۰۹/۱۰"], ["نیروگاه مرودشت", "طراحی", 30, "۱۴۰۵/۰۹/۱۵"], ["سقف مورچه‌خورت", "نصب", 15, "۱۴۰۵/۰۹/۲۰"]].map((r) => [r[0], r[1], <div key="p" className="flex w-40 items-center gap-2"><FundingBar value={r[2] as number} /><span className="text-xs">{fa(r[2] as number)}٪</span></div>, r[3]])} /></Panel>
        <h2 className="text-lg font-bold">پروژه‌های پیشنهادی</h2>
        <div className="grid gap-5 lg:grid-cols-2">{matches.slice(0, 2).map((m) => <MatchCard key={m.id} m={m} />)}</div>
      </DashboardShell>
    );
  },
});

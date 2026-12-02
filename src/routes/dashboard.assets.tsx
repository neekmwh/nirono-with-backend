import { createFileRoute, Link } from "@tanstack/react-router";
import { DashboardShell } from "@/components/dashboard-shell";
import { KpiCard, Panel, StatusBadge, toneFor } from "@/components/nirono";
import { AssetCard, MatchCard } from "@/components/market-cards";
import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { assets, collabStatusLabel, collaborationRequests, matches } from "@/lib/data";
import { fa, toman } from "@/lib/format";

export const Route = createFileRoute("/dashboard/assets")({
  head: () => ({ meta: [{ title: "دارایی‌های من | نیرونو" }, { name: "description", content: "وضعیت زمین، سقف و سوله‌های ثبت‌شده و پیشنهادهای همکاری." }, { property: "og:title", content: "داشبورد مالک دارایی" }, { property: "og:description", content: "دارایی‌ها و تطبیق‌ها" }, { name: "robots", content: "noindex" }] }),
  component: () => {
    const mine = assets.slice(0, 4);
    return (
      <DashboardShell title="دارایی‌های من" current="/dashboard/assets" actions={<div className="flex gap-2"><Button asChild variant="outline"><Link to="/marketplace/roof/new">ثبت سقف</Link></Button><Button asChild><Link to="/marketplace/land/new">ثبت زمین</Link></Button></div>}>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><KpiCard label="دارایی‌ها" value={fa(mine.length)} /><KpiCard label="پروژه‌های پیشنهادی" value={fa(matches.length)} /><KpiCard label="درخواست‌های همکاری" value={fa(collaborationRequests.length)} /><KpiCard label="درآمد اجاره سالانه" value={toman(420_000_000)} /></div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">{mine.map((a) => <AssetCard key={a.id} a={a} />)}</div>
        <h2 className="text-lg font-bold">پروژه‌های پیشنهادی</h2>
        <div className="grid gap-5 lg:grid-cols-2">{matches.slice(0, 2).map((m) => <MatchCard key={m.id} m={m} />)}</div>
        <Panel title="درخواست‌های همکاری و قراردادها"><DataTable head={["از طرف", "موضوع", "تاریخ", "وضعیت"]} rows={collaborationRequests.map((r) => [r.from, r.subject, r.date, <StatusBadge key="s" tone={toneFor(collabStatusLabel[r.status])}>{collabStatusLabel[r.status]}</StatusBadge>])} /></Panel>
      </DashboardShell>
    );
  },
});

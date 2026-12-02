import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Banknote, CalendarClock, CheckCircle2, FileText, TrendingUp, Wallet, XCircle } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard-shell";
import { KpiCard, Panel, ProjectStatusBadge, StatusBadge, toneFor } from "@/components/nirono";
import { AreaTrend } from "@/components/charts";
import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getProject, myInvestments, portfolioSeries, transactions } from "@/lib/data";
import { exitEligibility } from "@/lib/rules";
import { estimateReturn, fa, pct, toman } from "@/lib/format";

export const Route = createFileRoute("/dashboard/investor")({
  head: () => ({ meta: [{ title: "داشبورد سرمایه‌گذار | نیرونو" }, { name: "description", content: "پرتفوی، تراکنش‌ها و اسناد سرمایه‌گذاری شما." }, { property: "og:title", content: "داشبورد سرمایه‌گذار" }, { property: "og:description", content: "پرتفوی سرمایه‌گذاری خورشیدی" }, { name: "robots", content: "noindex" }] }),
  component: Investor,
});

function Investor() {
  const rows = myInvestments.map((i) => ({ ...i, p: getProject(i.projectId)! }));
  const total = rows.reduce((s, r) => s + r.amount, 0);
  const profit = rows.reduce((s, r) => s + estimateReturn(r.amount, r.p.contractReturn, r.monthsIn).profit, 0);
  const [exit, setExit] = useState<(typeof rows)[number] | null>(null);
  const el = exit ? exitEligibility(exit.p, exit.monthsIn) : null;
  const exitProfit = exit ? estimateReturn(exit.amount, exit.p.contractReturn, exit.monthsIn).profit : 0;
  const exitPay = exit ? exit.amount + Math.round(exitProfit * (1 - exit.p.exit.penaltyPct / 100)) : 0;

  return (
    <DashboardShell title="داشبورد سرمایه‌گذار" current="/dashboard/investor" actions={<Button asChild><Link to="/projects">سرمایه‌گذاری جدید</Link></Button>}>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <KpiCard label="کل سرمایه‌گذاری" value={toman(total)} icon={<Wallet className="size-4" />} />
        <KpiCard label="ارزش فعلی" value={toman(total + profit)} hint={`+${pct((profit / total) * 100)}`} icon={<TrendingUp className="size-4" />} />
        <KpiCard label="سود ایجادشده" value={toman(profit)} icon={<Banknote className="size-4" />} />
        <KpiCard label="پروژه‌های فعال" value={fa(rows.filter((r) => r.p.status !== "completed").length)} icon={<CheckCircle2 className="size-4" />} />
        <KpiCard label="پروژه‌های پایان‌یافته" value={fa(1)} icon={<FileText className="size-4" />} />
      </div>
      <Panel title="ارزش سرمایه‌گذاری در طول زمان (میلیون تومان)"><AreaTrend data={portfolioSeries} x="month" y="value" y2="invested" /></Panel>
      <Panel title="پروژه‌های من">
        <DataTable head={["پروژه", "مبلغ", "وضعیت پروژه", "بازده", "زمان باقی‌مانده", "پرداخت", ""]} rows={rows.map((r) => [
          <Link key="n" to="/projects/$id" params={{ id: r.p.id }} className="font-medium hover:text-primary">{r.p.name}</Link>, toman(r.amount), <ProjectStatusBadge key="s" status={r.p.status} />, pct(r.p.contractReturn), `${fa(r.p.durationMonths - r.monthsIn)} ماه`, <StatusBadge key="p" tone={toneFor(r.paid)}>{r.paid}</StatusBadge>,
          <Button key="e" size="sm" variant="ghost" onClick={() => setExit(r)}>درخواست خروج زودهنگام</Button>,
        ])} />
      </Panel>
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="تراکنش‌ها" className="lg:col-span-2"><div id="transactions" /><DataTable head={["تاریخ", "نوع", "پروژه", "مبلغ", "وضعیت"]} rows={transactions.map((t) => [t.date, t.type, t.project, toman(t.amount), <StatusBadge key="s" tone={toneFor(t.status)}>{t.status}</StatusBadge>])} /></Panel>
        <div className="space-y-6">
          <Panel title="سررسیدها و رویدادها"><ul className="space-y-3 text-sm">{[["۱۴۰۵/۰۹/۳۰", "واریز سود ماهانه گرمسار"], ["۱۴۰۵/۱۰/۱۵", "شروع نصب پنل‌های اردکان"], ["۱۴۰۵/۱۱/۰۱", "پایان دوره تأمین مالی رفسنجان ۱"]].map(([d, t]) => <li key={t} className="flex gap-3"><CalendarClock className="size-4 shrink-0 text-primary" /><div><div className="font-medium">{t}</div><div className="text-xs text-muted-foreground">{d}</div></div></li>)}</ul></Panel>
          <Panel title="اسناد"><ul className="space-y-2 text-sm">{["قرارداد رفسنجان ۱", "قرارداد اردکان", "رسید پرداخت آبان", "گواهی مشارکت گرمسار"].map((d) => <li key={d} className="flex items-center gap-2"><FileText className="size-4 text-muted-foreground" />{d}.pdf</li>)}</ul></Panel>
        </div>
      </div>

      <Dialog open={!!exit} onOpenChange={(o) => !o && setExit(null)}>
        <DialogContent dir="rtl">
          <DialogHeader><DialogTitle>درخواست خروج زودهنگام</DialogTitle><DialogDescription>{exit?.p.name} — شرایط طبق قرارداد همین پروژه</DialogDescription></DialogHeader>
          {exit && el && <dl className="space-y-3 text-sm">
            <div className="flex items-center gap-2 rounded-md border p-3 font-semibold">{el.ok ? <CheckCircle2 className="size-5 text-success" /> : <XCircle className="size-5 text-destructive" />}{el.ok ? "خروج زودهنگام ممکن است" : "خروج زودهنگام در حال حاضر ممکن نیست"}</div>
            {[["مدت سپری‌شده", `${fa(exit.monthsIn)} ماه`], ["شرایط خروج", el.reason], ["کسر از سود", pct(exit.p.exit.penaltyPct)], ["مبلغ قابل دریافت", el.ok ? toman(exitPay) : "—"]].map(([k, v]) => <div key={k} className="flex justify-between gap-4"><dt className="text-muted-foreground">{k}</dt><dd className="font-medium">{v}</dd></div>)}
          </dl>}
          <DialogFooter><Button variant="ghost" onClick={() => setExit(null)}>انصراف</Button><Button disabled={!el?.ok} onClick={() => { toast.success("درخواست خروج ثبت شد"); setExit(null); }}>ثبت درخواست خروج</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardShell>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard-shell";
import { KpiCard, Panel, StatusBadge, VerificationBadge, toneFor } from "@/components/nirono";
import { MatchCard } from "@/components/market-cards";
import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { matches, suppliers } from "@/lib/data";
import { fa, toman } from "@/lib/format";

export const Route = createFileRoute("/dashboard/supplier")({
  head: () => ({ meta: [{ title: "داشبورد تأمین‌کننده | نیرونو" }, { name: "description", content: "پروفایل شرکت، محصولات، سفارش‌ها و پروژه‌های پیشنهادی." }, { property: "og:title", content: "داشبورد تأمین‌کننده" }, { property: "og:description", content: "مدیریت تأمین تجهیزات" }, { name: "robots", content: "noindex" }] }),
  component: () => {
    const s = suppliers[1]!;
    return (
      <DashboardShell title={`داشبورد ${s.name}`} current="/dashboard/supplier" actions={<VerificationBadge verified={s.verified} />}>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><KpiCard label="سفارش‌های فعال" value="۴" /><KpiCard label="ارزش قراردادها" value={toman(38_000_000_000)} /><KpiCard label="سوابق پروژه" value={fa(s.projects)} /><KpiCard label="امتیاز" value={fa(s.rating, 1)} /></div>
        <Panel title="پروفایل شرکت"><dl className="grid gap-4 text-sm sm:grid-cols-4">{[["حوزه فعالیت", s.field], ["محصولات", s.categories.join("، ")], ["برندها", s.brands.join("، ")], ["محدوده", s.region]].map(([k, v]) => <div key={k}><dt className="text-muted-foreground">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl></Panel>
        <h2 className="text-lg font-bold">پروژه‌های پیشنهادی</h2>
        {matches.filter((m) => m.kind === "supply").map((m) => <MatchCard key={m.id} m={m} />)}
        <Panel title="سفارش‌ها"><DataTable head={["پروژه", "کالا", "تعداد", "مبلغ", "وضعیت", ""]} rows={[["نیروگاه برازجان", "اینورتر ۱۰۰ کیلووات", "۶۰", toman(21_000_000_000), "در انتظار پاسخ"], ["مزرعه خورشیدی اردکان", "اینورتر مرکزی", "۴", toman(17_000_000_000), "پرداخت شده"]].map((r) => [r[0], r[1], r[2], r[3], <StatusBadge key="s" tone={toneFor(r[4]!)}>{r[4]}</StatusBadge>, r[4] === "در انتظار پاسخ" ? <div key="a" className="flex gap-1"><Button size="sm" onClick={() => toast.success("پذیرفته شد")}>قبول</Button><Button size="sm" variant="outline" onClick={() => toast("مذاکره آغاز شد")}>مذاکره</Button><Button size="sm" variant="ghost" onClick={() => toast("رد شد")}>رد</Button></div> : null])} /></Panel>
      </DashboardShell>
    );
  },
});

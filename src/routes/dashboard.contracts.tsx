import { createFileRoute } from "@tanstack/react-router";
import { Download, FileText } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { Panel, StatusBadge, toneFor } from "@/components/nirono";
import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { toman } from "@/lib/format";

export const Route = createFileRoute("/dashboard/contracts")({
  head: () => ({ meta: [{ title: "قراردادها و اسناد | نیرونو" }, { name: "description", content: "قراردادها، رسیدها و اسناد شما." }, { property: "og:title", content: "قراردادها و اسناد" }, { property: "og:description", content: "قراردادها و اسناد" }, { name: "robots", content: "noindex" }] }),
  component: () => (
    <DashboardShell title="قراردادها و اسناد" current="/dashboard/contracts">
      <Panel title="قراردادها"><DataTable head={["عنوان", "طرف قرارداد", "مبلغ", "تاریخ", "وضعیت"]} rows={[["مشارکت مدنی رفسنجان ۱", "شرکت پروژه رفسنجان", toman(200_000_000), "۱۴۰۵/۰۹/۰۳", "تأیید شده"], ["اجاره زمین بم", "مهندسی آفتاب‌گستر", toman(1_200_000_000), "۱۴۰۵/۰۸/۲۸", "در حال مذاکره"], ["تأمین اینورتر برازجان", "توان‌گستر اینورتر", toman(21_000_000_000), "۱۴۰۵/۰۸/۱۵", "تأیید شده"]].map((r) => [...r.slice(0, 4), <StatusBadge key="s" tone={toneFor(r[4]!)}>{r[4]}</StatusBadge>])} /></Panel>
      <Panel title="اسناد و رسیدها"><div id="documents" className="grid gap-2 sm:grid-cols-2">{["رسید پرداخت آذر", "رسید پرداخت آبان", "گواهی مشارکت گرمسار", "صورت‌وضعیت اردکان"].map((d) => <div key={d} className="flex items-center justify-between rounded-md border p-3 text-sm"><span className="flex items-center gap-2"><FileText className="size-4 text-muted-foreground" />{d}.pdf</span><Button size="sm" variant="ghost"><Download className="size-4" /></Button></div>)}</div></Panel>
    </DashboardShell>
  ),
});

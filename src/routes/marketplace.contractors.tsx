import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { SiteLayout } from "@/components/site-shell";
import { EmptyState, PageHeader } from "@/components/nirono";
import { ContractorCard } from "@/components/market-cards";
import { contractors } from "@/lib/data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/marketplace/contractors")({
  head: () => ({ meta: [{ title: "پیمانکاران و متخصصان خورشیدی | نیرونو" }, { name: "description", content: "پیمانکاران EPC، نصب، برق، سازه، نگهداری و بهره‌برداری." }, { property: "og:title", content: "پیمانکاران نیرونو" }, { property: "og:description", content: "پیمانکاران تأییدشده" }] }),
  component: Page,
});
const cats = ["همه", "طراحی", "EPC", "نصب", "برق", "سازه", "نگهداری", "تعمیرات", "مانیتورینگ", "بهره‌برداری"];
function Page() {
  const [c, setC] = useState("همه");
  const list = contractors.filter((s) => c === "همه" || s.categories.includes(c));
  return (
    <SiteLayout>
      <PageHeader title="پیمانکاران و متخصصان" subtitle="تیم‌های اجرایی با سوابق و مدارک بررسی‌شده" />
      <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2">{cats.map((x) => <button key={x} onClick={() => setC(x)} className={cn("whitespace-nowrap rounded-full border px-4 py-1.5 text-sm", c === x ? "border-primary bg-primary text-primary-foreground" : "bg-card")}>{x}</button>)}</div>
        {list.length ? <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{list.map((s) => <ContractorCard key={s.id} c={s} />)}</div> : <EmptyState title="پیمانکاری در این دسته پیدا نشد." />}
      </div>
    </SiteLayout>
  );
}

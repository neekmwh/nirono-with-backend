import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { SiteLayout } from "@/components/site-shell";
import { EmptyState, PageHeader } from "@/components/nirono";
import { SupplierCard } from "@/components/market-cards";
import { suppliers } from "@/lib/data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/marketplace/suppliers")({
  head: () => ({ meta: [{ title: "تأمین‌کنندگان تجهیزات خورشیدی | نیرونو" }, { name: "description", content: "تأمین‌کنندگان تأییدشده پنل، اینورتر، سازه، کابل و باتری." }, { property: "og:title", content: "تأمین‌کنندگان نیرونو" }, { property: "og:description", content: "تأمین‌کنندگان تأییدشده تجهیزات خورشیدی" }] }),
  component: Page,
});
const cats = ["همه", "پنل", "اینورتر", "سازه", "کابل", "تابلو", "تجهیزات حفاظتی", "باتری", "ذخیره انرژی", "مانیتورینگ", "اتصال به شبکه"];
function Page() {
  const [c, setC] = useState("همه");
  const list = suppliers.filter((s) => c === "همه" || s.categories.includes(c));
  return (
    <SiteLayout>
      <PageHeader title="تأمین‌کنندگان" subtitle="تأمین‌کنندگان تجهیزات با نشان «تأیید شده توسط نیرونو»" />
      <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2">{cats.map((x) => <button key={x} onClick={() => setC(x)} className={cn("whitespace-nowrap rounded-full border px-4 py-1.5 text-sm", c === x ? "border-primary bg-primary text-primary-foreground" : "bg-card")}>{x}</button>)}</div>
        {list.length ? <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{list.map((s) => <SupplierCard key={s.id} s={s} />)}</div> : <EmptyState title="تأمین‌کننده‌ای در این دسته پیدا نشد." />}
      </div>
    </SiteLayout>
  );
}

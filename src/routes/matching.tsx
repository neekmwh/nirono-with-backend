import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { SiteLayout } from "@/components/site-shell";
import { PageHeader, StatusBadge } from "@/components/nirono";
import { MatchCard, ContractorCard, SupplierCard } from "@/components/market-cards";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { contractors, matches, suppliers } from "@/lib/data";
import { fa } from "@/lib/format";

export const Route = createFileRoute("/matching")({
  head: () => ({ meta: [{ title: "پیشنهادهای مناسب برای شما | نیرونو" }, { name: "description", content: "موتور تطبیق نیرونو دارایی شما را با پروژه‌ها، پیمانکاران و تأمین‌کنندگان مناسب متصل می‌کند." }, { property: "og:title", content: "موتور تطبیق نیرونو" }, { property: "og:description", content: "پیشنهادهای مناسب برای دارایی شما" }] }),
  component: Page,
});

function Page() {
  const land = matches.filter((m) => m.kind === "land");
  const [roof, setRoof] = useState(10000);
  const kw = Math.round(roof / 10);
  return (
    <SiteLayout>
      <PageHeader title="پیشنهادهای مناسب برای شما" subtitle={`${fa(land.length)} پروژه با زمین شما تطبیق دارند.`} />
      <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
        <Tabs defaultValue="land" dir="rtl">
          <TabsList><TabsTrigger value="land">زمین ↔ پروژه</TabsTrigger><TabsTrigger value="roof">سقف ↔ پروژه</TabsTrigger><TabsTrigger value="supply">تجهیزات ↔ پروژه</TabsTrigger></TabsList>
          <TabsContent value="land" className="mt-6"><p className="mb-4 text-sm text-muted-foreground">سناریو: پروژه نیازمند زمین ۲۰ هکتاری در کرمان — معیارها: موقعیت، مساحت، دسترسی، فاصله شبکه، وضعیت حقوقی، ظرفیت</p><div className="grid gap-5 lg:grid-cols-2">{land.sort((a, b) => b.score - a.score).map((m) => <MatchCard key={m.id} m={m} />)}</div></TabsContent>
          <TabsContent value="roof" className="mt-6 space-y-6">
            <div className="rounded-lg border bg-card p-6"><label className="text-sm text-muted-foreground">مساحت سقف کارخانه (مترمربع)</label><Input type="number" dir="ltr" value={roof} onChange={(e) => setRoof(Number(e.target.value) || 0)} className="mt-2 max-w-xs text-left" />
              <div className="mt-4 flex flex-wrap gap-6"><div><div className="text-xs text-muted-foreground">ظرفیت تقریبی</div><div className="text-2xl font-extrabold text-primary">{fa(kw)} کیلووات</div></div><div><div className="text-xs text-muted-foreground">تولید سالانه</div><div className="text-2xl font-extrabold">{fa(kw * 1650)} kWh</div></div></div></div>
            {matches.filter((m) => m.kind === "roof").map((m) => <MatchCard key={m.id} m={m} />)}
            <h3 className="font-bold">پیمانکاران مناسب</h3><div className="grid gap-5 md:grid-cols-3">{contractors.filter((c) => c.verified).slice(0, 3).map((c) => <ContractorCard key={c.id} c={c} />)}</div>
            <h3 className="font-bold">تأمین‌کنندگان مناسب</h3><div className="grid gap-5 md:grid-cols-3">{suppliers.filter((s) => s.categories.includes("پنل") || s.categories.includes("اینورتر")).map((s) => <SupplierCard key={s.id} s={s} />)}</div>
          </TabsContent>
          <TabsContent value="supply" className="mt-6 space-y-6">
            <p className="text-sm text-muted-foreground">سناریو: پروژه برازجان نیازمند اینورتر — مقایسه بر اساس برند، ظرفیت، موقعیت، سابقه، قیمت و زمان تأمین</p>
            {matches.filter((m) => m.kind === "supply").map((m) => <MatchCard key={m.id} m={m} />)}
            <div className="overflow-x-auto rounded-lg border bg-card"><table className="w-full text-sm"><thead className="bg-muted text-right"><tr>{["تأمین‌کننده", "برند", "ظرفیت", "محدوده", "سابقه", "قیمت هر کیلووات", "زمان تأمین", "وضعیت"].map((h) => <th key={h} className="p-3 font-medium">{h}</th>)}</tr></thead>
              <tbody>{suppliers.filter((s) => s.categories.includes("اینورتر") || s.categories.includes("اتصال به شبکه")).map((s, i) => <tr key={s.id} className="border-t"><td className="p-3 font-medium">{s.name}</td><td className="p-3">{s.brands.join("، ")}</td><td className="p-3">{s.capacity}</td><td className="p-3">{s.region}</td><td className="p-3">{fa(s.projects)} پروژه</td><td className="p-3">{fa(4.2 + i * 0.4, 1)} میلیون تومان</td><td className="p-3">{fa(s.leadDays)} روز</td><td className="p-3"><StatusBadge tone={s.verified ? "success" : "neutral"}>{s.verified ? "تأییدشده" : "در انتظار"}</StatusBadge></td></tr>)}</tbody></table></div>
          </TabsContent>
        </Tabs>
      </div>
    </SiteLayout>
  );
}

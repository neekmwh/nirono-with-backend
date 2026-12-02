import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Search, Sparkles } from "lucide-react";
import { SiteLayout } from "@/components/site-shell";
import { EmptyState, PageHeader, ProjectCard } from "@/components/nirono";
import { AssetCard, ContractorCard, SupplierCard } from "@/components/market-cards";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { assets, contractors, projects, suppliers } from "@/lib/data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/marketplace/")({
  head: () => ({ meta: [{ title: "بازار نیرونو | نیرونو" }, { name: "description", content: "اتصال عرضه و تقاضای تخصصی صنعت خورشیدی: زمین، سقف، سوله، تجهیزات، پیمانکاران و متخصصان." }, { property: "og:title", content: "بازار نیرونو" }, { property: "og:description", content: "بازار تخصصی انرژی خورشیدی با تطبیق هوشمند" }] }),
  component: Market,
});
const cats = ["همه", "زمین", "سقف", "سوله", "تجهیزات", "پیمانکاران", "متخصصان", "خدمات", "پروژه‌ها"] as const;

function Market() {
  const [cat, setCat] = useState<(typeof cats)[number]>("همه");
  const [q, setQ] = useState("");
  const m = (s: string) => !q || s.includes(q);
  const showAssets = ["همه", "زمین", "سقف", "سوله"].includes(cat);
  const a = assets.filter((x) => showAssets && (cat === "همه" || x.type === cat) && m(x.title + x.city + x.province));
  const s = suppliers.filter((x) => ["همه", "تجهیزات", "خدمات"].includes(cat) && m(x.name + x.categories.join() + x.region));
  const c = contractors.filter((x) => ["همه", "پیمانکاران", "متخصصان", "خدمات"].includes(cat) && m(x.name + x.categories.join() + x.regions));
  const p = projects.filter((x) => ["همه", "پروژه‌ها"].includes(cat) && x.status === "funding" && m(x.name + x.city));
  const empty = !a.length && !s.length && !c.length && !p.length;
  return (
    <SiteLayout>
      <PageHeader title="بازار نیرونو" subtitle="اتصال عرضه و تقاضای تخصصی در صنعت انرژی خورشیدی">
        <div className="flex gap-2"><Button asChild variant="outline"><Link to="/matching"><Sparkles className="size-4" />تطبیق هوشمند</Link></Button><Button asChild><Link to="/marketplace/land/new">ثبت دارایی</Link></Button></div>
      </PageHeader>
      <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
        <div className="relative"><Search className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="جستجو در زمین، سقف، تأمین‌کننده، پیمانکار..." className="h-12 pr-10" /></div>
        <div className="mt-4 flex gap-2 overflow-x-auto pb-2">{cats.map((x) => <button key={x} onClick={() => setCat(x)} className={cn("whitespace-nowrap rounded-full border px-4 py-1.5 text-sm", cat === x ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary")}>{x}</button>)}</div>
        {empty && <div className="mt-8"><EmptyState title="موردی پیدا نشد." action={<Button variant="outline" onClick={() => { setQ(""); setCat("همه"); }}>نمایش همه</Button>} /></div>}
        <Section title="زمین و فضاهای قابل نصب" show={a.length > 0}>{a.map((x) => <AssetCard key={x.id} a={x} />)}</Section>
        <Section title="تأمین‌کنندگان تجهیزات" show={s.length > 0} more="/marketplace/suppliers">{s.map((x) => <SupplierCard key={x.id} s={x} />)}</Section>
        <Section title="پیمانکاران و متخصصان" show={c.length > 0} more="/marketplace/contractors">{c.map((x) => <ContractorCard key={x.id} c={x} />)}</Section>
        <Section title="پروژه‌های نیازمند همکاری" show={p.length > 0}>{p.slice(0, 3).map((x) => <ProjectCard key={x.id} p={x} />)}</Section>
      </div>
    </SiteLayout>
  );
}
function Section({ title, show, more, children }: { title: string; show: boolean; more?: "/marketplace/suppliers" | "/marketplace/contractors"; children: React.ReactNode }) {
  if (!show) return null;
  return <section className="mt-10"><div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-bold">{title}</h2>{more && <Button asChild variant="ghost" size="sm"><Link to={more}>مشاهده همه</Link></Button>}</div><div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{children}</div></section>;
}

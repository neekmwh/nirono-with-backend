import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { SiteLayout } from "@/components/site-shell";
import { EmptyState, PageHeader, ProjectCard } from "@/components/nirono";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { projects, projectStatusLabel, type ProjectStatus } from "@/lib/data";
import { fa, toman } from "@/lib/format";

export const Route = createFileRoute("/projects/")({
  head: () => ({ meta: [{ title: "پروژه‌های خورشیدی | نیرونو" }, { name: "description", content: "در پروژه‌های منتخب انرژی خورشیدی ایران مشارکت کنید." }, { property: "og:title", content: "پروژه‌های خورشیدی نیرونو" }, { property: "og:description", content: "فهرست پروژه‌های خورشیدی با بازده، ظرفیت و پیشرفت تأمین مالی." }] }),
  component: ProjectsPage,
});

const sorts = { newest: "جدیدترین", closest: "نزدیک‌ترین به تکمیل سرمایه", capacity: "بیشترین ظرفیت", return: "بیشترین بازده", popular: "محبوب‌ترین" } as const;
type SortKey = keyof typeof sorts;

function ProjectsPage() {
  const [q, setQ] = useState("");
  const [province, setProvince] = useState("all");
  const [statuses, setStatuses] = useState<ProjectStatus[]>([]);
  const [minCap, setMinCap] = useState(0);
  const [minReturn, setMinReturn] = useState(0);
  const [maxMin, setMaxMin] = useState(20_000_000);
  const [maxDuration, setMaxDuration] = useState(48);
  const [minFunded, setMinFunded] = useState(0);
  const [sort, setSort] = useState<SortKey>("newest");

  const list = useMemo(() => {
    const r = projects.filter((p) => (!q || (p.name + p.city + p.province).includes(q)) && (province === "all" || p.province === province) && (!statuses.length || statuses.includes(p.status)) && p.capacityMw >= minCap && p.contractReturn >= minReturn && p.minInvest <= maxMin && p.durationMonths <= maxDuration && (p.raised / p.target) * 100 >= minFunded);
    const f = (p: (typeof r)[number]) => p.raised / p.target;
    return r.sort((a, b) => sort === "newest" ? a.createdAt - b.createdAt : sort === "closest" ? (f(a) >= 1 ? 1 : 0) - (f(b) >= 1 ? 1 : 0) || f(b) - f(a) : sort === "capacity" ? b.capacityMw - a.capacityMw : sort === "return" ? b.contractReturn - a.contractReturn : b.investors - a.investors);
  }, [q, province, statuses, minCap, minReturn, maxMin, maxDuration, minFunded, sort]);

  const reset = () => { setQ(""); setProvince("all"); setStatuses([]); setMinCap(0); setMinReturn(0); setMaxMin(20_000_000); setMaxDuration(48); setMinFunded(0); };

  const filters = (
    <div className="space-y-6">
      <div className="space-y-2"><Label>استان</Label>
        <Select value={province} onValueChange={setProvince}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">همه استان‌ها</SelectItem>{[...new Set(projects.map((p) => p.province))].map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent></Select>
      </div>
      <div className="space-y-2"><Label>وضعیت پروژه</Label>
        {(Object.keys(projectStatusLabel) as ProjectStatus[]).map((s) => (
          <label key={s} className="flex items-center gap-2 text-sm"><Checkbox checked={statuses.includes(s)} onCheckedChange={(c) => setStatuses((x) => c ? [...x, s] : x.filter((y) => y !== s))} />{projectStatusLabel[s]}</label>
        ))}
      </div>
      <Range label="حداقل ظرفیت" value={`${fa(minCap)} مگاوات`} v={minCap} set={setMinCap} max={10} step={1} />
      <Range label="حداقل بازده" value={`${fa(minReturn)}٪`} v={minReturn} set={setMinReturn} max={35} step={1} />
      <Range label="حداقل مبلغ ورود تا" value={toman(maxMin)} v={maxMin} set={setMaxMin} min={5_000_000} max={20_000_000} step={5_000_000} />
      <Range label="حداکثر مدت پروژه" value={`${fa(maxDuration)} ماه`} v={maxDuration} set={setMaxDuration} min={12} max={48} step={6} />
      <Range label="حداقل درصد تأمین مالی" value={`${fa(minFunded)}٪`} v={minFunded} set={setMinFunded} max={100} step={10} />
      <Button variant="ghost" className="w-full" onClick={reset}>پاک کردن فیلترها</Button>
    </div>
  );

  return (
    <SiteLayout>
      <PageHeader title="پروژه‌های خورشیدی" subtitle="در پروژه‌های منتخب انرژی خورشیدی مشارکت کنید." />
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:px-6 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block"><div className="sticky top-24 rounded-lg border bg-card p-5"><h3 className="mb-5 font-semibold">فیلترها</h3>{filters}</div></aside>
        <div>
          <div className="mb-6 flex flex-wrap gap-3">
            <div className="relative min-w-60 flex-1"><Search className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input placeholder="جستجوی پروژه" value={q} onChange={(e) => setQ(e.target.value)} className="pr-9" /></div>
            <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}><SelectTrigger className="w-56"><SelectValue /></SelectTrigger><SelectContent>{Object.entries(sorts).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent></Select>
            <Sheet><SheetTrigger asChild><Button variant="outline" className="lg:hidden"><SlidersHorizontal className="size-4" />فیلترها</Button></SheetTrigger><SheetContent side="right" className="overflow-y-auto"><SheetTitle className="mb-4">فیلترها</SheetTitle>{filters}</SheetContent></Sheet>
          </div>
          <p className="mb-4 text-sm text-muted-foreground">{fa(list.length)} پروژه</p>
          {list.length ? <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">{list.map((p) => <ProjectCard key={p.id} p={p} />)}</div>
            : <EmptyState title="هنوز پروژه‌ای پیدا نشده است." action={<Button variant="outline" onClick={reset}>مشاهده سایر پروژه‌ها</Button>} />}
        </div>
      </div>
    </SiteLayout>
  );
}

function Range({ label, value, v, set, min = 0, max, step }: { label: string; value: string; v: number; set: (n: number) => void; min?: number; max: number; step: number }) {
  return <div className="space-y-3"><div className="flex justify-between text-sm"><Label>{label}</Label><span className="text-muted-foreground">{value}</span></div><Slider dir="rtl" value={[v]} min={min} max={max} step={step} onValueChange={([n]) => set(n ?? min)} /></div>;
}

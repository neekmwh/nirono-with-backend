import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { FileText, MapPin, Users, Zap, ShieldCheck, Download } from "lucide-react";
import { SiteLayout } from "@/components/site-shell";
import { FundingBar, ProjectStatusBadge, Timeline, VerificationBadge } from "@/components/nirono";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getProject, milestones, projectStatusLabel } from "@/lib/data";
import { estimateReturn, fa, pct, toman } from "@/lib/format";

export const Route = createFileRoute("/projects/$id")({
  loader: ({ params }) => { const p = getProject(params.id); if (!p) throw notFound(); return p; },
  head: ({ loaderData: p }) => ({
    meta: p ? [{ title: `${p.name} | نیرونو` }, { name: "description", content: p.summary }, { property: "og:title", content: p.name }, { property: "og:description", content: p.summary }, { property: "og:image", content: p.image }, { name: "twitter:image", content: p.image }] : [{ title: "پروژه یافت نشد" }, { name: "robots", content: "noindex" }],
  }),
  component: ProjectDetail,
});

function ProjectDetail() {
  const p = Route.useLoaderData();
  const progress = (p.raised / p.target) * 100;
  const [amount, setAmount] = useState(p.minInvest * 5);
  const est = estimateReturn(amount, p.contractReturn, p.durationMonths);
  const tooLow = amount < p.minInvest, tooHigh = amount > p.maxInvest;
  const open = p.status === "funding" && progress < 100;

  return (
    <SiteLayout>
      <section className="relative">
        <img src={p.image} alt={p.name} className="h-72 w-full object-cover md:h-96" />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-4 pb-8 text-background md:px-6">
          <ProjectStatusBadge status={p.status} />
          <h1 className="mt-3 text-3xl font-extrabold md:text-4xl">{p.name}</h1>
          <div className="mt-3 flex flex-wrap gap-5 text-sm opacity-90"><span className="flex items-center gap-1"><MapPin className="size-4" />{p.province}، {p.city}</span><span className="flex items-center gap-1"><Zap className="size-4" />{fa(p.capacityMw, 1)} مگاوات</span><span className="flex items-center gap-1"><Users className="size-4" />{fa(p.investors)} سرمایه‌گذار</span></div>
          <div className="mt-4 max-w-md"><FundingBar value={progress} /><div className="mt-1 text-sm">{pct(progress)} تأمین‌شده — {toman(p.raised)} از {toman(p.target)}</div></div>
        </div>
      </section>
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:px-6 lg:grid-cols-[1fr_360px]">
        <Tabs defaultValue="overview" dir="rtl">
          <TabsList className="w-full justify-start overflow-x-auto">
            {([["overview", "معرفی"], ["financial", "مالی"], ["technical", "فنی"], ["legal", "حقوقی"], ["documents", "مدارک"], ["timeline", "زمان‌بندی"]] as [string, string][]).map(([v, l]) => <TabsTrigger key={v} value={v}>{l}</TabsTrigger>)}
          </TabsList>
          <TabsContent value="overview" className="mt-6 space-y-6"><p className="leading-8">{p.summary}</p><Grid rows={[["ظرفیت", `${fa(p.capacityMw, 1)} مگاوات`], ["محل", `${p.province}، ${p.city}`], ["وضعیت", projectStatusLabel[p.status]], ["تعداد سرمایه‌گذار", fa(p.investors)]]} /></TabsContent>
          <TabsContent value="financial" className="mt-6"><Grid rows={[["مبلغ کل", toman(p.target)], ["مبلغ تأمین‌شده", toman(p.raised)], ["حداقل سرمایه", toman(p.minInvest)], ["حداکثر سرمایه", toman(p.maxInvest)], ["بازده مطابق قرارداد", `${pct(p.contractReturn)} سالانه`], ["بازده تخمینی", `${pct(p.estReturn)} سالانه`], ["مدت", `${fa(p.durationMonths)} ماه`], ["خروج زودهنگام", p.exit.note]]} /></TabsContent>
          <TabsContent value="technical" className="mt-6 space-y-4"><Grid rows={[["ظرفیت نصب", `${fa(p.capacityMw * 1000)} کیلووات`], ["تولید سالانه تخمینی", `${fa(p.capacityMw * 1700)} مگاوات‌ساعت`], ["وضعیت ساخت", projectStatusLabel[p.status]]]} /><h4 className="font-semibold">تجهیزات</h4><ul className="list-inside list-disc space-y-1 text-muted-foreground">{p.equipment.map((e) => <li key={e}>{e}</li>)}</ul></TabsContent>
          <TabsContent value="legal" className="mt-6 space-y-3">{p.permits.map((x) => <div key={x} className="flex items-center justify-between rounded-md border p-4"><span className="flex items-center gap-2"><ShieldCheck className="size-4 text-primary" />{x}</span><VerificationBadge verified /></div>)}<div className="rounded-md border p-4 text-sm text-muted-foreground">قرارداد مشارکت مدنی بین سرمایه‌گذاران و شرکت پروژه، با نظارت نیرونو.</div></TabsContent>
          <TabsContent value="documents" className="mt-6 space-y-2">{["طرح توجیهی فنی و اقتصادی", "نمونه قرارداد مشارکت", "گزارش ارزیابی زمین", "مجوزهای پروژه"].map((d) => <div key={d} className="flex items-center justify-between rounded-md border p-4"><span className="flex items-center gap-2"><FileText className="size-4 text-muted-foreground" />{d}.pdf</span><Button variant="ghost" size="sm"><Download className="size-4" />دریافت</Button></div>)}</TabsContent>
          <TabsContent value="timeline" className="mt-6"><Timeline items={milestones.map((m, i) => ({ ...m, done: p.status === "completed" || p.status === "operating" ? true : p.status === "construction" ? i < 4 : m.done }))} /></TabsContent>
        </Tabs>
        <aside><div className="sticky top-24 rounded-lg border bg-card p-6 shadow-sm">
          <h3 className="font-bold">سرمایه‌گذاری در پروژه</h3>
          <label className="mt-5 block text-sm text-muted-foreground">مبلغ سرمایه‌گذاری (تومان)</label>
          <Input type="number" dir="ltr" value={amount} min={p.minInvest} step={p.minInvest} onChange={(e) => setAmount(Number(e.target.value) || 0)} className="mt-2 text-left text-lg font-bold" />
          {(tooLow || tooHigh) && <p className="mt-1 text-xs text-destructive">{tooLow ? `حداقل ${toman(p.minInvest)}` : `حداکثر ${toman(p.maxInvest)}`}</p>}
          <dl className="mt-5 space-y-2.5 border-t pt-5 text-sm">
            <Row k="مبلغ سرمایه" v={toman(amount)} /><Row k="بازده سالانه" v={pct(p.contractReturn)} /><Row k="مدت" v={`${fa(p.durationMonths)} ماه`} /><Row k="سود تقریبی" v={toman(est.profit)} />
            <div className="flex justify-between border-t pt-3 font-bold"><dt>مبلغ نهایی</dt><dd className="text-primary">{toman(est.total)}</dd></div>
          </dl>
          {open ? <Button asChild className="mt-6 w-full" size="lg" disabled={tooLow || tooHigh}><Link to="/invest/$id" params={{ id: p.id }} search={{ amount }}>ادامه سرمایه‌گذاری</Link></Button>
            : <Button className="mt-6 w-full" size="lg" disabled>ظرفیت تأمین مالی تکمیل شده</Button>}
          <p className="mt-3 text-center text-xs text-muted-foreground">محاسبه تقریبی است و بازده نهایی طبق قرارداد پروژه است.</p>
        </div></aside>
      </div>
    </SiteLayout>
  );
}
function Row({ k, v }: { k: string; v: string }) { return <div className="flex justify-between"><dt className="text-muted-foreground">{k}</dt><dd className="font-medium">{v}</dd></div>; }
function Grid({ rows }: { rows: [string, string][] }) {
  return <dl className="grid gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-2">{rows.map(([k, v]) => <div key={k} className="bg-card p-4"><dt className="text-xs text-muted-foreground">{k}</dt><dd className="mt-1 font-semibold">{v}</dd></div>)}</dl>;
}

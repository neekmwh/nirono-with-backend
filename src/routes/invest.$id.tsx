import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { CheckCircle2, CreditCard } from "lucide-react";
import { toast } from "sonner";
import { SiteLayout } from "@/components/site-shell";
import { Stepper } from "@/components/nirono";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { getProject } from "@/lib/data";
import { estimateReturn, fa, pct, toman } from "@/lib/format";
import { useSession } from "@/lib/session";

export const Route = createFileRoute("/invest/$id")({
  validateSearch: (s: Record<string, unknown>) => ({ amount: Number(s["amount"]) || 0 }),
  loader: ({ params }) => { const p = getProject(params.id); if (!p) throw notFound(); return p; },
  head: () => ({ meta: [{ title: "سرمایه‌گذاری | نیرونو" }, { name: "description", content: "فرآیند مرحله‌به‌مرحله سرمایه‌گذاری در پروژه خورشیدی." }, { property: "og:title", content: "سرمایه‌گذاری در نیرونو" }, { property: "og:description", content: "سرمایه‌گذاری امن در پروژه‌های خورشیدی" }, { name: "robots", content: "noindex" }] }),
  component: InvestFlow,
});

const steps = ["مشاهده پروژه", "انتخاب مبلغ", "بررسی اطلاعات", "تأیید قرارداد", "پرداخت", "تأیید سرمایه‌گذاری"];

function InvestFlow() {
  const p = Route.useLoaderData();
  const { amount: initial } = Route.useSearch();
  const { user } = useSession();
  const [step, setStep] = useState(1);
  const [amount, setAmount] = useState(Math.max(initial, p.minInvest));
  const [agree, setAgree] = useState(false);
  const est = estimateReturn(amount, p.contractReturn, p.durationMonths);
  const valid = amount >= p.minInvest && amount <= p.maxInvest;

  return (
    <SiteLayout>
      <div className="mx-auto max-w-3xl px-4 py-10 md:px-6">
        <Stepper steps={steps} current={step} />
        <div className="mt-8 rounded-lg border bg-card p-6 md:p-8">
          <div className="mb-6 flex items-center gap-4 border-b pb-5"><img src={p.image} alt="" className="size-16 rounded-md object-cover" /><div><div className="font-bold">{p.name}</div><div className="text-sm text-muted-foreground">بازده {pct(p.contractReturn)} · {fa(p.durationMonths)} ماه</div></div></div>
          {step === 1 && <div className="space-y-4"><h2 className="text-xl font-bold">مبلغ سرمایه‌گذاری را انتخاب کنید</h2>
            <Input type="number" dir="ltr" value={amount} onChange={(e) => setAmount(Number(e.target.value) || 0)} className="text-left text-xl font-bold" />
            <div className="flex flex-wrap gap-2">{[1, 5, 10, 50].map((m) => <Button key={m} variant="outline" size="sm" onClick={() => setAmount(p.minInvest * m)}>{toman(p.minInvest * m)}</Button>)}</div>
            {!valid && <p className="text-sm text-destructive">مبلغ باید بین {toman(p.minInvest)} و {toman(p.maxInvest)} باشد.</p>}
            <Next disabled={!valid} onClick={() => setStep(2)} /></div>}
          {step === 2 && <div className="space-y-4"><h2 className="text-xl font-bold">بررسی اطلاعات</h2>
            <dl className="space-y-3 text-sm">{[["سرمایه‌گذار", user?.name ?? "کاربر مهمان"], ["مبلغ", toman(amount)], ["سود تقریبی", toman(est.profit)], ["مبلغ نهایی تقریبی", toman(est.total)], ["شرایط خروج", p.exit.note]].map(([k, v]) => <div key={k} className="flex justify-between border-b pb-2"><dt className="text-muted-foreground">{k}</dt><dd className="font-medium">{v}</dd></div>)}</dl>
            <Nav back={() => setStep(1)} next={() => setStep(3)} /></div>}
          {step === 3 && <div className="space-y-4"><h2 className="text-xl font-bold">تأیید شرایط و قرارداد</h2>
            <div className="h-48 overflow-y-auto rounded-md border bg-muted/50 p-4 text-sm leading-7 text-muted-foreground">این قرارداد مشارکت مدنی میان سرمایه‌گذار و شرکت پروژه «{p.name}» منعقد می‌شود. سود طبق نرخ {pct(p.contractReturn)} سالانه و به‌صورت دوره‌ای پرداخت می‌شود. خروج زودهنگام: {p.exit.note}. ریسک‌های فنی و بازار در طرح توجیهی پروژه شرح داده شده است.</div>
            <label className="flex items-center gap-2 text-sm"><Checkbox checked={agree} onCheckedChange={(c) => setAgree(!!c)} />شرایط و قرارداد را خواندم و می‌پذیرم.</label>
            <Nav back={() => setStep(2)} next={() => setStep(4)} disabled={!agree} /></div>}
          {step === 4 && <div className="space-y-4"><h2 className="text-xl font-bold">پرداخت</h2>
            <div className="flex items-center justify-between rounded-md border p-4"><span className="flex items-center gap-2"><CreditCard className="size-5 text-primary" />درگاه پرداخت شاپرک</span><span className="font-bold">{toman(amount)}</span></div>
            <p className="text-xs text-muted-foreground">نسخه آزمایشی: پرداخت واقعی انجام نمی‌شود.</p>
            <Nav back={() => setStep(3)} next={() => { setStep(5); toast.success("سرمایه‌گذاری با موفقیت ثبت شد"); }} label="پرداخت" /></div>}
          {step === 5 && <div className="flex flex-col items-center gap-4 py-6 text-center"><CheckCircle2 className="size-16 text-primary" /><h2 className="text-2xl font-bold">سرمایه‌گذاری شما تأیید شد</h2><p className="text-muted-foreground">{toman(amount)} در {p.name}. قرارداد و رسید در داشبورد شما در دسترس است.</p>
            <Button asChild size="lg"><Link to="/dashboard/investor">مشاهده در داشبورد</Link></Button></div>}
        </div>
      </div>
    </SiteLayout>
  );
}
function Next({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) { return <div className="flex justify-end pt-2"><Button onClick={onClick} disabled={disabled}>ادامه</Button></div>; }
function Nav({ back, next, disabled, label = "ادامه" }: { back: () => void; next: () => void; disabled?: boolean; label?: string }) {
  return <div className="flex justify-between pt-2"><Button variant="ghost" onClick={back}>بازگشت</Button><Button onClick={next} disabled={disabled}>{label}</Button></div>;
}

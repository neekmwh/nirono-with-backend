import { Link } from "@tanstack/react-router";
import { BadgeCheck, Check, Clock, MapPin, Zap, Inbox, AlertTriangle, Sun } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { fa, pct, toman } from "@/lib/format";
import { projectStatusLabel, type Project } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function Logo({ light }: { light?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2">
      <span className="grid size-8 place-items-center rounded-md bg-primary text-primary-foreground"><Sun className="size-5" /></span>
      <span className={cn("text-xl font-extrabold tracking-tight", light ? "text-primary-deep-foreground" : "text-primary-deep")}>نیرونو</span>
    </Link>
  );
}

type Tone = "success" | "warning" | "danger" | "info" | "neutral";
const toneCls: Record<Tone, string> = {
  success: "bg-success/12 text-success border-success/25",
  warning: "bg-warning/15 text-foreground border-warning/40",
  danger: "bg-destructive/10 text-destructive border-destructive/25",
  info: "bg-info/10 text-info border-info/25",
  neutral: "bg-muted text-muted-foreground border-border",
};
export function StatusBadge({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return <span className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap", toneCls[tone])}>{children}</span>;
}
export const toneFor = (s: string): Tone =>
  /رد|ناموفق|غیرفعال/.test(s) ? "danger" : /انتظار|بررسی|مذاکره|تأمین مالی|مجوز|ساخت|طراحی/.test(s) ? "warning" : /تأیید|موفق|بهره‌برداری|متصل|پذیرفته|پرداخت شده|اجرا/.test(s) ? "success" : /تطبیق|ثبت/.test(s) ? "info" : "neutral";
export function ProjectStatusBadge({ status }: { status: Project["status"] }) {
  const t: Record<Project["status"], Tone> = { funding: "warning", construction: "info", operating: "success", completed: "neutral" };
  return <StatusBadge tone={t[status]}>{projectStatusLabel[status]}</StatusBadge>;
}
export function VerificationBadge({ verified }: { verified: boolean }) {
  return verified ? (
    <StatusBadge tone="success"><BadgeCheck className="size-3.5" />تأیید شده توسط نیرونو</StatusBadge>
  ) : (
    <StatusBadge tone="neutral"><Clock className="size-3.5" />در انتظار بررسی</StatusBadge>
  );
}

export function FundingBar({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-full bg-muted", className)}>
      <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${Math.min(100, value)}%` }} />
    </div>
  );
}

export function KpiCard({ label, value, hint, icon }: { label: string; value: string; hint?: string; icon?: ReactNode }) {
  return (
    <div className="rounded-lg border bg-card p-5">
      <div className="flex items-center justify-between text-sm text-muted-foreground">{label}{icon && <span className="text-primary">{icon}</span>}</div>
      <div className="mt-2 text-2xl font-bold tracking-tight">{value}</div>
      {hint && <div className="mt-1 text-xs text-success">{hint}</div>}
    </div>
  );
}

export function Panel({ title, action, children, className }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-lg border bg-card", className)}>
      {title && <header className="flex items-center justify-between border-b px-5 py-3.5"><h3 className="font-semibold">{title}</h3>{action}</header>}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function ProjectCard({ p }: { p: Project }) {
  const progress = (p.raised / p.target) * 100;
  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border bg-card transition-shadow hover:shadow-md">
      <div className="relative aspect-[16/9] overflow-hidden bg-muted">
        <img src={p.image} alt={p.name} loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
        <div className="absolute top-3 right-3"><ProjectStatusBadge status={p.status} /></div>
      </div>
      <div className="flex flex-1 flex-col gap-4 p-5">
        <div>
          <h3 className="font-bold leading-snug">{p.name}</h3>
          <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="size-3.5" />{p.province}، {p.city}</p>
        </div>
        <div>
          <div className="mb-1.5 flex justify-between text-sm"><span className="font-semibold">{toman(p.raised)}</span><span className="text-primary font-bold">{pct(progress)}</span></div>
          <FundingBar value={progress} />
          <div className="mt-1.5 text-xs text-muted-foreground">از {toman(p.target)}</div>
        </div>
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <Stat k="ظرفیت" v={`${fa(p.capacityMw, 1)} مگاوات`} />
          <Stat k="بازده سالانه" v={pct(p.contractReturn)} />
          <Stat k="حداقل سرمایه" v={toman(p.minInvest)} />
          <Stat k="مدت" v={`${fa(p.durationMonths)} ماه`} />
        </dl>
        <Button asChild className="mt-auto w-full" variant="outline"><Link to="/projects/$id" params={{ id: p.id }}>مشاهده پروژه</Link></Button>
      </div>
    </article>
  );
}
function Stat({ k, v }: { k: string; v: string }) {
  return <div><dt className="text-xs text-muted-foreground">{k}</dt><dd className="font-semibold">{v}</dd></div>;
}

export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="flex w-full items-center gap-2 overflow-x-auto pb-2">
      {steps.map((s, i) => (
        <li key={s} className="flex flex-1 min-w-fit items-center gap-2">
          <span className={cn("grid size-7 shrink-0 place-items-center rounded-full border text-xs font-bold", i < current ? "bg-primary text-primary-foreground border-primary" : i === current ? "border-primary text-primary" : "text-muted-foreground")}>
            {i < current ? <Check className="size-4" /> : fa(i + 1)}
          </span>
          <span className={cn("text-sm whitespace-nowrap", i === current ? "font-semibold" : "text-muted-foreground")}>{s}</span>
          {i < steps.length - 1 && <span className={cn("h-px min-w-6 flex-1", i < current ? "bg-primary" : "bg-border")} />}
        </li>
      ))}
    </ol>
  );
}

export function Timeline({ items }: { items: { title: string; done: boolean; date?: string }[] }) {
  return (
    <ol className="relative space-y-5 border-r pr-6">
      {items.map((m) => (
        <li key={m.title} className="relative">
          <span className={cn("absolute -right-[31px] top-0.5 grid size-4 place-items-center rounded-full border-2", m.done ? "border-primary bg-primary" : "border-border bg-card")} />
          <div className={cn("font-medium", !m.done && "text-muted-foreground")}>{m.title}</div>
          {m.date && <div className="text-xs text-muted-foreground">{m.date}</div>}
        </li>
      ))}
    </ol>
  );
}

export function EmptyState({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-12 text-center">
      <Inbox className="size-10 text-muted-foreground" />
      <p className="font-medium">{title}</p>
      {action}
    </div>
  );
}
export function ErrorState({ onRetry }: { onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-destructive/30 p-12 text-center">
      <AlertTriangle className="size-10 text-destructive" />
      <p className="font-medium">خطایی رخ داد. دوباره تلاش کنید.</p>
      {onRetry && <Button variant="outline" onClick={onRetry}>تلاش دوباره</Button>}
    </div>
  );
}
export function CardSkeleton() {
  return <div className="space-y-3 rounded-lg border p-5"><Skeleton className="aspect-video w-full" /><Skeleton className="h-4 w-2/3" /><Skeleton className="h-3 w-1/2" /><Skeleton className="h-2 w-full" /></div>;
}

export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <div className="border-b bg-card">
      <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-4 px-4 py-10 md:px-6">
        <div><h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">{title}</h1>{subtitle && <p className="mt-2 text-muted-foreground">{subtitle}</p>}</div>
        {children}
      </div>
    </div>
  );
}

export function MatchScore({ score }: { score: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="relative grid size-14 place-items-center rounded-full" style={{ background: `conic-gradient(var(--primary) ${score * 3.6}deg, var(--muted) 0)` }}>
        <div className="grid size-11 place-items-center rounded-full bg-card text-sm font-extrabold text-primary">{pct(score)}</div>
      </div>
      <span className="text-sm font-semibold">تطبیق</span>
    </div>
  );
}
export { Zap };

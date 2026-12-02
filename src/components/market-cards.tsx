import { Link } from "@tanstack/react-router";
import { Check, MapPin, Star } from "lucide-react";
import { toast } from "sonner";
import { MatchScore, StatusBadge, VerificationBadge, toneFor } from "@/components/nirono";
import { Button } from "@/components/ui/button";
import { assetStatusLabel, type Asset, type Contractor, type Match, type Supplier } from "@/lib/data";
import { fa } from "@/lib/format";

export function AssetCard({ a }: { a: Asset }) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border bg-card p-5">
      <div className="flex items-center justify-between"><StatusBadge tone="info">{a.type}</StatusBadge><StatusBadge tone={toneFor(assetStatusLabel[a.status])}>{assetStatusLabel[a.status]}</StatusBadge></div>
      <h3 className="font-bold">{a.title}</h3>
      <p className="flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="size-3.5" />{a.province}، {a.city}</p>
      <dl className="grid grid-cols-2 gap-2 text-sm"><div><dt className="text-xs text-muted-foreground">مساحت</dt><dd className="font-semibold">{fa(a.area)} m²</dd></div><div><dt className="text-xs text-muted-foreground">ظرفیت تقریبی</dt><dd className="font-semibold">{fa(a.estMw, 2)} مگاوات</dd></div></dl>
      <VerificationBadge verified={a.verified} />
    </div>
  );
}
export function SupplierCard({ s }: { s: Supplier }) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border bg-card p-5">
      <div className="flex items-start justify-between gap-2"><div><h3 className="font-bold">{s.name}</h3><p className="text-sm text-muted-foreground">{s.field}</p></div><span className="flex items-center gap-1 text-sm font-semibold"><Star className="size-4 fill-sun text-sun" />{fa(s.rating, 1)}</span></div>
      <div className="flex flex-wrap gap-1.5">{s.categories.map((c) => <StatusBadge key={c}>{c}</StatusBadge>)}</div>
      <dl className="grid grid-cols-2 gap-2 text-sm"><div><dt className="text-xs text-muted-foreground">برندها</dt><dd className="font-medium">{s.brands.join("، ")}</dd></div><div><dt className="text-xs text-muted-foreground">ظرفیت تأمین</dt><dd className="font-medium">{s.capacity}</dd></div><div><dt className="text-xs text-muted-foreground">محدوده</dt><dd className="font-medium">{s.region}</dd></div><div><dt className="text-xs text-muted-foreground">زمان تأمین / سوابق</dt><dd className="font-medium">{fa(s.leadDays)} روز · {fa(s.projects)} پروژه</dd></div></dl>
      <div className="mt-auto flex items-center justify-between"><VerificationBadge verified={s.verified} /><Button size="sm" variant="outline" onClick={() => toast.success("درخواست همکاری ارسال شد")}>درخواست همکاری</Button></div>
    </div>
  );
}
export function ContractorCard({ c }: { c: Contractor }) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border bg-card p-5">
      <div className="flex items-start justify-between"><h3 className="font-bold">{c.name}</h3><span className="flex items-center gap-1 text-sm font-semibold"><Star className="size-4 fill-sun text-sun" />{fa(c.rating, 1)}</span></div>
      <div className="flex flex-wrap gap-1.5">{c.categories.map((x) => <StatusBadge key={x}>{x}</StatusBadge>)}</div>
      <dl className="grid grid-cols-3 gap-2 text-sm"><div><dt className="text-xs text-muted-foreground">سابقه</dt><dd className="font-semibold">{fa(c.years)} سال</dd></div><div><dt className="text-xs text-muted-foreground">پروژه‌ها</dt><dd className="font-semibold">{fa(c.projects)}</dd></div><div><dt className="text-xs text-muted-foreground">ظرفیت اجرا</dt><dd className="font-semibold">{fa(c.capacityMw)} MW</dd></div></dl>
      <p className="text-sm text-muted-foreground">مناطق: {c.regions}</p>
      <div className="mt-auto flex items-center justify-between"><VerificationBadge verified={c.verified} /><Button size="sm" variant="outline" onClick={() => toast.success("درخواست همکاری ارسال شد")}>درخواست همکاری</Button></div>
    </div>
  );
}
export function MatchCard({ m }: { m: Match }) {
  return (
    <div className="rounded-lg border bg-card p-6">
      <p className="mb-4 rounded-md bg-accent px-3 py-2 text-sm text-accent-foreground">این پروژه با دارایی شما تطبیق داده شده است.</p>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><h3 className="text-lg font-bold">{m.project}</h3><p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="size-3.5" />{m.location}</p></div>
        <MatchScore score={m.score} />
      </div>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2"><div className="rounded-md border p-3"><dt className="text-xs text-muted-foreground">نیاز پروژه</dt><dd className="font-semibold">{m.need}</dd></div><div className="rounded-md border p-3"><dt className="text-xs text-muted-foreground">{m.kind === "supply" ? "تأمین‌کننده پیشنهادی" : "دارایی شما"}</dt><dd className="font-semibold">{m.asset}</dd></div></dl>
      <ul className="mt-4 space-y-1.5 text-sm">{m.reasons.map((r) => <li key={r} className="flex items-center gap-2"><Check className="size-4 text-primary" />{r}</li>)}</ul>
      <div className="mt-5 flex gap-2"><Button asChild variant="outline"><Link to="/projects/$id" params={{ id: m.projectId }}>مشاهده تطبیق</Link></Button><Button onClick={() => toast.success("درخواست همکاری ارسال شد", { description: "طرف مقابل می‌تواند آن را بپذیرد، رد کند یا مذاکره کند." })}>درخواست همکاری</Button></div>
    </div>
  );
}

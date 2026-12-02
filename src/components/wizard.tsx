import { useState, type ReactNode } from "react";
import { Stepper } from "@/components/nirono";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export type Field = { name: string; label: string; type?: "text" | "number" | "select" | "textarea" | "file"; options?: string[] };
export type WizardStep = { title: string; fields: Field[] };

/** Generic multi-step form: steps of fields, then a review step. */
export function Wizard({ steps, submitLabel, onSubmit, done }: { steps: WizardStep[]; submitLabel: string; onSubmit: (v: Record<string, string>) => void; done?: ReactNode }) {
  const [i, setI] = useState(0);
  const [v, setV] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const titles = [...steps.map((s) => s.title), "بررسی نهایی"];
  const step = steps[i];
  if (sent && done) return <>{done}</>;
  return (
    <div>
      <Stepper steps={titles} current={i} />
      <div className="mt-8 rounded-lg border bg-card p-6 md:p-8">
        <h2 className="mb-6 text-xl font-bold">{titles[i]}</h2>
        {step ? (
          <div className="grid gap-5 sm:grid-cols-2">
            {step.fields.map((f) => (
              <div key={f.name} className={f.type === "textarea" || f.type === "file" ? "space-y-2 sm:col-span-2" : "space-y-2"}>
                <Label htmlFor={f.name}>{f.label}</Label>
                {f.type === "select" ? (
                  <Select value={v[f.name] ?? ""} onValueChange={(x) => setV({ ...v, [f.name]: x })}><SelectTrigger id={f.name}><SelectValue placeholder="انتخاب کنید" /></SelectTrigger><SelectContent>{f.options?.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent></Select>
                ) : f.type === "textarea" ? (
                  <Textarea id={f.name} value={v[f.name] ?? ""} onChange={(e) => setV({ ...v, [f.name]: e.target.value })} />
                ) : f.type === "file" ? (
                  <label className="flex cursor-pointer flex-col items-center gap-1 rounded-md border border-dashed p-6 text-sm text-muted-foreground hover:border-primary">
                    <input id={f.name} type="file" multiple className="hidden" onChange={(e) => setV({ ...v, [f.name]: Array.from(e.target.files ?? []).map((x) => x.name).join("، ") })} />
                    {v[f.name] || "برای بارگذاری فایل کلیک کنید"}
                  </label>
                ) : (
                  <Input id={f.name} type={f.type ?? "text"} value={v[f.name] ?? ""} onChange={(e) => setV({ ...v, [f.name]: e.target.value })} />
                )}
              </div>
            ))}
          </div>
        ) : (
          <dl className="divide-y text-sm">
            {steps.flatMap((s) => s.fields).map((f) => <div key={f.name} className="flex justify-between gap-4 py-2.5"><dt className="text-muted-foreground">{f.label}</dt><dd className="font-medium">{v[f.name] || "—"}</dd></div>)}
          </dl>
        )}
        <div className="mt-8 flex justify-between">
          <Button variant="ghost" disabled={i === 0} onClick={() => setI(i - 1)}>بازگشت</Button>
          {step ? <Button onClick={() => setI(i + 1)}>ادامه</Button> : <Button onClick={() => { onSubmit(v); setSent(true); }}>{submitLabel}</Button>}
        </div>
      </div>
    </div>
  );
}

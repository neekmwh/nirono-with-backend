import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { SiteLayout } from "@/components/site-shell";
import { Wizard } from "@/components/wizard";
import { Button } from "@/components/ui/button";
import { provinces } from "@/lib/data";

export const Route = createFileRoute("/marketplace/roof/new")({
  head: () => ({ meta: [{ title: "ثبت سقف یا سوله | نیرونو" }, { name: "description", content: "سقف یا سوله خود را برای نصب نیروگاه خورشیدی ثبت کنید." }, { property: "og:title", content: "ثبت سقف و سوله در نیرونو" }, { property: "og:description", content: "از سقف خود درآمد بسازید." }] }),
  component: () => (
    <SiteLayout><div className="mx-auto max-w-4xl px-4 py-10 md:px-6">
      <h1 className="mb-8 text-3xl font-extrabold">ثبت سقف / سوله</h1>
      <Wizard submitLabel="درخواست بررسی ظرفیت" onSubmit={() => toast.success("درخواست بررسی ظرفیت ثبت شد")} steps={[
        { title: "موقعیت و مالکیت", fields: [{ name: "province", label: "استان", type: "select", options: provinces }, { name: "city", label: "شهر" }, { name: "ownership", label: "مالکیت", type: "select", options: ["مالک", "مستأجر", "شرکتی"] }, { name: "access", label: "دسترسی به سقف", type: "select", options: ["پله ثابت", "نردبان", "نیازمند جرثقیل"] }] },
        { title: "مشخصات ساختمان", fields: [{ name: "area", label: "مساحت (مترمربع)", type: "number" }, { name: "building", label: "نوع ساختمان", type: "select", options: ["سوله صنعتی", "مسکونی", "تجاری", "اداری", "پارکینگ"] }, { name: "roof", label: "نوع سقف", type: "select", options: ["ساندویچ پنل", "بتنی", "شیروانی", "ایرانیت"] }, { name: "age", label: "سن ساختمان (سال)", type: "number" }, { name: "structure", label: "وضعیت سازه", type: "select", options: ["عالی", "خوب", "نیازمند بررسی"] }] },
        { title: "تصاویر", fields: [{ name: "photos", label: "تصاویر سقف", type: "file" }] },
      ]} done={<div className="flex flex-col items-center gap-4 rounded-lg border bg-card p-12 text-center"><CheckCircle2 className="size-14 text-primary" /><h2 className="text-2xl font-bold">درخواست بررسی ظرفیت ثبت شد</h2><p className="text-muted-foreground">ظرفیت تقریبی قابل نصب: هر ۱۰ مترمربع حدود ۱ کیلووات. کارشناس نیرونو برای بازدید هماهنگ می‌کند.</p><Button asChild><Link to="/matching">پیشنهادهای مناسب</Link></Button></div>} />
    </div></SiteLayout>
  ),
});

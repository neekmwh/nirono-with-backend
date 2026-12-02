import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { SiteLayout } from "@/components/site-shell";
import { Wizard } from "@/components/wizard";
import { Button } from "@/components/ui/button";
import { provinces } from "@/lib/data";

export const Route = createFileRoute("/industries/request")({
  head: () => ({ meta: [{ title: "درخواست راهکار انرژی | نیرونو" }, { name: "description", content: "فرم درخواست راهکار انرژی خورشیدی برای صنایع." }, { property: "og:title", content: "درخواست راهکار انرژی" }, { property: "og:description", content: "نیاز انرژی خود را ثبت کنید." }] }),
  component: () => (
    <SiteLayout><div className="mx-auto max-w-4xl px-4 py-10 md:px-6">
      <h1 className="mb-8 text-3xl font-extrabold">درخواست راهکار انرژی</h1>
      <Wizard submitLabel="ارسال درخواست" onSubmit={() => toast.success("درخواست شما ثبت شد")} steps={[
        { title: "اطلاعات شرکت", fields: [{ name: "company", label: "نام شرکت" }, { name: "contact", label: "نام رابط" }, { name: "phone", label: "شماره تماس" }, { name: "sector", label: "حوزه صنعت", type: "select", options: ["فولاد و فلزات", "نساجی", "غذایی", "شیمیایی", "سیمان", "سایر"] }] },
        { title: "مصرف انرژی", fields: [{ name: "kwh", label: "مصرف ماهانه (کیلووات‌ساعت)", type: "number" }, { name: "bill", label: "هزینه ماهانه برق (تومان)", type: "number" }, { name: "bills", label: "قبوض برق", type: "file" }] },
        { title: "موقعیت", fields: [{ name: "province", label: "استان", type: "select", options: provinces }, { name: "city", label: "شهر" }] },
        { title: "نوع فضا", fields: [{ name: "space", label: "نوع فضا", type: "select", options: ["ساختمان", "زمین", "سقف", "سوله"] }, { name: "area", label: "مساحت (مترمربع)", type: "number" }] },
        { title: "نیاز انرژی", fields: [{ name: "share", label: "سهم موردنظر از مصرف", type: "select", options: ["۲۵٪", "۵۰٪", "۷۵٪", "۱۰۰٪"] }] },
        { title: "هدف پروژه", fields: [{ name: "goal", label: "هدف", type: "select", options: ["کاهش هزینه", "پایداری تأمین", "اهداف زیست‌محیطی", "سرمایه‌گذاری"] }, { name: "notes", label: "توضیحات", type: "textarea" }] },
      ]} done={<div className="flex flex-col items-center gap-4 rounded-lg border bg-card p-12 text-center"><CheckCircle2 className="size-14 text-primary" /><h2 className="text-2xl font-bold">درخواست شما ارسال شد</h2><p className="text-muted-foreground">کارشناسان نیرونو ظرف ۴۸ ساعت با شما تماس می‌گیرند.</p><Button asChild><Link to="/dashboard/industry">ورود به داشبورد صنعت</Link></Button></div>} />
    </div></SiteLayout>
  ),
});

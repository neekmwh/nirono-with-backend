import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { SiteLayout } from "@/components/site-shell";
import { Wizard } from "@/components/wizard";
import { Button } from "@/components/ui/button";
import { provinces } from "@/lib/data";

export const Route = createFileRoute("/marketplace/land/new")({
  head: () => ({ meta: [{ title: "ثبت زمین | نیرونو" }, { name: "description", content: "زمین خود را برای توسعه نیروگاه خورشیدی ثبت کنید." }, { property: "og:title", content: "ثبت زمین در نیرونو" }, { property: "og:description", content: "زمین خود را به پروژه خورشیدی متصل کنید." }] }),
  component: () => (
    <SiteLayout><div className="mx-auto max-w-4xl px-4 py-10 md:px-6">
      <h1 className="text-3xl font-extrabold">ثبت زمین</h1>
      <p className="mb-8 mt-2 text-muted-foreground">پس از بررسی، زمین شما با پروژه‌های مناسب تطبیق داده می‌شود. <Link to="/marketplace/roof/new" className="text-primary">سقف یا سوله دارید؟</Link></p>
      <Wizard submitLabel="ثبت زمین برای بررسی" onSubmit={() => toast.success("زمین ثبت شد", { description: "وضعیت: در حال بررسی" })} steps={[
        { title: "اطلاعات موقعیت", fields: [{ name: "province", label: "استان", type: "select", options: provinces }, { name: "city", label: "شهر" }, { name: "coords", label: "موقعیت روی نقشه (مختصات)" }] },
        { title: "مشخصات", fields: [{ name: "area", label: "مساحت (مترمربع)", type: "number" }, { name: "ownership", label: "نوع مالکیت", type: "select", options: ["شخصی", "شرکتی", "دولتی", "وقفی"] }, { name: "deed", label: "وضعیت سند", type: "select", options: ["سند تک‌برگ", "سند منگوله‌دار", "قولنامه‌ای", "در حال اخذ"] }, { name: "usage", label: "کاربری", type: "select", options: ["کشاورزی", "بایر", "صنعتی", "سایر"] }] },
        { title: "زیرساخت", fields: [{ name: "gridKm", label: "فاصله تا شبکه (کیلومتر)", type: "number" }, { name: "road", label: "دسترسی جاده‌ای", type: "select", options: ["آسفالته", "خاکی", "بدون دسترسی"] }, { name: "conn", label: "وضعیت اتصال", type: "select", options: ["پست نزدیک موجود", "نیازمند خط جدید", "نامشخص"] }] },
        { title: "مدارک", fields: [{ name: "deedFile", label: "سند", type: "file" }, { name: "photos", label: "تصاویر", type: "file" }, { name: "other", label: "مدارک مرتبط", type: "file" }] },
      ]} done={<Done />} />
    </div></SiteLayout>
  ),
});
function Done() {
  return <div className="flex flex-col items-center gap-4 rounded-lg border bg-card p-12 text-center"><CheckCircle2 className="size-14 text-primary" /><h2 className="text-2xl font-bold">زمین شما ثبت شد</h2><p className="text-muted-foreground">وضعیت: در حال بررسی. پس از تأیید، پروژه‌ها، پیمانکاران و تأمین‌کنندگان مناسب به شما پیشنهاد می‌شود.</p><div className="flex gap-2"><Button asChild><Link to="/matching">مشاهده پیشنهادها</Link></Button><Button asChild variant="outline"><Link to="/dashboard/assets">دارایی‌های من</Link></Button></div></div>;
}

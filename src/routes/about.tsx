import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site-shell";
import { PageHeader } from "@/components/nirono";

export const Route = createFileRoute("/about")({
  head: () => ({ meta: [{ title: "درباره نیرونو" }, { name: "description", content: "نیرونو، سیستم‌عامل دیجیتال اکوسیستم انرژی خورشیدی." }, { property: "og:title", content: "درباره نیرونو" }, { property: "og:description", content: "اتصال سرمایه، دارایی، پروژه، اجرا و انرژی." }] }),
  component: () => (
    <SiteLayout>
      <PageHeader title="درباره نیرونو" subtitle="ما سرمایه، دارایی، پروژه، اجرا و انرژی را به هم متصل می‌کنیم." />
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 md:grid-cols-3 md:px-6">
        {[["اتصال", "سرمایه ↔ پروژه، زمین ↔ پروژه، سقف ↔ پروژه، تأمین‌کننده ↔ پروژه، پیمانکار ↔ پروژه و صنعت ↔ انرژی."], ["اعتماد", "تأیید هویت، مدارک، مالکیت و تخصص همه شرکا توسط تیم نیرونو انجام می‌شود."], ["شفافیت", "پیشرفت پروژه، تولید انرژی و درآمد به‌صورت زنده در داشبوردها نمایش داده می‌شود."]].map(([t, d]) => (
          <div key={t} className="rounded-lg border bg-card p-6"><h3 className="text-xl font-bold text-primary-deep">{t}</h3><p className="mt-3 leading-7 text-muted-foreground">{d}</p></div>
        ))}
      </div>
    </SiteLayout>
  ),
});

import { createFileRoute } from "@tanstack/react-router";
import { Activity, Gauge, PieChart, Sun, Wallet, Zap } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { KpiCard, Panel, StatusBadge, FundingBar } from "@/components/nirono";
import { AreaTrend, Bars } from "@/components/charts";
import { dailyProduction, productionSeries } from "@/lib/data";
import { fa, toman } from "@/lib/format";

export const Route = createFileRoute("/dashboard/community")({
  head: () => ({ meta: [{ title: "داشبورد نیروگاه محله | نیرونو" }, { name: "description", content: "تولید، درآمد و سهم شما از نیروگاه محله." }, { property: "og:title", content: "داشبورد نیروگاه محله" }, { property: "og:description", content: "پایش تولید نیروگاه محله" }, { name: "robots", content: "noindex" }] }),
  component: () => (
    <DashboardShell title="نیروگاه محله سعادت‌آباد" current="/dashboard/community" actions={<StatusBadge tone="success"><Activity className="size-3.5" />وضعیت عملیاتی: فعال</StatusBadge>}>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="ظرفیت نیروگاه" value="۱۲۰ کیلووات" icon={<Zap className="size-4" />} />
        <KpiCard label="سهم شما / مالکیت" value="۱۲ سهم · ۲.۴٪" icon={<PieChart className="size-4" />} />
        <KpiCard label="ارزش سهم" value={toman(186_000_000)} hint="+۹٪ از ابتدا" icon={<Wallet className="size-4" />} />
        <KpiCard label="درآمد شما تا امروز" value={toman(9_840_000)} icon={<Sun className="size-4" />} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard label="تولید امروز" value="۵۲۰ kWh" icon={<Gauge className="size-4" />} />
        <KpiCard label="تولید ماهانه" value={`${fa(15_400)} kWh`} />
        <KpiCard label="تولید سالانه" value={`${fa(182_000)} kWh`} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="تولید ماهانه (کیلووات‌ساعت)"><AreaTrend data={productionSeries} x="month" y="kwh" /></Panel>
        <Panel title="تولید روزانه — ۱۴ روز اخیر"><Bars data={dailyProduction} x="day" y="kwh" /></Panel>
      </div>
      <Panel title="تسهیلات و اقساط">
        <div className="grid gap-6 sm:grid-cols-3 text-sm"><div><div className="text-muted-foreground">مبلغ تسهیلات</div><div className="text-lg font-bold">{toman(60_000_000)}</div></div><div><div className="text-muted-foreground">قسط ماهانه</div><div className="text-lg font-bold">{toman(2_800_000)}</div></div><div><div className="text-muted-foreground">اقساط پرداخت‌شده</div><div className="text-lg font-bold">۸ از ۲۴</div><FundingBar value={33} className="mt-2" /></div></div>
      </Panel>
    </DashboardShell>
  ),
});

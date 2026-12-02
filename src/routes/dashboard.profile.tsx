import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard-shell";
import { Panel, VerificationBadge } from "@/components/nirono";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { roleLabel, useSession } from "@/lib/session";

export const Route = createFileRoute("/dashboard/profile")({
  head: () => ({ meta: [{ title: "پروفایل و تأیید هویت | نیرونو" }, { name: "description", content: "اطلاعات پروفایل، وضعیت تأیید مدارک و تنظیمات." }, { property: "og:title", content: "پروفایل نیرونو" }, { property: "og:description", content: "پروفایل و تأیید" }, { name: "robots", content: "noindex" }] }),
  component: Profile,
});
const verifs: [string, boolean][] = [["تأیید هویت", true], ["تأیید مدارک", true], ["تأیید شرکت", false], ["تأیید مالکیت", false], ["تأیید تخصص", false]];
function Profile() {
  const { user } = useSession();
  return (
    <DashboardShell title="پروفایل" current="/dashboard/profile">
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="اطلاعات کاربری"><div className="grid gap-4"><div className="space-y-2"><Label>نام</Label><Input defaultValue={user?.name ?? ""} /></div><div className="space-y-2"><Label>ایمیل</Label><Input dir="ltr" defaultValue={user?.email ?? ""} /></div><div className="text-sm text-muted-foreground">نقش: {user ? roleLabel[user.role] : "—"}</div><Button className="w-fit" onClick={() => toast.success("ذخیره شد")}>ذخیره</Button></div></Panel>
        <Panel title="وضعیت تأیید"><ul className="divide-y">{verifs.map(([t, v]) => <li key={t} className="flex items-center justify-between py-3"><span>{t}</span><div className="flex items-center gap-2"><VerificationBadge verified={v} />{!v && <Button size="sm" variant="outline" onClick={() => toast("مدارک برای بررسی ارسال شد")}>ارسال مدارک</Button>}</div></li>)}</ul></Panel>
      </div>
      <Panel title="تنظیمات اعلان‌ها"><div id="settings" className="grid gap-4 sm:grid-cols-2">{["تطبیق جدید", "درخواست همکاری", "وضعیت دارایی", "وضعیت پروژه", "پرداخت", "قرارداد", "پیام جدید", "تأیید مدارک"].map((n) => <label key={n} className="flex items-center justify-between rounded-md border p-3 text-sm">{n}<Switch defaultChecked /></label>)}</div></Panel>
    </DashboardShell>
  );
}

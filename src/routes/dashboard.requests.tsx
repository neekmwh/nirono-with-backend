import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard-shell";
import { EmptyState, StatusBadge, toneFor } from "@/components/nirono";
import { Button } from "@/components/ui/button";
import { collabStatusLabel, collaborationRequests, type CollabStatus } from "@/lib/data";

export const Route = createFileRoute("/dashboard/requests")({
  head: () => ({ meta: [{ title: "درخواست‌های همکاری | نیرونو" }, { name: "description", content: "مشاهده، قبول، رد یا مذاکره روی درخواست‌های همکاری." }, { property: "og:title", content: "درخواست‌های همکاری" }, { property: "og:description", content: "مدیریت درخواست‌های همکاری" }, { name: "robots", content: "noindex" }] }),
  component: Requests,
});
function Requests() {
  const [list, setList] = useState(collaborationRequests);
  const set = (id: string, status: CollabStatus) => { setList((l) => l.map((r) => (r.id === id ? { ...r, status } : r))); toast.success(collabStatusLabel[status]); };
  return (
    <DashboardShell title="درخواست‌های همکاری" current="/dashboard/requests">
      {list.length === 0 ? <EmptyState title="درخواستی وجود ندارد." /> : (
        <div className="space-y-3">{list.map((r) => (
          <div key={r.id} className="flex flex-wrap items-center justify-between gap-4 rounded-lg border bg-card p-5">
            <div><div className="font-semibold">{r.subject}</div><div className="text-sm text-muted-foreground">{r.from} ← {r.to} · {r.date}</div></div>
            <div className="flex flex-wrap items-center gap-2"><StatusBadge tone={toneFor(collabStatusLabel[r.status])}>{collabStatusLabel[r.status]}</StatusBadge>
              {(r.status === "pending" || r.status === "negotiating") && <><Button size="sm" onClick={() => set(r.id, "accepted")}>قبول</Button><Button size="sm" variant="outline" onClick={() => set(r.id, "negotiating")}>مذاکره</Button><Button size="sm" variant="ghost" onClick={() => set(r.id, "rejected")}>رد</Button></>}
            </div>
          </div>))}</div>
      )}
    </DashboardShell>
  );
}

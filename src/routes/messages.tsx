import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Send } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { MatchScore, StatusBadge, toneFor } from "@/components/nirono";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { conversations } from "@/lib/data";
import { fa } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/messages")({
  head: () => ({ meta: [{ title: "پیام‌ها | نیرونو" }, { name: "description", content: "گفتگو با مالکان، پیمانکاران، تأمین‌کنندگان و تیم نیرونو." }, { property: "og:title", content: "پیام‌های نیرونو" }, { property: "og:description", content: "پیام‌رسان داخلی نیرونو" }, { name: "robots", content: "noindex" }] }),
  component: Messages,
});
function Messages() {
  const [convs, setConvs] = useState(conversations);
  const [id, setId] = useState(convs[0]!.id);
  const [text, setText] = useState("");
  const c = convs.find((x) => x.id === id)!;
  const send = () => { if (!text.trim()) return; setConvs((l) => l.map((x) => x.id === id ? { ...x, last: text, messages: [...x.messages, { me: true, text, time: "اکنون" }] } : x)); setText(""); };
  return (
    <DashboardShell title="پیام‌ها" current="/messages">
      <div className="grid h-[calc(100vh-11rem)] min-h-[480px] overflow-hidden rounded-lg border bg-card md:grid-cols-[280px_1fr] xl:grid-cols-[280px_1fr_280px]">
        <ul className="overflow-y-auto border-l">{convs.map((x) => <li key={x.id}><button onClick={() => setId(x.id)} className={cn("w-full border-b p-4 text-right", x.id === id && "bg-accent")}><div className="flex justify-between"><span className="font-semibold">{x.with}</span>{x.unread > 0 && <span className="grid size-5 place-items-center rounded-full bg-primary text-xs text-primary-foreground">{fa(x.unread)}</span>}</div><div className="mt-1 truncate text-sm text-muted-foreground">{x.last}</div><div className="mt-1 text-xs text-muted-foreground">{x.via}</div></button></li>)}</ul>
        <div className="flex min-h-0 flex-col">
          <div className="border-b p-4 font-semibold">{c.with}</div>
          <div className="flex-1 space-y-3 overflow-y-auto p-4">{c.messages.map((m, i) => <div key={i} className={cn("max-w-[75%] rounded-lg px-4 py-2.5 text-sm", m.me ? "bg-primary text-primary-foreground" : "mr-auto bg-muted")}>{m.text}<div className="mt-1 text-[10px] opacity-70">{m.time}</div></div>)}</div>
          <form className="flex gap-2 border-t p-3" onSubmit={(e) => { e.preventDefault(); send(); }}><Input value={text} onChange={(e) => setText(e.target.value)} placeholder="پیام خود را بنویسید..." /><Button type="submit" size="icon" aria-label="ارسال"><Send className="size-4 -scale-x-100" /></Button></form>
        </div>
        <aside className="hidden space-y-4 border-r p-5 text-sm xl:block">
          <h3 className="font-semibold">اطلاعات همکاری</h3>
          <MatchScore score={c.context.score} />
          {[["پروژه", c.context.project], ["دارایی", c.context.asset], ["شرکت", c.context.company]].map(([k, v]) => <div key={k}><div className="text-xs text-muted-foreground">{k}</div><div className="font-medium">{v}</div></div>)}
          <div><div className="mb-1 text-xs text-muted-foreground">وضعیت همکاری</div><StatusBadge tone={toneFor(c.context.status)}>{c.context.status}</StatusBadge></div>
        </aside>
      </div>
    </DashboardShell>
  );
}

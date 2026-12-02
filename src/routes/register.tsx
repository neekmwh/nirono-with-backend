import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { SiteLayout } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { roleHome, roleLabel, useSession, type Role } from "@/lib/session";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/register")({
  head: () => ({ meta: [{ title: "ثبت‌نام | نیرونو" }, { name: "description", content: "ثبت‌نام بر اساس نقش در نیرونو" }, { property: "og:title", content: "ثبت‌نام در نیرونو" }, { property: "og:description", content: "شما چه نقشی دارید؟" }] }),
  component: Register,
});
const roles = (Object.keys(roleLabel) as Role[]).filter((r) => r !== "admin");
function Register() {
  const { signIn } = useSession();
  const navigate = useNavigate();
  const [role, setRole] = useState<Role | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  return (
    <SiteLayout><div className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="text-3xl font-extrabold">شما چه نقشی دارید؟</h1>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">{roles.map((r) => <button key={r} onClick={() => setRole(r)} className={cn("rounded-lg border bg-card p-4 text-sm font-semibold", role === r && "border-primary bg-accent")}>{roleLabel[r]}</button>)}</div>
      {role && <form className="mt-8 space-y-4" onSubmit={(e) => { e.preventDefault(); signIn({ name, email, role }); window.location.href = roleHome[role]; void navigate; }}>
        <Input required placeholder="نام و نام خانوادگی" value={name} onChange={(e) => setName(e.target.value)} />
        <Input required dir="ltr" type="email" placeholder="ایمیل" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Button type="submit" className="w-full">ثبت‌نام به‌عنوان {roleLabel[role]}</Button>
      </form>}
    </div></SiteLayout>
  );
}

import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { SiteLayout } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSession } from "@/lib/session";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "ورود | نیرونو" }, { name: "description", content: "ورود به حساب نیرونو" }, { property: "og:title", content: "ورود به نیرونو" }, { property: "og:description", content: "ورود به حساب کاربری" }] }),
  component: Login,
});
function Login() {
  const { signIn } = useSession();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  return (
    <SiteLayout><div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-3xl font-extrabold">ورود</h1>
      <form className="mt-8 space-y-4" onSubmit={(e) => { e.preventDefault(); signIn({ name: "سارا موسوی", email, role: "investor" }); navigate({ to: "/dashboard/investor" }); }}>
        <Input dir="ltr" type="email" required placeholder="ایمیل" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input dir="ltr" type="password" required placeholder="رمز عبور" />
        <Button type="submit" className="w-full">ورود</Button>
      </form>
      <p className="mt-4 text-sm text-muted-foreground">حساب ندارید؟ <Link to="/register" className="text-primary">ثبت‌نام</Link></p>
    </div></SiteLayout>
  );
}

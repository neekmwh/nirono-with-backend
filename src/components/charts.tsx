import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fa } from "@/lib/format";

const axis = { stroke: "var(--muted-foreground)", fontSize: 12, tickLine: false, axisLine: false } as const;
const tip = { contentStyle: { background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, direction: "rtl" as const }, formatter: (v: number) => fa(v) };

export function AreaTrend({ data, x, y, y2, height = 260 }: { data: object[]; x: string; y: string; y2?: string; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ left: 0, right: 0, top: 10 }}>
        <defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.35} /><stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} /></linearGradient></defs>
        <CartesianGrid stroke="var(--border)" vertical={false} />
        <XAxis dataKey={x} {...axis} reversed /><YAxis {...axis} orientation="right" tickFormatter={(v) => fa(v)} width={50} />
        <Tooltip {...tip} />
        {y2 && <Area type="monotone" dataKey={y2} stroke="var(--chart-2)" fill="none" strokeDasharray="4 4" strokeWidth={1.5} />}
        <Area type="monotone" dataKey={y} stroke="var(--chart-1)" fill="url(#g1)" strokeWidth={2} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
export function Bars({ data, x, y, height = 240 }: { data: object[]; x: string; y: string; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 10 }}>
        <CartesianGrid stroke="var(--border)" vertical={false} />
        <XAxis dataKey={x} {...axis} reversed /><YAxis {...axis} orientation="right" tickFormatter={(v) => fa(v)} width={50} />
        <Tooltip {...tip} cursor={{ fill: "var(--muted)" }} />
        <Bar dataKey={y} fill="var(--chart-1)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

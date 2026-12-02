import type { ReactNode } from "react";
export function DataTable({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead><tr className="border-b text-right text-muted-foreground">{head.map((h) => <th key={h} className="whitespace-nowrap px-3 py-2.5 font-medium">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i} className="border-b last:border-0 hover:bg-muted/40">{r.map((c, j) => <td key={j} className="whitespace-nowrap px-3 py-3">{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

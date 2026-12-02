import type { Project } from "./data";
import { fa } from "./format";

/** Early exit eligibility is read from each project's own contract, never a global rule. */
export function exitEligibility(p: Project, monthsIn: number) {
  if (!p.exit.allowed) return { ok: false, reason: p.exit.note };
  if (monthsIn < p.exit.minMonths) return { ok: false, reason: `حداقل ${fa(p.exit.minMonths)} ماه از سرمایه‌گذاری باید بگذرد` };
  return { ok: true, reason: p.exit.note };
}

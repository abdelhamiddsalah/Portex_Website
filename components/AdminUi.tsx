import type { Tone } from "@/lib/fleet";

export const aBox = "rounded-2xl border border-line bg-white p-5";
export const aTitle = "mb-3.5 text-[19px] font-bold text-navy";
export const aCell = "border-b border-line px-3 py-3 text-[15px]";
export const aInput =
  "h-11 w-full rounded-[10px] border-[1.5px] border-gray-500 bg-white px-3 text-[15px] text-foreground";
export const aLabel = "mb-1 mt-3 block text-sm font-semibold";
export const aBtn = "min-h-10 rounded-[10px] px-4 text-sm font-bold transition-colors";

const TONES: Record<Tone, string> = {
  green: "bg-green-100 text-green-800",
  amber: "bg-amber-100 text-amber-800",
  red: "bg-red-100 text-red-800",
  blue: "bg-blue-100 text-blue-800",
  gray: "bg-gray-200 text-gray-700",
};

export function Badge({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-3 py-0.5 text-[13px] font-semibold ${TONES[tone]}`}>
      {children}
    </span>
  );
}

export function Th({ children }: { children?: React.ReactNode }) {
  return (
    <th scope="col" className="border-b-2 border-line px-3 py-2.5 text-start text-[13px] font-semibold text-muted">
      {children ?? <span className="sr-only">إجراء</span>}
    </th>
  );
}

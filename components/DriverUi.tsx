export const dBox = "rounded-2xl border border-line bg-white p-5";
export const dBoxTitle = "mb-3.5 text-[19px] font-bold text-navy";
export const dBtn = "min-h-12 rounded-xl px-6 text-base font-bold transition-colors";

export function DRow({
  name,
  value,
  strong = false,
}: {
  name: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div
      className={`flex justify-between gap-3 py-2 ${
        strong ? "border-t-2 border-navy text-xl text-navy" : "border-b border-line last:border-b-0"
      }`}
    >
      <span className={strong ? "font-bold" : "text-muted"}>{name}</span>
      <b>{value}</b>
    </div>
  );
}

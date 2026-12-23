"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { adminStatus, driverLabel, type AdminGroup } from "@/lib/admin";
import { listOrders, type StoredOrder } from "@/lib/orders";

type Filter = "all" | AdminGroup;

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "الكل" },
  { id: "unassigned", label: "بدون سواق" },
  { id: "active", label: "جاري" },
  { id: "done", label: "مكتمل" },
  { id: "cancelled", label: "ملغي" },
];

const HEADS = ["الطلب", "المسار", "العربية", "السواق", "السعر (جنيه)", "الحالة", ""];
const cell = "border-b border-line px-3 py-3 text-[15px]";
const input =
  "h-11 rounded-[10px] border-[1.5px] border-gray-500 bg-white px-3 text-[15px] text-foreground";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<StoredOrder[] | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");

  useEffect(() => {
    setOrders(listOrders());
  }, []);

  const term = q.trim();
  const shown = (orders ?? []).filter((o) => {
    if (filter !== "all" && adminStatus(o).group !== filter) return false;
    if (!term) return true;
    return o.id.includes(term) || `${o.from} ${o.to}`.includes(term);
  });

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-[30px] font-extrabold text-navy">الطلبات</h1>

      <div className="flex flex-wrap items-end gap-4 rounded-2xl border border-line bg-white p-5">
        <div className="min-w-[220px] flex-1">
          <label htmlFor="q" className="mb-1 block text-sm font-semibold">بحث</label>
          <input id="q" className={`${input} w-full`} placeholder="رقم الطلب أو المسار" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div>
          <label htmlFor="st" className="mb-1 block text-sm font-semibold">الحالة</label>
          <select id="st" className={`${input} w-44`} value={filter} onChange={(e) => setFilter(e.target.value as Filter)}>
            {FILTERS.map((f) => (
              <option key={f.id} value={f.id}>{f.label}</option>
            ))}
          </select>
        </div>
      </div>

      <section className="rounded-2xl border border-line bg-white p-5">
        {orders === null ? (
          <p className="text-muted">جاري تحميل الطلبات...</p>
        ) : shown.length === 0 ? (
          <p className="py-6 text-center text-muted">مفيش طلبات مطابقة.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="stack w-full min-w-[760px] border-collapse">
              <thead>
                <tr>
                  {HEADS.map((h, i) => (
                    <th key={i} scope="col" className="border-b-2 border-line px-3 py-2.5 text-start text-[13px] font-semibold text-muted">
                      {h || <span className="sr-only">إجراء</span>}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {shown.map((o) => {
                  const st = adminStatus(o);
                  const unassigned = st.group === "unassigned";
                  return (
                    <tr key={o.id}>
                      <td className={`${cell} font-bold`}>#{o.id}</td>
                      <td className={cell}>{o.from} ← {o.to}</td>
                      <td className={cell}>{o.vehicleName}</td>
                      <td className={cell}>{driverLabel(o)}</td>
                      <td className={cell}>{o.total.toLocaleString("en-US")}</td>
                      <td className={cell}>
                        <span className={`inline-block whitespace-nowrap rounded-full px-3 py-0.5 text-[13px] font-semibold ${st.cls}`}>
                          {st.label}
                        </span>
                      </td>
                      <td className={cell}>
                        <Link
                          href={`/admin/orders/${o.id}`}
                          className={`inline-flex min-h-10 items-center rounded-[10px] px-4 text-sm font-bold ${
                            unassigned
                              ? "bg-orange text-navy hover:bg-[#ff8d3a]"
                              : "border-2 border-navy text-navy hover:bg-navy/5"
                          }`}
                        >
                          {unassigned ? "عيّن" : "فتح"}
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-3 text-[13px] text-muted">عرض {shown.length} طلب. الطلبات اللي بيعملها العملاء بتظهر هنا فورًا.</p>
      </section>
    </div>
  );
}

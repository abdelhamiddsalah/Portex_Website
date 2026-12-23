"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { listOrders, orderStatus, type OrderGroup, type StoredOrder } from "@/lib/orders";

type Filter = "all" | OrderGroup;

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "الكل" },
  { id: "active", label: "جاري" },
  { id: "done", label: "مكتمل" },
  { id: "cancelled", label: "ملغي" },
];

const HEADS = ["الطلب", "المسار", "العربية", "التاريخ", "السعر (جنيه)", "الحالة"];
const cell = "border-b border-line px-3 py-3.5 text-[15px]";

export default function AccountOrdersPage() {
  const [orders, setOrders] = useState<StoredOrder[] | null>(null);
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    setOrders(listOrders());
  }, []);

  const shown = (orders ?? []).filter(
    (o) => filter === "all" || orderStatus(o).group === filter,
  );

  return (
    <section className="rounded-2xl border border-line bg-white p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2" role="group" aria-label="تصفية الطلبات">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`min-h-[38px] rounded-full border-[1.5px] px-4 text-sm font-semibold ${
                filter === f.id
                  ? "border-navy bg-navy text-white"
                  : "border-gray-400 bg-white text-foreground hover:bg-surface"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <Link
          href="/orders/new"
          className="flex min-h-11 items-center rounded-xl bg-orange px-5 text-[15px] font-bold text-navy transition-colors hover:bg-[#ff8d3a]"
        >
          طلب جديد
        </Link>
      </div>

      {orders === null ? (
        <p className="py-6 text-muted">جاري تحميل الطلبات...</p>
      ) : shown.length === 0 ? (
        <div className="py-8 text-center">
          <p className="mb-3 text-muted">مفيش طلبات في القسم ده.</p>
          <Link href="/orders/new" className="font-bold text-navy underline">
            اعمل طلب نقل جديد
          </Link>
        </div>
      ) : (
        <>
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[640px] border-collapse">
            <thead>
              <tr>
                {HEADS.map((h) => (
                  <th
                    key={h}
                    scope="col"
                    className="border-b-2 border-line px-3 py-2.5 text-start text-[13px] font-semibold text-muted"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map((o) => {
                const st = orderStatus(o);
                return (
                  <tr key={o.id}>
                    <td className={cell}>
                      <Link href={`/orders/${o.id}`} className="font-bold text-navy underline">
                        #{o.id}
                      </Link>
                    </td>
                    <td className={cell}>
                      {o.from} ← {o.to}
                    </td>
                    <td className={cell}>{o.vehicleName}</td>
                    <td className={cell}>{o.date ?? "اليوم"}</td>
                    <td className={cell}>{o.total.toLocaleString("en-US")}</td>
                    <td className={cell}>
                      <span
                        className={`inline-block whitespace-nowrap rounded-full px-3 py-0.5 text-[13px] font-semibold ${st.cls}`}
                      >
                        {st.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <ul className="m-0 flex list-none flex-col gap-3 p-0 md:hidden">
          {shown.map((o) => {
            const st = orderStatus(o);
            return (
              <li key={o.id} className="rounded-xl border border-line p-4">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <Link href={`/orders/${o.id}`} className="font-bold text-navy underline">
                    #{o.id}
                  </Link>
                  <span className={`inline-block whitespace-nowrap rounded-full px-3 py-0.5 text-[13px] font-semibold ${st.cls}`}>
                    {st.label}
                  </span>
                </div>
                <p className="text-[15px]">{o.from} ← {o.to}</p>
                <p className="mt-1 text-sm text-muted">{o.vehicleName} · {o.date ?? "اليوم"}</p>
                <p className="mt-1 font-bold">{o.total.toLocaleString("en-US")} جنيه</p>
              </li>
            );
          })}
        </ul>
        </>
      )}

      <p className="mt-3 text-[13px] text-muted">
        الأسعار بالجنيه المصري. الطلبات اللي بتعملها بتظهر فوق، والباقي أمثلة.
      </p>
    </section>
  );
}

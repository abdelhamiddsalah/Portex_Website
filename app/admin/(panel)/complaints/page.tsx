"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Badge, Th, aBox, aBtn, aCell, aTitle } from "@/components/AdminUi";
import { fmtAt } from "@/lib/audit";
import { STATUS_LABEL, listComplaints, type Complaint, type ComplaintStatus } from "@/lib/complaints";

type Filter = "all" | ComplaintStatus;
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "الكل" },
  { id: "open", label: "مفتوحة" },
  { id: "review", label: "قيد المراجعة" },
  { id: "resolved", label: "تم الحل" },
];

export default function AdminComplaintsPage() {
  const [list, setList] = useState<Complaint[] | null>(null);
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    setList(listComplaints());
  }, []);

  const shown = (list ?? []).filter((c) => filter === "all" || c.status === filter);

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-[30px] font-extrabold text-navy">الشكاوى</h1>
      <section className={aBox}>
        <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="تصفية الشكاوى">
          {FILTERS.map((f) => (
            <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}
              className={`min-h-[38px] rounded-full border-[1.5px] px-4 text-sm font-semibold ${filter === f.id ? "border-navy bg-navy text-white" : "border-gray-400 bg-white hover:bg-surface"}`}>
              {f.label}
            </button>
          ))}
        </div>
        {list === null ? (
          <p className="text-muted">جاري التحميل...</p>
        ) : shown.length === 0 ? (
          <p className="py-6 text-center text-muted">مفيش شكاوى في القسم ده.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="stack w-full min-w-[720px] border-collapse">
              <thead><tr><Th>الشكوى</Th><Th>الطلب</Th><Th>العميل</Th><Th>النوع</Th><Th>التاريخ</Th><Th>الحالة</Th><Th /></tr></thead>
              <tbody>
                {shown.map((c) => {
                  const st = STATUS_LABEL[c.status];
                  return (
                    <tr key={c.id}>
                      <td className={`${aCell} font-bold`}>{c.id}</td>
                      <td className={aCell}>
                        <Link href={`/admin/orders/${c.orderId}`} className="font-bold text-navy underline">#{c.orderId}</Link>
                      </td>
                      <td className={aCell}>{c.customer}</td>
                      <td className={aCell}>{c.type}</td>
                      <td className={aCell}>{fmtAt(c.at)}</td>
                      <td className={aCell}><Badge tone={st.tone}>{st.label}</Badge></td>
                      <td className={aCell}>
                        <Link href={`/admin/complaints/${c.id}`} className={`${aBtn} inline-flex items-center border-2 border-navy text-navy hover:bg-navy/5`}>
                          {c.status === "resolved" ? "عرض" : "افتح"}
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <h2 className={`${aTitle} mt-6 !mb-1`}>إزاي بتظهر شكوى جديدة؟</h2>
        <p className="text-sm leading-7 text-muted">العميل بيضغط "الإبلاغ عن مشكلة" في صفحة تتبع طلبه، فتظهر هنا فورًا في نفس المتصفح.</p>
      </section>
    </div>
  );
}

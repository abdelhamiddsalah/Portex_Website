"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { DispatchPanel } from "@/components/DispatchPanel";
import { isUnassigned } from "@/lib/admin";
import { listOrders, type StoredOrder } from "@/lib/orders";

const box = "rounded-2xl border border-line bg-white p-5";
const boxTitle = "mb-3.5 text-[19px] font-bold text-navy";

function Kpi({ name, value, highlight = false }: { name: string; value: string; highlight?: boolean }) {
  return (
    <div className={`rounded-2xl bg-white px-[18px] py-4 ${highlight ? "border-2 border-orange" : "border border-line"}`}>
      <span className="text-sm text-muted">{name}</span>
      <b className="block text-[30px] text-navy">{value}</b>
    </div>
  );
}

export default function AdminDashboardPage() {
  const [orders, setOrders] = useState<StoredOrder[] | null>(null);
  const [notice, setNotice] = useState("");

  const refresh = useCallback(() => setOrders(listOrders()), []);
  useEffect(() => {
    refresh();
  }, [refresh]);

  if (!orders) return <p className="text-muted">جاري تحميل البيانات...</p>;

  const live = orders.filter((o) => !o.cancelled);
  const today = live.filter((o) => o.date === "اليوم");
  const running = live.filter((o) => (o.stage ?? 0) >= 2 && (o.stage ?? 0) <= 4);
  const unassigned = orders.filter(isUnassigned);
  const revenue = today.reduce((s, o) => s + o.total, 0);
  const first = unassigned[0];

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-[30px] font-extrabold text-navy">الداشبورد</h1>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi name="طلبات اليوم" value={String(today.length)} />
        <Kpi name="رحلات شغالة" value={String(running.length)} />
        <Kpi highlight name="طلبات بدون سواق" value={String(unassigned.length)} />
        <Kpi name="إيرادات اليوم (جنيه)" value={revenue.toLocaleString("en-US")} />
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[1fr_1.4fr]">
        <section className={box}>
          <h2 className={boxTitle}>تحتاج تدخل</h2>
          {unassigned.length === 0 ? (
            <p className="leading-7 text-muted">مفيش حاجة تحتاج تدخل دلوقتي.</p>
          ) : (
            unassigned.map((o) => (
              <div key={o.id} className="flex items-center justify-between gap-3 border-b border-line py-2.5 text-sm last:border-b-0">
                <span>
                  <span className="ml-2 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-800">بدون سواق</span>
                  طلب #{o.id} · {o.from} ← {o.to}
                </span>
                <Link
                  href={`/admin/orders/${o.id}`}
                  className="flex min-h-10 items-center whitespace-nowrap rounded-[10px] bg-orange px-4 font-bold text-navy hover:bg-[#ff8d3a]"
                >
                  عيّن سواق
                </Link>
              </div>
            ))
          )}
          <p className="mt-3 text-[13px] text-muted">
            رحلات متأخرة وتراخيص منتهية وشكاوى هتظهر هنا لما نربط الـ backend.
          </p>
        </section>

        <section className={box}>
          <h2 className={boxTitle}>{first ? `تعيين سواق · طلب #${first.id}` : "تعيين سواق"}</h2>
          {first ? (
            <>
              <p className="mb-3 text-sm text-muted">
                {first.from} ← {first.to} · {first.vehicleName} · {first.distanceKm} كم · السعر{" "}
                {first.total.toLocaleString("en-US")} جنيه
              </p>
              <DispatchPanel
                order={first}
                onAssigned={(d) => {
                  setNotice(
                    d.demoPortal
                      ? `تم تعيين ${d.name}، والطلب وصل لبوابة السواق.`
                      : `تم تعيين ${d.name}.`,
                  );
                  refresh();
                }}
              />
            </>
          ) : (
            <p className="leading-7 text-muted">مفيش طلبات محتاجة تعيين.</p>
          )}
          {notice && (
            <p role="status" className="mt-3 rounded-xl bg-green-100 px-4 py-2.5 text-sm text-green-800">
              {notice}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { DispatchPanel } from "@/components/DispatchPanel";
import { adminStatus, cancelOrder, driverLabel } from "@/lib/admin";
import { STAGES, getOrder, saveOrder, type StoredOrder } from "@/lib/orders";
import { formatEGP } from "@/lib/pricing";

const box = "rounded-2xl border border-line bg-white p-5";
const boxTitle = "mb-3.5 text-[19px] font-bold text-navy";

function Row({ name, value }: { name: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 border-b border-line py-2 last:border-b-0">
      <span className="text-muted">{name}</span>
      <b>{value}</b>
    </div>
  );
}

export function OrderView() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<StoredOrder | null>(null);
  const [changing, setChanging] = useState(false);
  const [notice, setNotice] = useState("");

  const load = useCallback(() => setOrder(getOrder(id)), [id]);
  useEffect(() => {
    load();
  }, [load]);

  // لو السواق حرّك المرحلة من تبويب تاني
  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key === `portex:order:${id}`) load();
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [id, load]);

  if (!order) return <p className="text-muted">جاري تحميل الطلب...</p>;

  const st = adminStatus(order);
  const stage = order.stage ?? 0;
  const hasDriver = !!order.driverName || stage >= 1;
  const canChange = !order.cancelled && stage < 2;

  function cancel() {
    if (!order || !window.confirm("متأكد إنك عايز تلغي الطلب ده؟")) return;
    cancelOrder(order.id);
    setNotice("تم إلغاء الطلب.");
    load();
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-[30px] font-extrabold text-navy">طلب #{order.id}</h1>
        <span className={`rounded-full px-3 py-0.5 text-[13px] font-semibold ${st.cls}`}>{st.label}</span>
        <Link href="/admin/orders" className="mr-auto font-semibold text-navy underline">
          رجوع للطلبات
        </Link>
      </div>

      {notice && (
        <p role="status" className="rounded-xl bg-green-100 px-4 py-2.5 text-sm text-green-800">
          {notice}
        </p>
      )}

      <div className="grid items-start gap-5 xl:grid-cols-[1.4fr_1fr]">
        <div className="flex flex-col gap-5">
          <section className={box}>
            <h2 className={boxTitle}>المسار والحمولة</h2>
            <Row name="من" value={order.from} />
            <Row name="إلى" value={order.to} />
            <Row name="المسافة" value={`${order.distanceKm} كم`} />
            <Row name="العربية" value={order.vehicleName} />
            <Row name="الحمولة" value={order.desc} />
            <Row name="التاريخ" value={order.date ?? "اليوم"} />
          </section>

          <section className={box}>
            <h2 className={boxTitle}>السعر</h2>
            <Row name="سعر العميل" value={formatEGP(order.total)} />
            <p className="mt-2 text-[13px] text-muted">
              مستحقات السواق والعمولة هتظهر هنا لما نربط الـ backend.
            </p>
          </section>

          <section className={box}>
            <h2 className={boxTitle}>مراحل الطلب</h2>
            {order.cancelled ? (
              <p className="text-muted">الطلب ملغي.</p>
            ) : (
              <ol className="m-0 list-none p-0">
                {STAGES.map((label, i) => (
                  <li
                    key={label}
                    aria-current={i === stage ? "step" : undefined}
                    className={`flex items-center gap-3 py-1.5 ${i === stage ? "font-bold text-navy" : "text-muted"}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`flex size-6 flex-none items-center justify-center rounded-full text-[13px] font-bold ${
                        i < stage ? "bg-navy text-white" : i === stage ? "bg-orange text-navy" : "border-2 border-gray-400"
                      }`}
                    >
                      {i < stage ? "✓" : i === stage ? "●" : ""}
                    </span>
                    {label}
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        <div className="flex flex-col gap-5">
          <section className={box}>
            <h2 className={boxTitle}>السواق</h2>
            {order.cancelled ? (
              <p className="text-muted">الطلب ملغي.</p>
            ) : hasDriver && !changing ? (
              <>
                <Row name="السواق" value={driverLabel(order)} />
                <Row name="العربية" value={order.vehicleName} />
                {canChange ? (
                  <button
                    type="button"
                    onClick={() => setChanging(true)}
                    className="mt-3 min-h-11 w-full rounded-xl border-2 border-navy font-bold text-navy hover:bg-navy/5"
                  >
                    تغيير السواق
                  </button>
                ) : (
                  <p className="mt-3 text-[13px] text-muted">السواق قبل الطلب وبدأ الرحلة، فالتغيير مش متاح.</p>
                )}
              </>
            ) : (
              <DispatchPanel
                order={order}
                onAssigned={(d) => {
                  setChanging(false);
                  setNotice(
                    d.demoPortal
                      ? `تم تعيين ${d.name}، والطلب وصل لبوابة السواق.`
                      : `تم تعيين ${d.name}.`,
                  );
                  load();
                }}
              />
            )}
          </section>

          <section className={box}>
            <h2 className={boxTitle}>إجراءات</h2>
            <div className="flex flex-col gap-2.5">
              <Link
                href={`/orders/${order.id}`}
                className="flex min-h-11 items-center justify-center rounded-xl border-2 border-navy font-bold text-navy hover:bg-navy/5"
              >
                فتح كصفحة العميل
              </Link>
              {!order.cancelled && (
                <button
                  type="button"
                  onClick={cancel}
                  className="min-h-11 rounded-xl border-2 border-red-800 font-bold text-red-800 hover:bg-red-50"
                >
                  إلغاء الطلب
                </button>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

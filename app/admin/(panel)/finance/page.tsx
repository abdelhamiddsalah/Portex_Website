"use client";

import { useCallback, useEffect, useState } from "react";
import { Badge, Th, aBox, aBtn, aCell, aTitle } from "@/components/AdminUi";
import { logAction } from "@/lib/audit";
import { listPayouts, payPayout, type Payout } from "@/lib/finance";
import { listOrders, type StoredOrder } from "@/lib/orders";
import { loadSettings } from "@/lib/pricing";

const fmt = (n: number) => n.toLocaleString("en-US");

function Kpi({ name, value }: { name: string; value: string }) {
  return (
    <div className="rounded-2xl border border-line bg-white px-[18px] py-4">
      <span className="text-sm text-muted">{name}</span>
      <b className="block text-[28px] text-navy">{value}</b>
    </div>
  );
}

export default function AdminFinancePage() {
  const [payouts, setPayouts] = useState<Payout[] | null>(null);
  const [orders, setOrders] = useState<StoredOrder[]>([]);
  const [status, setStatus] = useState("");

  const refresh = useCallback(() => {
    setPayouts(listPayouts());
    setOrders(listOrders());
  }, []);
  useEffect(() => {
    refresh();
  }, [refresh]);

  if (!payouts) return <p className="text-muted">جاري التحميل...</p>;

  const share = loadSettings().driverShare;
  const live = orders.filter((o) => !o.cancelled);
  const due = payouts.filter((p) => !p.paid).reduce((s, p) => s + p.amount, 0);
  const pendingInvoices = live.filter((o) => (o.stage ?? 0) < 5).reduce((s, o) => s + o.total, 0);
  const commission = Math.round(live.filter((o) => (o.stage ?? 0) >= 5).reduce((s, o) => s + o.total, 0) * ((100 - share) / 100));

  function pay(p: Payout) {
    if (!window.confirm(`صرف ${fmt(p.amount)} جنيه لـ ${p.driverName}؟`)) return;
    payPayout(p.id);
    logAction({ action: "صرف مستحقات سواق", target: p.driverName, before: "قيد الصرف", after: `تم صرف ${fmt(p.amount)} جنيه`, reason: "-" });
    setStatus(`تم صرف مستحقات ${p.driverName}.`);
    refresh();
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-[30px] font-extrabold text-navy">المالية</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <Kpi name="مستحقات سواقين للصرف (جنيه)" value={fmt(due)} />
        <Kpi name="فواتير قيد الإصدار (جنيه)" value={fmt(pendingInvoices)} />
        <Kpi name="عمولة الرحلات المكتملة (جنيه)" value={fmt(commission)} />
      </div>

      <section className={aBox}>
        <h2 className={aTitle}>مستحقات السواقين</h2>
        <div className="overflow-x-auto">
          <table className="stack w-full min-w-[640px] border-collapse">
            <thead><tr><Th>السواق</Th><Th>رحلات مكتملة</Th><Th>المبلغ (جنيه)</Th><Th>الاستحقاق</Th><Th>الحالة</Th><Th /></tr></thead>
            <tbody>
              {payouts.map((p) => (
                <tr key={p.id}>
                  <td className={`${aCell} font-bold`}>{p.driverName}</td>
                  <td className={aCell}>{p.trips}</td>
                  <td className={aCell}>{fmt(p.amount)}</td>
                  <td className={aCell}>{p.due}</td>
                  <td className={aCell}>{p.paid ? <Badge tone="green">تم الصرف</Badge> : <Badge tone="amber">قيد الصرف</Badge>}</td>
                  <td className={aCell}>
                    {!p.paid && (
                      <button type="button" onClick={() => pay(p)} className={`${aBtn} bg-orange text-navy hover:bg-[#ff8d3a]`}>صرف</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[13px] leading-6 text-muted">
          المستحقات بتتصرف خلال 48 ساعة من التسليم. لو سواق البوابة التجريبية سلّم طلب، مستحقاته بتظهر هنا، ولما تصرفها بتتحدث في صفحة "أرباحي" عنده.
        </p>
        {status && <p role="status" className="mt-3 rounded-xl bg-green-100 px-4 py-2.5 text-sm text-green-800">{status}</p>}
      </section>
      <p className="text-[13px] text-muted">
        العمولة محسوبة بنسبة {100 - share}% (من إعدادات التسعير). الدفع الأونلاين وتأكيد تحصيل الفواتير هيتضافوا لما نربط الـ backend.
      </p>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Th, aBox, aCell, aTitle } from "@/components/AdminUi";
import { adminStatus } from "@/lib/admin";
import { loadFleet } from "@/lib/fleet";
import { listOrders, type StoredOrder } from "@/lib/orders";
import { loadSettings } from "@/lib/pricing";

const fmt = (n: number) => n.toLocaleString("en-US");
const city = (s: string) => s.split("،")[0].trim();

function Kpi({ name, value }: { name: string; value: string }) {
  return (
    <div className="rounded-2xl border border-line bg-white px-[18px] py-4">
      <span className="text-sm text-muted">{name}</span>
      <b className="block text-[28px] text-navy">{value}</b>
    </div>
  );
}

function Bars({ rows }: { rows: { label: string; value: number }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="m-0 flex list-none flex-col gap-3 p-0">
      {rows.map((r) => (
        <li key={r.label} className="flex items-center gap-3">
          <span className="w-28 flex-none text-sm">{r.label}</span>
          <span aria-hidden="true" className="h-5 flex-1 rounded-full bg-surface">
            <span className="block h-5 rounded-full bg-navy" style={{ width: `${(r.value / max) * 100}%` }} />
          </span>
          <b className="w-10 flex-none text-start">{r.value}</b>
        </li>
      ))}
    </ul>
  );
}

export default function AdminReportsPage() {
  const [orders, setOrders] = useState<StoredOrder[] | null>(null);

  useEffect(() => {
    setOrders(listOrders());
  }, []);

  if (!orders) return <p className="text-muted">جاري التحميل...</p>;

  const share = loadSettings().driverShare;
  const live = orders.filter((o) => !o.cancelled);
  const done = live.filter((o) => (o.stage ?? 0) >= 5);
  const gmv = live.reduce((s, o) => s + o.total, 0);
  const commission = Math.round(done.reduce((s, o) => s + o.total, 0) * ((100 - share) / 100));
  const cancelRate = orders.length ? Math.round((orders.filter((o) => o.cancelled).length / orders.length) * 100) : 0;

  const groups = [
    { label: "بدون سواق", group: "unassigned" },
    { label: "جاري", group: "active" },
    { label: "مكتمل", group: "done" },
    { label: "ملغي", group: "cancelled" },
  ].map((g) => ({ label: g.label, value: orders.filter((o) => adminStatus(o).group === g.group).length }));

  const count = <K extends string>(keyOf: (o: StoredOrder) => K) => {
    const m = new Map<K, { n: number; total: number }>();
    for (const o of live) {
      const k = keyOf(o);
      const cur = m.get(k) ?? { n: 0, total: 0 };
      m.set(k, { n: cur.n + 1, total: cur.total + o.total });
    }
    return [...m.entries()].sort((a, b) => b[1].n - a[1].n);
  };
  const routes = count((o) => `${city(o.from)} ← ${city(o.to)}`).slice(0, 5);
  const vehicles = count((o) => o.vehicleName);
  const topCustomers = [...loadFleet().customers].sort((a, b) => b.orders - a.orders).slice(0, 4);

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-[30px] font-extrabold text-navy">التقارير</h1>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi name="قيمة الشحنات (جنيه)" value={fmt(gmv)} />
        <Kpi name="عدد الطلبات" value={String(orders.length)} />
        <Kpi name="عمولة الرحلات المكتملة (جنيه)" value={fmt(commission)} />
        <Kpi name="نسبة الإلغاء" value={`${cancelRate}%`} />
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-2">
        <section className={aBox}>
          <h2 className={aTitle}>الطلبات حسب الحالة</h2>
          <Bars rows={groups} />
        </section>
        <section className={aBox}>
          <h2 className={aTitle}>أنواع العربيات الأكتر طلبًا</h2>
          <Bars rows={vehicles.map(([label, v]) => ({ label, value: v.n }))} />
        </section>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-2">
        <section className={aBox}>
          <h2 className={aTitle}>أكتر الخطوط طلبًا</h2>
          <table className="stack w-full border-collapse">
            <thead><tr><Th>الخط</Th><Th>الطلبات</Th><Th>القيمة (جنيه)</Th></tr></thead>
            <tbody>
              {routes.map(([label, v]) => (
                <tr key={label}><td className={aCell}>{label}</td><td className={aCell}>{v.n}</td><td className={aCell}>{fmt(v.total)}</td></tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className={aBox}>
          <h2 className={aTitle}>أكتر العملاء طلبًا</h2>
          <table className="stack w-full border-collapse">
            <thead><tr><Th>العميل</Th><Th>الطلبات</Th></tr></thead>
            <tbody>
              {topCustomers.map((c) => (
                <tr key={c.id}><td className={aCell}>{c.name}</td><td className={aCell}>{c.orders}</td></tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <p className="text-[13px] leading-6 text-muted">
        الأرقام بتتحسب من الطلبات الموجودة في المتصفح (اللي عملتها والأمثلة). فلتر الفترة الزمنية هيتضاف لما الطلبات يبقى ليها تواريخ حقيقية من الـ backend.
      </p>
    </div>
  );
}

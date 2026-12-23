"use client";

import { useState } from "react";
import { Badge, Th, aBox, aBtn, aCell, aInput, aLabel, aTitle } from "@/components/AdminUi";
import {
  CUSTOMER_STATUS_LABEL, TRUST_LABEL, uid,
  type CustomerStatus, type FleetCustomer, type TrustLevel,
} from "@/lib/fleet";
import { useFleet } from "@/lib/useFleet";

type Form = { name: string; kind: "individual" | "company"; trust: TrustLevel; creditLimit: string; status: CustomerStatus };
const EMPTY: Form = { name: "", kind: "individual", trust: "new", creditLimit: "0", status: "active" };

export default function AdminCustomersPage() {
  const { fleet, update } = useFleet();
  const [form, setForm] = useState<Form>(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  if (!fleet) return <p className="text-muted">جاري التحميل...</p>;

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));
  const reset = () => { setForm(EMPTY); setEditingId(null); setError(""); };

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const credit = Number(form.creditLimit) || 0;
    if (!form.name.trim()) return setError("اكتب اسم العميل");
    if (credit < 0) return setError("الحد الائتماني مينفعش يكون بالسالب");
    if (form.trust === "new" && credit > 0) return setError("العميل الجديد ما ينفعش ياخد آجل، خلي الحد الائتماني صفر أو ارفع مستواه");
    // TODO: الحفظ عن طريق الـ API، ويتسجّل في سجل العمليات
    const data = { name: form.name.trim(), kind: form.kind, trust: form.trust, creditLimit: credit, status: form.status };
    update((f) => ({
      ...f,
      customers: editingId
        ? f.customers.map((c) => (c.id === editingId ? { ...c, ...data } : c))
        : [...f.customers, { id: uid(), ...data, orders: 0 }],
    }));
    setStatus(editingId ? "تم تعديل العميل" : "تم إضافة العميل");
    reset();
  }

  function edit(c: FleetCustomer) {
    setForm({ name: c.name, kind: c.kind, trust: c.trust, creditLimit: String(c.creditLimit), status: c.status });
    setEditingId(c.id);
    setError("");
    setStatus("");
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-[30px] font-extrabold text-navy">العملاء</h1>
      <div className="grid items-start gap-5 xl:grid-cols-[2fr_1fr]">
        <section className={aBox}>
          <h2 className={aTitle}>كل العملاء</h2>
          <div className="overflow-x-auto">
            <table className="stack w-full min-w-[720px] border-collapse">
              <thead><tr><Th>العميل</Th><Th>النوع</Th><Th>مستوى الثقة</Th><Th>الحد الائتماني (جنيه)</Th><Th>الطلبات</Th><Th>الحالة</Th><Th /></tr></thead>
              <tbody>
                {fleet.customers.map((c) => {
                  const t = TRUST_LABEL[c.trust];
                  const s = CUSTOMER_STATUS_LABEL[c.status];
                  return (
                    <tr key={c.id}>
                      <td className={`${aCell} font-bold`}>{c.name}</td>
                      <td className={aCell}>{c.kind === "company" ? "شركة" : "فرد"}</td>
                      <td className={aCell}><Badge tone={t.tone}>{t.label}</Badge></td>
                      <td className={aCell}>{c.creditLimit ? c.creditLimit.toLocaleString("en-US") : "-"}</td>
                      <td className={aCell}>{c.orders}</td>
                      <td className={aCell}><Badge tone={s.tone}>{s.label}</Badge></td>
                      <td className={aCell}><button type="button" onClick={() => edit(c)} className={`${aBtn} border-2 border-navy text-navy hover:bg-navy/5`}>تعديل</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[13px] leading-6 text-muted">
            العميل الجديد بيدفع مقدمًا، وبعد رحلات ناجحة ترفع مستواه. الآجل (الحد الائتماني) للشركات المعتمدة بعد مراجعتك.
          </p>
          {status && <p role="status" className="mt-3 rounded-xl bg-green-100 px-4 py-2.5 text-sm text-green-800">{status}</p>}
        </section>

        <section className={aBox}>
          <h2 className={aTitle}>{editingId ? "تعديل عميل" : "إضافة عميل"}</h2>
          <form onSubmit={submit} noValidate>
            <label htmlFor="c-name" className={`${aLabel} !mt-0`}>الاسم</label>
            <input id="c-name" className={aInput} value={form.name} onChange={(e) => set("name", e.target.value)} />
            <label htmlFor="c-kind" className={aLabel}>النوع</label>
            <select id="c-kind" className={aInput} value={form.kind} onChange={(e) => set("kind", e.target.value as Form["kind"])}>
              <option value="individual">فرد</option>
              <option value="company">شركة</option>
            </select>
            <label htmlFor="c-trust" className={aLabel}>مستوى الثقة</label>
            <select id="c-trust" className={aInput} value={form.trust} onChange={(e) => set("trust", e.target.value as TrustLevel)}>
              {(Object.keys(TRUST_LABEL) as TrustLevel[]).map((t) => <option key={t} value={t}>{TRUST_LABEL[t].label}</option>)}
            </select>
            <label htmlFor="c-credit" className={aLabel}>الحد الائتماني (جنيه)</label>
            <input id="c-credit" type="number" min="0" className={aInput} value={form.creditLimit} onChange={(e) => set("creditLimit", e.target.value)} />
            <label htmlFor="c-st" className={aLabel}>الحالة</label>
            <select id="c-st" className={aInput} value={form.status} onChange={(e) => set("status", e.target.value as CustomerStatus)}>
              {(Object.keys(CUSTOMER_STATUS_LABEL) as CustomerStatus[]).map((s) => <option key={s} value={s}>{CUSTOMER_STATUS_LABEL[s].label}</option>)}
            </select>
            {error && <p role="alert" className="mt-3 text-sm font-semibold text-red-800">{error}</p>}
            <div className="mt-4 flex gap-2">
              <button type="submit" className={`${aBtn} !min-h-11 flex-1 bg-orange text-navy hover:bg-[#ff8d3a]`}>{editingId ? "حفظ التعديلات" : "إضافة العميل"}</button>
              {editingId && <button type="button" onClick={reset} className={`${aBtn} !min-h-11 border-2 border-navy text-navy hover:bg-navy/5`}>إلغاء</button>}
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { Th, aBox, aCell, aInput, aLabel, aTitle } from "@/components/AdminUi";
import { fmtAt, fmtTime, listAudit, type AuditEntry } from "@/lib/audit";

export default function AdminAuditPage() {
  const [list, setList] = useState<AuditEntry[] | null>(null);
  const [admin, setAdmin] = useState("");
  const [action, setAction] = useState("");
  const [from, setFrom] = useState("");

  useEffect(() => {
    setList(listAudit());
  }, []);

  const admins = useMemo(() => [...new Set((list ?? []).map((e) => e.admin))], [list]);
  const actions = useMemo(() => [...new Set((list ?? []).map((e) => e.action))], [list]);

  const shown = (list ?? []).filter(
    (e) => (!admin || e.admin === admin) && (!action || e.action === action) && (!from || e.at.slice(0, 10) >= from),
  );

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-[30px] font-extrabold text-navy">سجل العمليات</h1>

      <div className="flex flex-wrap items-end gap-4 rounded-2xl border border-line bg-white p-5">
        <div>
          <label htmlFor="f-admin" className={`${aLabel} !mt-0`}>الأدمن</label>
          <select id="f-admin" className={`${aInput} w-52`} value={admin} onChange={(e) => setAdmin(e.target.value)}>
            <option value="">الكل</option>
            {admins.map((a) => <option key={a}>{a}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="f-act" className={`${aLabel} !mt-0`}>نوع الإجراء</label>
          <select id="f-act" className={`${aInput} w-52`} value={action} onChange={(e) => setAction(e.target.value)}>
            <option value="">الكل</option>
            {actions.map((a) => <option key={a}>{a}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="f-from" className={`${aLabel} !mt-0`}>من تاريخ</label>
          <input id="f-from" type="date" className={`${aInput} w-48`} value={from} onChange={(e) => setFrom(e.target.value)} />
        </div>
      </div>

      <section className={aBox}>
        <h2 className={aTitle}>آخر العمليات</h2>
        {list === null ? (
          <p className="text-muted">جاري التحميل...</p>
        ) : shown.length === 0 ? (
          <p className="py-6 text-center text-muted">مفيش عمليات مطابقة.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="stack w-full min-w-[820px] border-collapse">
              <thead><tr><Th>الوقت</Th><Th>الأدمن</Th><Th>الإجراء</Th><Th>على</Th><Th>قبل</Th><Th>بعد</Th><Th>السبب</Th></tr></thead>
              <tbody>
                {shown.map((e) => (
                  <tr key={e.id}>
                    <td className={aCell}>{fmtAt(e.at)} <span dir="ltr" className="text-muted">{fmtTime(e.at)}</span></td>
                    <td className={aCell}>{e.admin}</td>
                    <td className={`${aCell} font-bold`}>{e.action}</td>
                    <td className={aCell}>{e.target}</td>
                    <td className={aCell}>{e.before}</td>
                    <td className={aCell}>{e.after}</td>
                    <td className={aCell}>{e.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-3 text-[13px] leading-6 text-muted">
          السجل للقراءة فقط، ولا يمكن تعديله أو حذفه. العمليات اللي بتعملها هنا (تعيين، إلغاء، تسعير، صرف، قرار شكوى) بتظهر فوق، والأمثلة تحتها.
        </p>
      </section>
    </div>
  );
}

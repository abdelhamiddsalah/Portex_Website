"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Badge, aBox, aBtn, aInput, aLabel, aTitle } from "@/components/AdminUi";
import { fmtAt, logAction } from "@/lib/audit";
import {
  ACTION_LABEL, STATUS_LABEL, getComplaint, saveComplaint,
  type Complaint, type ComplaintStatus, type DecisionAction,
} from "@/lib/complaints";
import { loadAdmin } from "@/lib/admin";
import { getOrder, type StoredOrder } from "@/lib/orders";
import { formatEGP } from "@/lib/pricing";

function Row({ name, value }: { name: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 border-b border-line py-2 last:border-b-0 text-[15px]">
      <span className="text-muted">{name}</span>
      <b>{value}</b>
    </div>
  );
}

export function ComplaintView() {
  const { id } = useParams<{ id: string }>();
  const [c, setC] = useState<Complaint | null | undefined>(undefined);
  const [order, setOrder] = useState<StoredOrder | null>(null);
  const [action, setAction] = useState<DecisionAction>("none");
  const [amount, setAmount] = useState("0");
  const [status, setStatus] = useState<ComplaintStatus>("open");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const found = getComplaint(id);
    setC(found);
    if (found) {
      setOrder(getOrder(found.orderId));
      setAction(found.decision?.action ?? "none");
      setAmount(String(found.decision?.amount ?? 0));
      setStatus(found.status);
    }
  }, [id]);

  if (c === undefined) return <p className="text-muted">جاري التحميل...</p>;
  if (c === null) {
    return (
      <p className="text-muted">
        الشكوى مش موجودة. <Link href="/admin/complaints" className="font-bold text-navy underline">رجوع للشكاوى</Link>
      </p>
    );
  }
  const cur: Complaint = c;
  const st = STATUS_LABEL[cur.status];

  function addNote() {
    if (!note.trim()) return;
    const next = { ...cur, notes: [...cur.notes, { by: loadAdmin()?.email ?? "أدمن", text: note.trim(), at: new Date().toISOString() }] };
    saveComplaint(next);
    setC(next);
    setNote("");
  }

  function saveDecision(e: React.FormEvent) {
    e.preventDefault();
    const amt = Number(amount) || 0;
    if ((action === "compensate" || action === "deduct") && amt <= 0) return setError("اكتب مبلغ أكبر من صفر");
    // TODO: القرار والتعويض عن طريق الـ API، والخصم من المستحقات بيتنفذ في الـ backend
    const next: Complaint = { ...cur, status, decision: { action, amount: action === "compensate" || action === "deduct" ? amt : 0 } };
    saveComplaint(next);
    logAction({
      action: "قرار في شكوى", target: cur.id,
      before: STATUS_LABEL[cur.status].label,
      after: `${STATUS_LABEL[status].label} · ${ACTION_LABEL[action]}${next.decision!.amount ? ` ${next.decision!.amount} جنيه` : ""}`,
      reason: cur.type,
    });
    setC(next);
    setError("");
    setMsg("تم حفظ القرار.");
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-[30px] font-extrabold text-navy">شكوى {cur.id}</h1>
        <Badge tone={st.tone}>{st.label}</Badge>
        <Link href="/admin/complaints" className="mr-auto font-semibold text-navy underline">رجوع للشكاوى</Link>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[1.5fr_1fr]">
        <div className="flex flex-col gap-5">
          <section className={aBox}>
            <h2 className={aTitle}>تفاصيل الشكوى</h2>
            <Row name="النوع" value={cur.type} />
            <Row name="العميل" value={cur.customer} />
            <Row name="الطلب" value={`#${cur.orderId}`} />
            <Row name="تاريخ الفتح" value={fmtAt(cur.at)} />
            <p className="mt-3 rounded-xl bg-surface px-4 py-3 text-[15px] leading-7">{cur.text}</p>
          </section>

          <section className={aBox}>
            <h2 className={aTitle}>الملاحظات الداخلية</h2>
            {cur.notes.length === 0 && <p className="text-sm text-muted">مفيش ملاحظات لسه.</p>}
            {cur.notes.map((n, i) => (
              <div key={i} className="border-b border-line py-2.5 text-sm last:border-b-0">
                <b>{n.by}</b> · {fmtAt(n.at)}
                <div className="mt-0.5 leading-6">{n.text}</div>
              </div>
            ))}
            <label htmlFor="note" className={aLabel}>أضف ملاحظة</label>
            <textarea id="note" className={`${aInput} h-20 py-2`} value={note} onChange={(e) => setNote(e.target.value)} />
            <button type="button" onClick={addNote} className={`${aBtn} mt-2.5 bg-navy text-white hover:bg-[#12385f]`}>إضافة</button>
          </section>
        </div>

        <div className="flex flex-col gap-5">
          <section className={aBox}>
            <h2 className={aTitle}>القرار</h2>
            <form onSubmit={saveDecision} noValidate>
              <fieldset className="border-0 p-0">
                <legend className="mb-1 p-0 text-sm font-semibold">الإجراء</legend>
                {(Object.keys(ACTION_LABEL) as DecisionAction[]).map((a) => (
                  <label key={a} className="flex items-center gap-2 py-1.5">
                    <input type="radio" name="act" checked={action === a} onChange={() => setAction(a)} /> {ACTION_LABEL[a]}
                  </label>
                ))}
              </fieldset>
              {(action === "compensate" || action === "deduct") && (
                <>
                  <label htmlFor="amt" className={aLabel}>المبلغ (جنيه)</label>
                  <input id="amt" type="number" min="0" className={aInput} value={amount} onChange={(e) => setAmount(e.target.value)} />
                </>
              )}
              <label htmlFor="st" className={aLabel}>حالة الشكوى</label>
              <select id="st" className={aInput} value={status} onChange={(e) => setStatus(e.target.value as ComplaintStatus)}>
                {(Object.keys(STATUS_LABEL) as ComplaintStatus[]).map((s) => <option key={s} value={s}>{STATUS_LABEL[s].label}</option>)}
              </select>
              {error && <p role="alert" className="mt-3 text-sm font-semibold text-red-800">{error}</p>}
              {msg && <p role="status" className="mt-3 rounded-xl bg-green-100 px-4 py-2.5 text-sm text-green-800">{msg}</p>}
              <button type="submit" className={`${aBtn} !min-h-11 mt-4 w-full bg-orange text-navy hover:bg-[#ff8d3a]`}>حفظ القرار</button>
            </form>
          </section>

          <section className={aBox}>
            <h2 className={aTitle}>الطلب المرتبط</h2>
            {order && (
              <>
                <Row name="المسار" value={`${order.from} ← ${order.to}`} />
                <Row name="العربية" value={order.vehicleName} />
                <Row name="السعر" value={formatEGP(order.total)} />
              </>
            )}
            <Link href={`/admin/orders/${cur.orderId}`} className={`${aBtn} mt-3 flex !min-h-11 items-center justify-center border-2 border-navy text-navy hover:bg-navy/5`}>
              فتح الطلب
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}

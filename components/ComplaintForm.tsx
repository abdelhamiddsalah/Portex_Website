"use client";

import { useState } from "react";
import { COMPLAINT_TYPES, createComplaint } from "@/lib/complaints";

const field =
  "w-full rounded-[10px] border-[1.5px] border-gray-500 bg-white px-3 text-[15px] text-foreground";

// زرار "الإبلاغ عن مشكلة" في صفحة التتبع: بيفتح نموذج بسيط
export function ComplaintForm({ orderId }: { orderId: string }) {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState(COMPLAINT_TYPES[0]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [doneId, setDoneId] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) {
      setError("اكتب وصف المشكلة");
      return;
    }
    // TODO: إرسال الشكوى للـ API
    const c = createComplaint(orderId, type, text.trim());
    setDoneId(c.id);
    setOpen(false);
    setText("");
    setError("");
  }

  if (doneId) {
    return (
      <p role="status" className="mt-3 rounded-xl bg-green-100 px-4 py-3 text-sm leading-6 text-green-800">
        تم تسجيل شكواك برقم {doneId}. هنراجعها ونتواصل معاك.
      </p>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-3 min-h-[46px] w-full rounded-xl border-2 border-red-800 px-5 text-[15px] font-bold text-red-800 transition-colors hover:bg-red-50"
      >
        الإبلاغ عن مشكلة
      </button>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="mt-3 flex flex-col gap-2.5">
      <label htmlFor="c-type" className="text-sm font-semibold">نوع المشكلة</label>
      <select id="c-type" className={`${field} h-11`} value={type} onChange={(e) => setType(e.target.value)}>
        {COMPLAINT_TYPES.map((t) => (
          <option key={t}>{t}</option>
        ))}
      </select>
      <label htmlFor="c-text" className="text-sm font-semibold">وصف المشكلة</label>
      <textarea id="c-text" className={`${field} min-h-24 py-2`} value={text} onChange={(e) => setText(e.target.value)} />
      {error && (
        <p role="alert" className="text-sm font-semibold text-red-800">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button type="submit" className="min-h-11 flex-1 rounded-xl bg-orange font-bold text-navy hover:bg-[#ff8d3a]">
          إرسال الشكوى
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="min-h-11 rounded-xl border-2 border-navy px-4 font-bold text-navy hover:bg-navy/5"
        >
          إلغاء
        </button>
      </div>
    </form>
  );
}

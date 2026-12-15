"use client";

import { useEffect, useState } from "react";
import { loadAddresses, saveAddresses, type Address } from "@/lib/addresses";

const box = "rounded-2xl border border-line bg-white p-5";
const boxTitle = "mb-3.5 text-[19px] font-bold text-navy";
const field =
  "h-11 w-full rounded-[10px] border-[1.5px] border-gray-500 bg-white px-3 text-[15px] text-foreground";
const label = "mb-1 mt-3 block text-sm font-semibold";
const btn = "min-h-[42px] rounded-xl px-4 text-sm font-bold transition-colors";

type Form = Omit<Address, "id">;
const EMPTY: Form = { name: "", city: "", details: "", contactName: "", contactPhone: "", notes: "" };

function validPhone(raw: string) {
  let n = raw.replace(/\D/g, "");
  if (n.startsWith("20") && n.length === 12) n = n.slice(2);
  n = n.replace(/^0/, "");
  return /^1[0125]\d{8}$/.test(n);
}

export default function AddressesPage() {
  const [list, setList] = useState<Address[]>([]);
  const [form, setForm] = useState<Form>(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    setList(loadAddresses());
  }, []);

  function update(key: keyof Form, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function reset() {
    setForm(EMPTY);
    setEditingId(null);
    setError("");
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.city.trim() || !form.details.trim()) {
      setError("اكتب اسم العنوان والمحافظة والعنوان بالتفصيل");
      return;
    }
    if (form.contactPhone.trim() && !validPhone(form.contactPhone)) {
      setError("رقم موبايل المسؤول عن الاستلام مش صحيح");
      return;
    }
    const clean: Form = {
      name: form.name.trim(),
      city: form.city.trim(),
      details: form.details.trim(),
      contactName: form.contactName.trim(),
      contactPhone: form.contactPhone.trim(),
      notes: form.notes.trim(),
    };
    // TODO: حفظ العنوان عن طريق الـ API
    const next = editingId
      ? list.map((a) => (a.id === editingId ? { ...a, ...clean } : a))
      : [...list, { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ...clean }];
    setList(next);
    saveAddresses(next);
    setStatus(editingId ? "تم تعديل العنوان" : "تم حفظ العنوان");
    reset();
  }

  function edit(a: Address) {
    const { id, ...rest } = a;
    setForm(rest);
    setEditingId(id);
    setError("");
    setStatus("");
  }

  function remove(id: string) {
    if (!window.confirm("متأكد إنك عايز تحذف العنوان ده؟")) return;
    const next = list.filter((a) => a.id !== id);
    setList(next);
    saveAddresses(next);
    if (editingId === id) reset();
    setStatus("تم حذف العنوان");
  }

  return (
    <div className="grid items-start gap-6 md:grid-cols-[1.6fr_1fr]">
      <section className={box}>
        <h2 className={boxTitle}>العناوين المحفوظة</h2>
        {list.length === 0 ? (
          <p className="py-4 leading-7 text-muted">
            لسه ما ضفتش عناوين. ضيف عناوين التحميل المتكررة (مخزن، محل) وهتختصر وقت طلباتك الجاية.
          </p>
        ) : (
          <ul className="m-0 list-none p-0">
            {list.map((a) => (
              <li key={a.id} className="border-b border-line py-3.5 last:border-b-0">
                <b className="text-base">{a.name}</b>
                <div className="my-0.5 text-sm text-muted">
                  {a.city}، {a.details}
                </div>
                {(a.contactName || a.contactPhone) && (
                  <div className="text-sm text-muted">
                    المسؤول عن الاستلام: {a.contactName}
                    {a.contactName && a.contactPhone ? " · " : ""}
                    <span dir="ltr">{a.contactPhone}</span>
                  </div>
                )}
                {a.notes && <div className="text-sm text-muted">ملاحظات: {a.notes}</div>}
                <div className="mt-2.5 flex gap-2">
                  <button type="button" onClick={() => edit(a)} className={`${btn} border-2 border-navy text-navy hover:bg-navy/5`}>
                    تعديل
                  </button>
                  <button type="button" onClick={() => remove(a.id)} className={`${btn} border-2 border-red-800 text-red-800 hover:bg-red-50`}>
                    حذف
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        {status && (
          <p role="status" className="mt-3 rounded-xl bg-green-100 px-4 py-2.5 text-sm text-green-800">
            {status}
          </p>
        )}
      </section>

      <section className={box}>
        <h2 className={boxTitle}>{editingId ? "تعديل العنوان" : "إضافة عنوان"}</h2>
        <form onSubmit={submit} noValidate>
          <label htmlFor="a-name" className={`${label} !mt-0`}>اسم العنوان</label>
          <input id="a-name" className={field} placeholder="مثلاً: المخزن" value={form.name} onChange={(e) => update("name", e.target.value)} />
          <label htmlFor="a-city" className={label}>المحافظة والمدينة</label>
          <input id="a-city" className={field} placeholder="القاهرة، العبور" value={form.city} onChange={(e) => update("city", e.target.value)} />
          <label htmlFor="a-details" className={label}>العنوان بالتفصيل</label>
          <input id="a-details" className={field} value={form.details} onChange={(e) => update("details", e.target.value)} />
          <label htmlFor="a-contact" className={label}>اسم المسؤول عن الاستلام</label>
          <input id="a-contact" className={field} value={form.contactName} onChange={(e) => update("contactName", e.target.value)} />
          <label htmlFor="a-phone" className={label}>رقم موبايله</label>
          <input id="a-phone" type="tel" dir="ltr" className={field} placeholder="01XXXXXXXXX" value={form.contactPhone} onChange={(e) => update("contactPhone", e.target.value)} />
          <label htmlFor="a-notes" className={label}>ملاحظات (دور، مصعد، مدخل خلفي)</label>
          <input id="a-notes" className={field} value={form.notes} onChange={(e) => update("notes", e.target.value)} />
          {error && (
            <p role="alert" className="mt-3 text-sm font-semibold text-red-800">
              {error}
            </p>
          )}
          <div className="mt-4 flex gap-2">
            <button type="submit" className={`${btn} flex-1 bg-orange text-navy hover:bg-[#ff8d3a]`}>
              {editingId ? "حفظ التعديلات" : "حفظ العنوان"}
            </button>
            {editingId && (
              <button type="button" onClick={reset} className={`${btn} border-2 border-navy text-navy hover:bg-navy/5`}>
                إلغاء
              </button>
            )}
          </div>
        </form>
      </section>
    </div>
  );
}

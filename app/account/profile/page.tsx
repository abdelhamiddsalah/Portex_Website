"use client";

import { useEffect, useState } from "react";
import { EMPTY_PROFILE, loadProfile, saveProfile, type Profile } from "@/lib/profile";

const box = "rounded-2xl border border-line bg-white p-5";
const boxTitle = "mb-3.5 text-[19px] font-bold text-navy";
const field =
  "h-11 w-full rounded-[10px] border-[1.5px] border-gray-500 bg-white px-3 text-[15px] text-foreground";
const label = "mb-1 mt-3 block text-sm font-semibold";

const activities = ["تاجر جملة", "مصنع", "شركة توزيع", "متجر أونلاين", "مقاول"];

export default function ProfilePage() {
  const [form, setForm] = useState<Profile>(EMPTY_PROFILE);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    const p = loadProfile();
    if (p) setForm(p);
  }, []);

  function update<K extends keyof Profile>(key: K, value: Profile[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setStatus("");
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("اكتب اسمك");
      return;
    }
    if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      setError("البريد الإلكتروني مش صحيح");
      return;
    }
    // TODO: حفظ البيانات عن طريق الـ API
    saveProfile({
      ...form,
      name: form.name.trim(),
      email: form.email.trim(),
      company: form.company.trim(),
      taxNumber: form.taxNumber.trim(),
      commercialRegister: form.commercialRegister.trim(),
    });
    setError("");
    setStatus("تم حفظ التغييرات");
  }

  const notifyItem = (key: keyof Profile["notify"], text: string) => (
    <label className="flex items-center gap-2.5 py-1.5">
      <input
        type="checkbox"
        className="size-5 accent-navy"
        checked={form.notify[key]}
        onChange={(e) => update("notify", { ...form.notify, [key]: e.target.checked })}
      />
      {text}
    </label>
  );

  return (
    <div className="grid items-start gap-6 md:grid-cols-[1.6fr_1fr]">
      <section className={box}>
        <h2 className={boxTitle}>بياناتي</h2>
        <form onSubmit={submit} noValidate>
          <label htmlFor="p-name" className={`${label} !mt-0`}>الاسم</label>
          <input id="p-name" autoComplete="name" className={field} value={form.name} onChange={(e) => update("name", e.target.value)} />

          <label htmlFor="p-phone" className={label}>رقم الموبايل</label>
          <input
            id="p-phone"
            dir="ltr"
            readOnly
            className={`${field} bg-surface text-start`}
            value={form.phone ? `+20 ${form.phone}` : "غير مسجّل، سجّل الدخول أولًا"}
          />
          <p className="mt-1 text-[13px] text-muted">لتغيير الرقم تواصل مع الدعم.</p>

          <label htmlFor="p-email" className={label}>البريد الإلكتروني (اختياري)</label>
          <input id="p-email" type="email" dir="ltr" autoComplete="email" className={`${field} text-start`} value={form.email} onChange={(e) => update("email", e.target.value)} />

          <label htmlFor="p-activity" className={label}>نوع النشاط</label>
          <select id="p-activity" className={field} value={form.activity} onChange={(e) => update("activity", e.target.value)}>
            {activities.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>

          <label htmlFor="p-company" className={label}>اسم الشركة</label>
          <input id="p-company" autoComplete="organization" className={field} value={form.company} onChange={(e) => update("company", e.target.value)} />

          <label htmlFor="p-tax" className={label}>الرقم الضريبي</label>
          <input id="p-tax" className={field} value={form.taxNumber} onChange={(e) => update("taxNumber", e.target.value)} />

          <label htmlFor="p-cr" className={label}>السجل التجاري</label>
          <input id="p-cr" className={field} value={form.commercialRegister} onChange={(e) => update("commercialRegister", e.target.value)} />

          {error && (
            <p role="alert" className="mt-3 text-sm font-semibold text-red-800">
              {error}
            </p>
          )}
          {status && (
            <p role="status" className="mt-3 rounded-xl bg-green-100 px-4 py-2.5 text-sm text-green-800">
              {status}
            </p>
          )}
          <button type="submit" className="mt-4 min-h-11 rounded-xl bg-orange px-6 text-[15px] font-bold text-navy hover:bg-[#ff8d3a]">
            حفظ التغييرات
          </button>
        </form>
      </section>

      <div className="flex flex-col gap-4">
        <section className={box}>
          <h2 className={boxTitle}>مستوى الحساب</h2>
          {/* TODO: المستوى الحقيقي من الـ API */}
          <span className="inline-block rounded-full bg-gray-200 px-3 py-0.5 text-[13px] font-semibold text-gray-700">
            عميل جديد
          </span>
          <p className="mt-2.5 text-sm leading-7 text-muted">
            بعد عدد من الرحلات الناجحة ممكن نرفع مستوى حسابك ونفتحلك خيارات دفع إضافية.
          </p>
        </section>

        <section className={box}>
          <h2 className={boxTitle}>الإشعارات</h2>
          {notifyItem("whatsapp", "واتساب")}
          {notifyItem("sms", "رسائل SMS")}
          {notifyItem("email", "البريد الإلكتروني")}
          <p className="mt-1 text-[13px] text-muted">اضغط "حفظ التغييرات" بعد التعديل.</p>
        </section>
      </div>
    </div>
  );
}

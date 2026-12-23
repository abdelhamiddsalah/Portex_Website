"use client";

import { useState } from "react";
import { Badge, Th, aBox, aBtn, aCell, aInput, aLabel, aTitle } from "@/components/AdminUi";
import {
  ACCOUNT_LABEL, AVAIL_LABEL, OWNERSHIP_LABEL, expiryTone, fmtDate, uid,
  type AccountStatus, type FleetDriver, type Ownership,
} from "@/lib/fleet";
import { logAction } from "@/lib/audit";
import { useFleet } from "@/lib/useFleet";
import { isEgyptianMobile, normalizeEgyptianMobile } from "@/lib/validate";

type Form = {
  name: string; phone: string; nationalId: string; licenseNumber: string;
  licenseExpiry: string; vehicleId: string; ownership: Ownership;
};
const EMPTY: Form = { name: "", phone: "", nationalId: "", licenseNumber: "", licenseExpiry: "", vehicleId: "", ownership: "company" };

export default function AdminDriversPage() {
  const { fleet, update } = useFleet();
  const [form, setForm] = useState<Form>(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  if (!fleet) return <p className="text-muted">جاري التحميل...</p>;

  const set = (k: keyof Form, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const reset = () => { setForm(EMPTY); setEditingId(null); setError(""); };
  const vehicleOf = (id: string) => fleet.vehicles.find((v) => v.id === id);

  // العربيات اللي تقدر تتربط بالسواق ده (مش مربوطة بسواق تاني)
  const freeVehicles = fleet.vehicles.filter(
    (v) => !fleet.drivers.some((d) => d.vehicleId === v.id && d.id !== editingId),
  );

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const phone = normalizeEgyptianMobile(form.phone);
    if (!form.name.trim()) return setError("اكتب اسم السواق");
    if (!isEgyptianMobile(form.phone)) return setError("رقم الموبايل مش صحيح");
    if (fleet!.drivers.some((d) => d.phone === phone && d.id !== editingId)) return setError("الرقم ده مسجّل لسواق تاني");
    if (!/^\d{14}$/.test(form.nationalId.trim())) return setError("الرقم القومي لازم يكون 14 رقم");
    if (!form.licenseNumber.trim()) return setError("اكتب رقم رخصة القيادة");
    if (!form.licenseExpiry) return setError("اختار تاريخ انتهاء الرخصة");
    // TODO: الحفظ والتحقق عن طريق الـ API (ورفع صور السواق والرخصة)
    const data = { ...form, name: form.name.trim(), phone, nationalId: form.nationalId.trim(), licenseNumber: form.licenseNumber.trim() };
    update((f) => ({
      ...f,
      drivers: editingId
        ? f.drivers.map((d) => (d.id === editingId ? { ...d, ...data } : d))
        : [...f.drivers, { id: uid(), ...data, accountStatus: "active", availability: "offline" }],
    }));
    logAction({ action: editingId ? "تعديل سواق" : "إضافة سواق", target: form.name.trim(), before: "-", after: "-", reason: "-" });
    setStatus(editingId ? "تم تعديل بيانات السواق" : "تم إضافة السواق");
    reset();
  }

  function edit(d: FleetDriver) {
    setForm({ name: d.name, phone: d.phone, nationalId: d.nationalId, licenseNumber: d.licenseNumber, licenseExpiry: d.licenseExpiry, vehicleId: d.vehicleId, ownership: d.ownership });
    setEditingId(d.id);
    setError("");
    setStatus("");
  }

  function setAccount(d: FleetDriver, s: AccountStatus) {
    if (s === "disabled" && !window.confirm(`متأكد إنك عايز تفصل ${d.name}؟ الحساب هيتقفل نهائيًا.`)) return;
    // TODO: التغيير عن طريق الـ API، ويتسجّل في سجل العمليات
    update((f) => ({ ...f, drivers: f.drivers.map((x) => (x.id === d.id ? { ...x, accountStatus: s, availability: s === "active" ? x.availability : "offline" } : x)) }));
    logAction({ action: "تغيير حالة سواق", target: d.name, before: ACCOUNT_LABEL[d.accountStatus].label, after: ACCOUNT_LABEL[s].label, reason: "-" });
    setStatus(`تم تغيير حالة ${d.name}`);
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-[30px] font-extrabold text-navy">السواقين</h1>
      <div className="grid items-start gap-5 xl:grid-cols-[2fr_1fr]">
        <section className={aBox}>
          <h2 className={aTitle}>كل السواقين</h2>
          <div className="overflow-x-auto">
            <table className="stack w-full min-w-[820px] border-collapse">
              <thead>
                <tr><Th>السواق</Th><Th>العربية</Th><Th>الملكية</Th><Th>رخصة القيادة تنتهي</Th><Th>حالة الحساب</Th><Th>التوفر</Th><Th /></tr>
              </thead>
              <tbody>
                {fleet.drivers.map((d) => {
                  const v = vehicleOf(d.vehicleId);
                  const ex = expiryTone(d.licenseExpiry);
                  const acc = ACCOUNT_LABEL[d.accountStatus];
                  const av = AVAIL_LABEL[d.availability];
                  return (
                    <tr key={d.id}>
                      <td className={`${aCell} font-bold`}>{d.name}<div dir="ltr" className="text-start text-xs font-normal text-muted">+20 {d.phone}</div></td>
                      <td className={aCell}>{v ? `${v.type} · ${v.plate}` : "-"}</td>
                      <td className={aCell}>{OWNERSHIP_LABEL[d.ownership]}</td>
                      <td className={aCell}>{fmtDate(d.licenseExpiry)} {ex && <Badge tone={ex.tone}>{ex.text}</Badge>}</td>
                      <td className={aCell}><Badge tone={acc.tone}>{acc.label}</Badge></td>
                      <td className={aCell}>{d.accountStatus === "active" ? <Badge tone={av.tone}>{av.label}</Badge> : "-"}</td>
                      <td className={aCell}>
                        <div className="flex flex-wrap gap-1.5">
                          <button type="button" onClick={() => edit(d)} className={`${aBtn} border-2 border-navy text-navy hover:bg-navy/5`}>تعديل</button>
                          {d.accountStatus === "active" && <button type="button" onClick={() => setAccount(d, "suspended")} className={`${aBtn} border-2 border-amber-800 text-amber-800 hover:bg-amber-50`}>إيقاف</button>}
                          {d.accountStatus === "suspended" && <button type="button" onClick={() => setAccount(d, "active")} className={`${aBtn} bg-navy text-white hover:bg-[#12385f]`}>تفعيل</button>}
                          {d.accountStatus !== "disabled" && <button type="button" onClick={() => setAccount(d, "disabled")} className={`${aBtn} border-2 border-red-800 text-red-800 hover:bg-red-50`}>فصل</button>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[13px] text-muted">
            حالة الحساب بيتحكم فيها الأدمن، والتوفر بيتحكم فيه السواق من البوابة. الطلب بيتعيّن لسواق نشط ومتاح فقط.
          </p>
          {status && <p role="status" className="mt-3 rounded-xl bg-green-100 px-4 py-2.5 text-sm text-green-800">{status}</p>}
        </section>

        <section className={aBox}>
          <h2 className={aTitle}>{editingId ? "تعديل سواق" : "إضافة سواق"}</h2>
          <form onSubmit={submit} noValidate>
            <label htmlFor="f-name" className={`${aLabel} !mt-0`}>الاسم الكامل</label>
            <input id="f-name" className={aInput} value={form.name} onChange={(e) => set("name", e.target.value)} />
            <label htmlFor="f-phone" className={aLabel}>رقم الموبايل (+20)</label>
            <input id="f-phone" type="tel" dir="ltr" className={`${aInput} text-start`} value={form.phone} onChange={(e) => set("phone", e.target.value)} />
            <label htmlFor="f-nid" className={aLabel}>الرقم القومي (14 رقم)</label>
            <input id="f-nid" inputMode="numeric" maxLength={14} dir="ltr" className={`${aInput} text-start`} value={form.nationalId} onChange={(e) => set("nationalId", e.target.value)} />
            <label htmlFor="f-lic" className={aLabel}>رقم رخصة القيادة</label>
            <input id="f-lic" className={aInput} value={form.licenseNumber} onChange={(e) => set("licenseNumber", e.target.value)} />
            <label htmlFor="f-exp" className={aLabel}>تاريخ انتهاء الرخصة</label>
            <input id="f-exp" type="date" className={aInput} value={form.licenseExpiry} onChange={(e) => set("licenseExpiry", e.target.value)} />
            <label htmlFor="f-veh" className={aLabel}>العربية</label>
            <select id="f-veh" className={aInput} value={form.vehicleId} onChange={(e) => set("vehicleId", e.target.value)}>
              <option value="">بدون عربية</option>
              {freeVehicles.map((v) => <option key={v.id} value={v.id}>{v.type} · {v.plate}</option>)}
            </select>
            <fieldset className="mt-3 border-0 p-0">
              <legend className="mb-1 p-0 text-sm font-semibold">نوع الملكية</legend>
              {(["company", "external"] as Ownership[]).map((o) => (
                <label key={o} className="ml-4 inline-flex items-center gap-1.5">
                  <input type="radio" name="own" checked={form.ownership === o} onChange={() => set("ownership", o)} /> {OWNERSHIP_LABEL[o]}
                </label>
              ))}
            </fieldset>
            <p className="mt-3 text-[13px] leading-6 text-muted">رفع صورة السواق والرخصة هيتفعّل لما نربط الـ backend. السواق بيدخل برقم موبايله وكود تأكيد، ومفيش تسجيل ذاتي.</p>
            {error && <p role="alert" className="mt-2 text-sm font-semibold text-red-800">{error}</p>}
            <div className="mt-3 flex gap-2">
              <button type="submit" className={`${aBtn} !min-h-11 flex-1 bg-orange text-navy hover:bg-[#ff8d3a]`}>{editingId ? "حفظ التعديلات" : "إضافة السواق"}</button>
              {editingId && <button type="button" onClick={reset} className={`${aBtn} !min-h-11 border-2 border-navy text-navy hover:bg-navy/5`}>إلغاء</button>}
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { Badge, Th, aBox, aBtn, aCell, aInput, aLabel, aTitle } from "@/components/AdminUi";
import {
  OWNERSHIP_LABEL, VEHICLE_STATUS_LABEL, expiryTone, fmtDate, uid,
  type FleetVehicle, type Ownership, type VehicleStatus,
} from "@/lib/fleet";
import { VEHICLES } from "@/lib/pricing";
import { useFleet } from "@/lib/useFleet";

type Form = { plate: string; type: string; ownership: Ownership; licenseExpiry: string; status: VehicleStatus };
const EMPTY: Form = { plate: "", type: VEHICLES[0].name, ownership: "company", licenseExpiry: "", status: "ready" };

export default function AdminVehiclesPage() {
  const { fleet, update } = useFleet();
  const [form, setForm] = useState<Form>(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  if (!fleet) return <p className="text-muted">جاري التحميل...</p>;

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));
  const reset = () => { setForm(EMPTY); setEditingId(null); setError(""); };
  const driverOf = (vid: string) => fleet.drivers.find((d) => d.vehicleId === vid);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const plate = form.plate.trim();
    if (!plate) return setError("اكتب رقم اللوحة");
    if (fleet!.vehicles.some((v) => v.plate === plate && v.id !== editingId)) return setError("رقم اللوحة ده مسجّل قبل كده");
    if (!form.licenseExpiry) return setError("اختار تاريخ انتهاء رخصة العربية");
    // TODO: الحفظ عن طريق الـ API
    update((f) => ({
      ...f,
      vehicles: editingId
        ? f.vehicles.map((v) => (v.id === editingId ? { ...v, ...form, plate } : v))
        : [...f.vehicles, { id: uid(), ...form, plate }],
    }));
    setStatus(editingId ? "تم تعديل العربية" : "تم إضافة العربية");
    reset();
  }

  function edit(v: FleetVehicle) {
    setForm({ plate: v.plate, type: v.type, ownership: v.ownership, licenseExpiry: v.licenseExpiry, status: v.status });
    setEditingId(v.id);
    setError("");
    setStatus("");
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-[30px] font-extrabold text-navy">العربيات</h1>
      <div className="grid items-start gap-5 xl:grid-cols-[2fr_1fr]">
        <section className={aBox}>
          <h2 className={aTitle}>كل العربيات</h2>
          <div className="overflow-x-auto">
            <table className="stack w-full min-w-[720px] border-collapse">
              <thead><tr><Th>اللوحة</Th><Th>النوع</Th><Th>الملكية</Th><Th>السواق</Th><Th>رخصة العربية تنتهي</Th><Th>الحالة</Th><Th /></tr></thead>
              <tbody>
                {fleet.vehicles.map((v) => {
                  const d = driverOf(v.id);
                  const ex = expiryTone(v.licenseExpiry);
                  const st = VEHICLE_STATUS_LABEL[v.status];
                  return (
                    <tr key={v.id}>
                      <td className={`${aCell} font-bold`}>{v.plate}</td>
                      <td className={aCell}>{v.type}</td>
                      <td className={aCell}>{OWNERSHIP_LABEL[v.ownership]}</td>
                      <td className={aCell}>{d ? d.name : <Badge tone="gray">غير مربوطة</Badge>}</td>
                      <td className={aCell}>{fmtDate(v.licenseExpiry)} {ex && <Badge tone={ex.tone}>{ex.text}</Badge>}</td>
                      <td className={aCell}><Badge tone={st.tone}>{st.label}</Badge></td>
                      <td className={aCell}><button type="button" onClick={() => edit(v)} className={`${aBtn} border-2 border-navy text-navy hover:bg-navy/5`}>تعديل</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[13px] text-muted">ربط العربية بسواق بيتم من صفحة السواقين.</p>
          {status && <p role="status" className="mt-3 rounded-xl bg-green-100 px-4 py-2.5 text-sm text-green-800">{status}</p>}
        </section>

        <section className={aBox}>
          <h2 className={aTitle}>{editingId ? "تعديل عربية" : "إضافة عربية"}</h2>
          <form onSubmit={submit} noValidate>
            <label htmlFor="v-plate" className={`${aLabel} !mt-0`}>رقم اللوحة</label>
            <input id="v-plate" className={aInput} value={form.plate} onChange={(e) => set("plate", e.target.value)} />
            <label htmlFor="v-type" className={aLabel}>النوع</label>
            <select id="v-type" className={aInput} value={form.type} onChange={(e) => set("type", e.target.value)}>
              {VEHICLES.map((v) => <option key={v.id}>{v.name}</option>)}
            </select>
            <fieldset className="mt-3 border-0 p-0">
              <legend className="mb-1 p-0 text-sm font-semibold">نوع الملكية</legend>
              {(["company", "external"] as Ownership[]).map((o) => (
                <label key={o} className="ml-4 inline-flex items-center gap-1.5">
                  <input type="radio" name="vown" checked={form.ownership === o} onChange={() => set("ownership", o)} /> {OWNERSHIP_LABEL[o]}
                </label>
              ))}
            </fieldset>
            <label htmlFor="v-exp" className={aLabel}>تاريخ انتهاء رخصة العربية</label>
            <input id="v-exp" type="date" className={aInput} value={form.licenseExpiry} onChange={(e) => set("licenseExpiry", e.target.value)} />
            <label htmlFor="v-st" className={aLabel}>الحالة</label>
            <select id="v-st" className={aInput} value={form.status} onChange={(e) => set("status", e.target.value as VehicleStatus)}>
              {(Object.keys(VEHICLE_STATUS_LABEL) as VehicleStatus[]).map((s) => <option key={s} value={s}>{VEHICLE_STATUS_LABEL[s].label}</option>)}
            </select>
            {error && <p role="alert" className="mt-3 text-sm font-semibold text-red-800">{error}</p>}
            <div className="mt-4 flex gap-2">
              <button type="submit" className={`${aBtn} !min-h-11 flex-1 bg-orange text-navy hover:bg-[#ff8d3a]`}>{editingId ? "حفظ التعديلات" : "إضافة العربية"}</button>
              {editingId && <button type="button" onClick={reset} className={`${aBtn} !min-h-11 border-2 border-navy text-navy hover:bg-navy/5`}>إلغاء</button>}
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}

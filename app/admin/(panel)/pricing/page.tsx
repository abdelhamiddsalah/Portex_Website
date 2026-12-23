"use client";

import { useEffect, useState } from "react";
import { Th, aBox, aBtn, aCell, aInput, aLabel, aTitle } from "@/components/AdminUi";
import { logAction } from "@/lib/audit";
import {
  DEFAULT_SETTINGS, VEHICLES, getVehicles, loadSettings, saveRateOverrides, saveSettings,
  type PriceSettings, type RateOverride, type VehicleId,
} from "@/lib/pricing";

type Row = { openFee: string; ratePerKm: string; minFare: string };
type Rows = Record<VehicleId, Row>;

const toRows = (): Rows =>
  Object.fromEntries(
    getVehicles().map((v) => [v.id, { openFee: String(v.openFee), ratePerKm: String(v.ratePerKm), minFare: String(v.minFare) }]),
  ) as Rows;

export default function AdminPricingPage() {
  const [rows, setRows] = useState<Rows | null>(null);
  const [settings, setSettings] = useState<Record<keyof PriceSettings, string> | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [sError, setSError] = useState("");
  const [sStatus, setSStatus] = useState("");

  useEffect(() => {
    setRows(toRows());
    const s = loadSettings();
    setSettings({ fuelPrice: String(s.fuelPrice), emptyReturn: String(s.emptyReturn), margin: String(s.margin), driverShare: String(s.driverShare) });
  }, []);

  if (!rows || !settings) return <p className="text-muted">جاري التحميل...</p>;

  const setCell = (id: VehicleId, k: keyof Row, v: string) => {
    setRows((r) => (r ? { ...r, [id]: { ...r[id], [k]: v } } : r));
    setStatus("");
  };

  function saveRates(e: React.FormEvent) {
    e.preventDefault();
    const next: Partial<Record<VehicleId, RateOverride>> = {};
    const before = getVehicles();
    const changes: string[] = [];
    for (const v of VEHICLES) {
      const r = rows![v.id];
      const open = Number(r.openFee), rate = Number(r.ratePerKm), min = Number(r.minFare);
      if (![open, rate, min].every((n) => Number.isFinite(n) && n > 0)) return setError(`اكتب أرقام صحيحة أكبر من صفر لـ ${v.name}`);
      if (min < open) return setError(`الحد الأدنى لـ ${v.name} لازم يكون أكبر من أو يساوي سعر الفتح`);
      next[v.id] = { openFee: open, ratePerKm: rate, minFare: min };
      const old = before.find((x) => x.id === v.id)!;
      if (old.openFee !== open || old.ratePerKm !== rate || old.minFare !== min) {
        changes.push(`${v.name}: ${old.ratePerKm}/${old.openFee}/${old.minFare} ← ${rate}/${open}/${min}`);
      }
    }
    if (changes.length === 0) return setError("مفيش تغييرات تتحفظ");
    // TODO: الحفظ عن طريق الـ API (للأدمن الرئيسي فقط)
    saveRateOverrides(next);
    logAction({ action: "تعديل أسعار العربيات", target: "التسعير", before: changes.map((c) => c.split(" ← ")[0]).join(" | "), after: changes.map((c) => c.split(" ← ")[1]).join(" | "), reason: reason.trim() || "-" });
    setError("");
    setReason("");
    setStatus(`تم حفظ ${changes.length} تعديل. بيظهر فورًا في صفحة طلب النقل.`);
  }

  function resetRates() {
    if (!window.confirm("ترجّع كل الأسعار للقيم الافتراضية؟")) return;
    saveRateOverrides({});
    logAction({ action: "رجوع الأسعار للافتراضي", target: "التسعير", before: "-", after: "-", reason: reason.trim() || "-" });
    setRows(toRows());
    setStatus("رجعت الأسعار للقيم الافتراضية.");
  }

  function saveGeneral(e: React.FormEvent) {
    e.preventDefault();
    const n = {
      fuelPrice: Number(settings!.fuelPrice), emptyReturn: Number(settings!.emptyReturn),
      margin: Number(settings!.margin), driverShare: Number(settings!.driverShare),
    };
    if (!(n.fuelPrice > 0) || !(n.emptyReturn >= 1 && n.emptyReturn <= 2)) return setSError("سعر السولار أكبر من صفر، وعامل الرجوع بين 1 و2");
    if (!(n.margin > 0 && n.margin < 100) || !(n.driverShare > 0 && n.driverShare < 100)) return setSError("الهامش ونسبة السواق لازم يكونوا بين 0 و100");
    const old = loadSettings();
    saveSettings(n);
    logAction({
      action: "تعديل إعدادات التسعير", target: "الإعدادات العامة",
      before: `سولار ${old.fuelPrice} · R ${old.emptyReturn} · هامش ${old.margin}% · سواق ${old.driverShare}%`,
      after: `سولار ${n.fuelPrice} · R ${n.emptyReturn} · هامش ${n.margin}% · سواق ${n.driverShare}%`, reason: "-",
    });
    setSError("");
    setSStatus("تم حفظ الإعدادات.");
  }

  const setS = (k: keyof PriceSettings, v: string) => { setSettings((s) => (s ? { ...s, [k]: v } : s)); setSStatus(""); };
  const num = "h-10 w-28";

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-[30px] font-extrabold text-navy">التسعير</h1>
      <div className="grid items-start gap-5 xl:grid-cols-[2fr_1fr]">
        <section className={aBox}>
          <h2 className={aTitle}>أسعار العملاء لكل عربية</h2>
          <form onSubmit={saveRates} noValidate>
            <div className="overflow-x-auto">
              <table className="stack w-full min-w-[560px] border-collapse">
                <thead><tr><Th>العربية</Th><Th>سعر الكيلو (جنيه)</Th><Th>سعر الفتح (جنيه)</Th><Th>الحد الأدنى (جنيه)</Th></tr></thead>
                <tbody>
                  {VEHICLES.map((v) => (
                    <tr key={v.id}>
                      <td className={`${aCell} font-bold`}>{v.name}</td>
                      {(["ratePerKm", "openFee", "minFare"] as (keyof Row)[]).map((k) => (
                        <td key={k} className={aCell}>
                          <input type="number" step={k === "ratePerKm" ? "0.1" : "10"} min="0" aria-label={`${v.name} ${k}`} className={`${aInput} ${num}`} value={rows[v.id][k]} onChange={(e) => setCell(v.id, k, e.target.value)} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <label htmlFor="p-reason" className={aLabel}>سبب التعديل (بيتسجل في سجل العمليات)</label>
            <input id="p-reason" className={aInput} placeholder="مثلاً: ارتفاع سعر السولار" value={reason} onChange={(e) => setReason(e.target.value)} />
            {error && <p role="alert" className="mt-3 text-sm font-semibold text-red-800">{error}</p>}
            {status && <p role="status" className="mt-3 rounded-xl bg-green-100 px-4 py-2.5 text-sm text-green-800">{status}</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="submit" className={`${aBtn} !min-h-11 bg-orange text-navy hover:bg-[#ff8d3a]`}>حفظ الأسعار</button>
              <button type="button" onClick={resetRates} className={`${aBtn} !min-h-11 border-2 border-navy text-navy hover:bg-navy/5`}>رجوع للافتراضي</button>
            </div>
          </form>
          <p className="mt-3 text-[13px] leading-6 text-muted">
            الأسعار دي بتتحفظ على المتصفح للتجربة، وبتأثر على حساب السعر في صفحة طلب النقل. في النظام الحقيقي بتتحفظ في الـ backend ومحدش غير الأدمن الرئيسي يعدّلها.
          </p>
        </section>

        <section className={aBox}>
          <h2 className={aTitle}>إعدادات عامة</h2>
          <form onSubmit={saveGeneral} noValidate>
            <label htmlFor="g-fuel" className={`${aLabel} !mt-0`}>سعر السولار (جنيه/لتر)</label>
            <input id="g-fuel" type="number" step="0.1" className={aInput} value={settings.fuelPrice} onChange={(e) => setS("fuelPrice", e.target.value)} />
            <label htmlFor="g-r" className={aLabel}>عامل الرجوع الفاضي R</label>
            <input id="g-r" type="number" step="0.1" className={aInput} value={settings.emptyReturn} onChange={(e) => setS("emptyReturn", e.target.value)} />
            <label htmlFor="g-m" className={aLabel}>هامش الربح المستهدف %</label>
            <input id="g-m" type="number" className={aInput} value={settings.margin} onChange={(e) => setS("margin", e.target.value)} />
            <label htmlFor="g-s" className={aLabel}>نسبة السواق من سعر النقل %</label>
            <input id="g-s" type="number" className={aInput} value={settings.driverShare} onChange={(e) => setS("driverShare", e.target.value)} />
            {sError && <p role="alert" className="mt-3 text-sm font-semibold text-red-800">{sError}</p>}
            {sStatus && <p role="status" className="mt-3 rounded-xl bg-green-100 px-4 py-2.5 text-sm text-green-800">{sStatus}</p>}
            <button type="submit" className={`${aBtn} !min-h-11 mt-4 w-full bg-orange text-navy hover:bg-[#ff8d3a]`}>حفظ الإعدادات</button>
          </form>
          <p className="mt-3 text-[13px] leading-6 text-muted">
            نسبة السواق بتحدد أجره في بوابة السواق التجريبية. والباقي (السولار وR والهامش) بيدخلوا في حساب التكلفة في ملف Excel، ومش بيغيّروا الأسعار تلقائيًا لسه. القيم الافتراضية: سولار {DEFAULT_SETTINGS.fuelPrice}، R {DEFAULT_SETTINGS.emptyReturn}.
          </p>
        </section>
      </div>
    </div>
  );
}

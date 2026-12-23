"use client";

import { useRouter } from "next/navigation";
import { dBox } from "@/components/DriverUi";
import { useDriver } from "@/lib/useDriver";

const fmt = (n: number) => n.toLocaleString("en-US");
const HEADS = ["الطلب", "المسار", "العربية", "الأجر (جنيه)", "الحالة"];
const cell = "border-b border-line px-3 py-3.5 text-[15px]";

export default function DriverEarningsPage() {
  const router = useRouter();
  const { state, update, ready } = useDriver();

  const collected = state.history.filter((h) => h.paid).reduce((s, h) => s + h.job.pay, 0);
  const pending =
    (state.trip ? state.trip.job.pay : 0) +
    state.history.filter((h) => !h.paid).reduce((s, h) => s + h.job.pay, 0);

  // الرحلة الجارية (لو فيه) فوق، وبعدها المنتهية
  const rows = [
    ...(state.trip ? [{ job: state.trip.job, label: "قيد التنفيذ", cls: "bg-amber-100 text-amber-800" }] : []),
    ...state.history.map((h) => ({
      job: h.job,
      label: h.paid ? "تم الصرف" : "قيد الصرف",
      cls: h.paid ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800",
    })),
  ];

  function logout() {
    update((s) => ({ ...s, phone: "", available: false, offer: null }));
    router.push("/driver/login");
  }

  if (!ready) return <p className="text-muted">جاري التحميل...</p>;

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className={dBox}>
          <div className="text-sm text-muted">تم تحصيله (جنيه)</div>
          <b className="text-[28px] text-green-800">{fmt(collected)}</b>
        </div>
        <div className={dBox}>
          <div className="text-sm text-muted">قيد التنفيذ (جنيه)</div>
          <b className="text-[28px] text-amber-800">{fmt(pending)}</b>
        </div>
      </div>

      <section className={dBox}>
        <h2 className="mb-3.5 text-[19px] font-bold text-navy">آخر الرحلات</h2>
        <div className="overflow-x-auto">
          <table className="stack w-full min-w-[560px] border-collapse">
            <thead>
              <tr>
                {HEADS.map((h) => (
                  <th key={h} scope="col" className="border-b-2 border-line px-3 py-2.5 text-start text-[13px] font-semibold text-muted">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.job.orderId}>
                  <td className={`${cell} font-bold`}>#{r.job.orderId}</td>
                  <td className={cell}>
                    {r.job.from} ← {r.job.to}
                  </td>
                  <td className={cell}>{r.job.vehicleName}</td>
                  <td className={cell}>{fmt(r.job.pay)}</td>
                  <td className={cell}>
                    <span className={`inline-block whitespace-nowrap rounded-full px-3 py-0.5 text-[13px] font-semibold ${r.cls}`}>
                      {r.label}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <button type="button" onClick={logout} className="self-start text-sm font-semibold text-navy underline">
        تسجيل الخروج
      </button>
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { DRow, dBox, dBoxTitle, dBtn } from "@/components/DriverUi";
import { TRIP_ACTION, TRIP_LABEL, type Job } from "@/lib/driver";
import { updateOrderStage } from "@/lib/orders";
import { useDriver } from "@/lib/useDriver";

export default function DriverTripPage() {
  const { state, update, ready } = useDriver();
  const [notice, setNotice] = useState("");
  const [delivered, setDelivered] = useState<Job | null>(null);

  const trip = state.trip;

  function advance() {
    if (!trip) return;
    const { job, stage } = trip;
    if (stage >= 4) {
      if (!window.confirm("تأكيد تسليم الشحنة؟")) return;
      // TODO: إبلاغ الـ API بالتسليم
      updateOrderStage(job.orderId, 5);
      update((s) => ({
        ...s,
        trip: null,
        history: [{ job, paid: false }, ...s.history],
      }));
      setDelivered(job);
      return;
    }
    const next = stage + 1;
    updateOrderStage(job.orderId, next);
    update((s) => (s.trip ? { ...s, trip: { ...s.trip, stage: next } } : s));
  }

  if (!ready) {
    return <p className="text-muted">جاري التحميل...</p>;
  }

  if (delivered) {
    return (
      <section className={`${dBox} max-w-xl`}>
        <p className="mb-1 text-2xl font-extrabold text-green-800">تم التسليم</p>
        <p className="mb-4 leading-7 text-muted">
          أجر طلب #{delivered.orderId} ({delivered.pay.toLocaleString("en-US")} جنيه) اتسجّل في أرباحك.
        </p>
        <Link
          href="/driver"
          className={`${dBtn} inline-flex items-center bg-orange text-navy hover:bg-[#ff8d3a]`}
        >
          رجوع للطلبات
        </Link>
      </section>
    );
  }

  if (!trip) {
    return (
      <section className={`${dBox} max-w-xl`}>
        <p className="mb-4 leading-7 text-muted">مفيش رحلة جارية دلوقتي.</p>
        <Link
          href="/driver"
          className={`${dBtn} inline-flex items-center bg-navy text-white hover:bg-[#12385f]`}
        >
          شوف الطلبات
        </Link>
      </section>
    );
  }

  return (
    <div className="grid items-start gap-6 md:grid-cols-[1.5fr_.9fr]">
      <section className={dBox}>
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <h2 className="text-[19px] font-bold text-navy">رحلة طلب #{trip.job.orderId}</h2>
          <span className="rounded-full bg-amber-100 px-3 py-0.5 text-[13px] font-semibold text-amber-800">
            {TRIP_LABEL[trip.stage]}
          </span>
        </div>
        <DRow name="من" value={trip.job.from} />
        <DRow name="إلى" value={trip.job.to} />
        <DRow name="العربية" value={`${trip.job.vehicleName} · ${trip.job.distanceKm} كم`} />
        <DRow name="الحمولة" value={trip.job.desc} />
        <DRow strong name="أجرك" value={`${trip.job.pay.toLocaleString("en-US")} جنيه`} />
      </section>

      <div className="flex flex-col gap-4">
        <section className={dBox}>
          <h2 className={dBoxTitle}>العميل</h2>
          <p className="mb-3 text-sm text-muted">الرقم مخفي، الاتصال من خلال Portex.</p>
          <button
            type="button"
            onClick={() => setNotice("الاتصال هيتم من خلال Portex، وهيتفعّل لما نربط النظام.")}
            className={`${dBtn} w-full bg-navy text-white hover:bg-[#12385f]`}
          >
            اتصل بالعميل
          </button>
        </section>

        <section className={dBox}>
          <h2 className={dBoxTitle}>الخطوة التالية</h2>
          <button type="button" onClick={advance} className={`${dBtn} w-full bg-orange text-navy hover:bg-[#ff8d3a]`}>
            {TRIP_ACTION[trip.stage]}
          </button>
          <button
            type="button"
            onClick={() => setNotice("الإبلاغ عن مشكلة هيتفعّل لما نربط النظام.")}
            className={`${dBtn} mt-2.5 w-full border-2 border-red-800 text-red-800 hover:bg-red-50`}
          >
            إبلاغ عن مشكلة
          </button>
        </section>

        {notice && (
          <p role="status" className="rounded-xl bg-amber-100 px-4 py-3 text-sm text-amber-800">
            {notice}
          </p>
        )}
      </div>
    </div>
  );
}

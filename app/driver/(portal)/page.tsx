"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DRow, dBox, dBoxTitle, dBtn } from "@/components/DriverUi";
import { makeDemoOffer } from "@/lib/driver";
import { updateOrderStage } from "@/lib/orders";
import { useDriver } from "@/lib/useDriver";

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const fmt = (n: number) => n.toLocaleString("en-US");

export default function DriverJobsPage() {
  const router = useRouter();
  const { state, update, ready } = useDriver();
  const [now, setNow] = useState(0);

  // ساعة بتتحدث كل ثانية لعدّاد مهلة الرد
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const offer = state.offer;
  const remaining = offer && now ? Math.max(0, Math.ceil((offer.expiresAt - now) / 1000)) : 0;

  // الطلب بيتلغي لو المهلة خلصت من غير رد
  useEffect(() => {
    if (offer && now && now >= offer.expiresAt) update((s) => ({ ...s, offer: null }));
  }, [offer, now, update]);

  const collected = state.history.filter((h) => h.paid).reduce((s, h) => s + h.job.pay, 0);
  const pending =
    (state.trip ? state.trip.job.pay : 0) +
    state.history.filter((h) => !h.paid).reduce((s, h) => s + h.job.pay, 0);

  function toggle(on: boolean) {
    update((s) => ({ ...s, available: on, offer: on ? s.offer : null }));
  }

  function accept() {
    if (!offer) return;
    const job = offer.job;
    // TODO: إبلاغ الـ API بقبول الطلب
    updateOrderStage(job.orderId, 2);
    update((s) => ({ ...s, offer: null, trip: { job, stage: 2 } }));
    router.push("/driver/trip");
  }

  function reject() {
    // TODO: إبلاغ الـ API بالرفض (الأدمن يعيّن سواق تاني)
    update((s) => ({ ...s, offer: null }));
  }

  return (
    <div className="grid items-start gap-6 md:grid-cols-[1.5fr_.9fr]">
      <section className={dBox}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[19px] font-bold text-navy">الطلبات</h2>
          <label className="flex items-center gap-2.5 font-semibold">
            <span>{state.available ? "متاح" : "غير متاح"}</span>
            <input
              type="checkbox"
              className="size-6 accent-navy"
              checked={state.available}
              disabled={!ready || !!state.trip}
              onChange={(e) => toggle(e.target.checked)}
            />
          </label>
        </div>

        {!ready ? (
          <p className="text-muted">جاري التحميل...</p>
        ) : state.trip ? (
          <div>
            <p className="mb-3 leading-7">عندك رحلة جارية، طلب #{state.trip.job.orderId}.</p>
            <Link
              href="/driver/trip"
              className={`${dBtn} inline-flex items-center bg-orange text-navy hover:bg-[#ff8d3a]`}
            >
              افتح الرحلة
            </Link>
          </div>
        ) : !state.available ? (
          <p className="leading-7 text-muted">
            فعّل زرار "متاح" عشان تستقبل طلبات جديدة.
          </p>
        ) : offer ? (
          <div>
            <p className="mb-3 text-muted">
              طلب جديد ليك، قدامك <b dir="ltr" className="text-navy">{mmss(remaining)}</b> للرد
            </p>
            <div className="rounded-2xl border-2 border-orange p-4">
              <div className="mb-2 flex items-center justify-between">
                <b className="text-lg">طلب #{offer.job.orderId}</b>
                <span className="rounded-full bg-amber-100 px-3 py-0.5 text-[13px] font-semibold text-amber-800">
                  جديد
                </span>
              </div>
              <DRow name="من" value={offer.job.from} />
              <DRow name="إلى" value={offer.job.to} />
              <DRow name="العربية" value={`${offer.job.vehicleName} · ${offer.job.distanceKm} كم`} />
              <DRow name="التحميل" value={offer.job.pickup} />
              <DRow strong name="أجرك" value={`${fmt(offer.job.pay)} جنيه`} />
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" onClick={accept} className={`${dBtn} flex-1 bg-orange text-navy hover:bg-[#ff8d3a]`}>
                قبول الطلب
              </button>
              <button type="button" onClick={reject} className={`${dBtn} border-2 border-navy text-navy hover:bg-navy/5`}>
                رفض
              </button>
            </div>
          </div>
        ) : (
          <p className="leading-7 text-muted">
            مفيش طلبات دلوقتي. هننبهك أول ما يوصلك طلب.
          </p>
        )}

        {process.env.NODE_ENV !== "production" && ready && state.available && !state.trip && !offer && (
          <button
            type="button"
            onClick={() => update((s) => ({ ...s, offer: makeDemoOffer() }))}
            className="mt-4 rounded-xl border border-dashed border-gray-400 px-4 py-2.5 text-sm text-muted hover:bg-surface"
          >
            تجريبي: ابعت طلب جديد
          </button>
        )}
      </section>

      <aside className={dBox}>
        <h2 className={dBoxTitle}>أرباحي</h2>
        <div className="text-sm text-muted">تم تحصيله</div>
        <b className="text-[26px] text-green-800">{fmt(collected)}</b>
        <div className="mt-2.5 text-sm text-muted">قيد التنفيذ</div>
        <b className="text-[26px] text-amber-800">{fmt(pending)}</b>
        <Link
          href="/driver/earnings"
          className="mt-4 flex min-h-11 items-center justify-center rounded-xl border-2 border-navy font-bold text-navy hover:bg-navy/5"
        >
          عرض التفاصيل
        </Link>
      </aside>
    </div>
  );
}

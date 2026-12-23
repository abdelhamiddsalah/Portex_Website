"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Logo } from "@/components/Logo";
import { ComplaintForm } from "@/components/ComplaintForm";
import { STAGES, getOrder, statusOf, type StoredOrder } from "@/lib/orders";
import { formatEGP } from "@/lib/pricing";

const box = "rounded-2xl border border-line bg-white p-5";
const boxTitle = "mb-3.5 text-[19px] font-bold text-navy";
const btn = "min-h-[46px] w-full rounded-xl px-5 text-[15px] font-bold transition-colors";

const short = (s: string) => (s.length > 12 ? `${s.slice(0, 12)}…` : s);

function Row({ name, value, strong = false }: { name: string; value: string; strong?: boolean }) {
  return (
    <div
      className={`flex justify-between gap-3 py-2 ${
        strong ? "border-t border-line text-lg text-navy" : ""
      }`}
    >
      <span className={strong ? "font-bold" : "text-muted"}>{name}</span>
      <b>{value}</b>
    </div>
  );
}

// رسم توضيحي للمسار. الخريطة الحقيقية هتتركب بعدين.
function RouteMap({ from, to, stage }: { from: string; to: string; stage: number }) {
  const truck =
    stage >= 5 ? { x: 640, y: 80 }
    : stage === 4 ? { x: 400, y: 190 }
    : stage === 3 ? { x: 90, y: 300 }
    : stage === 2 ? { x: 130, y: 276 }
    : null;

  return (
    <svg
      viewBox="0 0 720 380"
      width="100%"
      role="img"
      aria-label={`خريطة التتبع: من ${from} إلى ${to}`}
      className="block bg-[#e8eef5]"
    >
      <path d="M0 300C140 280 220 330 360 250S600 120 720 90M0 120C120 150 200 90 330 130" fill="none" stroke="#d3dde9" strokeWidth="14" />
      <path d="M90 300C200 240 300 230 400 190S560 110 640 80" fill="none" stroke="#FF7A1A" strokeWidth="6" strokeDasharray="14 10" strokeLinecap="round" />
      <circle cx="90" cy="300" r="12" fill="#0B2A4A" />
      <text x="90" y="335" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0B2A4A">{short(from)}</text>
      <circle cx="640" cy="80" r="12" fill="#166534" />
      <text x="640" y="62" textAnchor="middle" fontSize="15" fontWeight="700" fill="#166534">{short(to)}</text>
      {truck && (
        <g>
          <circle cx={truck.x} cy={truck.y} r="20" fill="#0B2A4A" stroke="#fff" strokeWidth="4" />
          <path d={`M${truck.x - 6} ${truck.y - 10}l12 10-12 10`} fill="none" stroke="#FF7A1A" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
}

export function TrackingView() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<StoredOrder | null>(null);
  const [stage, setStage] = useState(0);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const o = getOrder(id);
    setOrder(o);
    setStage(o.stage ?? 0);
  }, [id]);

  // تحديث لحظي لما السواق يغيّر المرحلة من تبويب تاني
  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key === `portex:order:${id}`) {
        const o = getOrder(id);
        setOrder(o);
        setStage(o.stage ?? 0);
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [id]);

  const header = (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between px-4 sm:px-8">
        <Link href="/">
          <Logo />
        </Link>
        <Link href="/account/orders" className="font-semibold text-navy">
          طلباتي
        </Link>
      </div>
    </header>
  );

  if (!order) {
    return (
      <>
        {header}
        <main className="flex-1 bg-surface p-10 text-muted">جاري تحميل الطلب...</main>
      </>
    );
  }

  const st = order.cancelled
    ? { label: "ملغي", cls: "bg-red-100 text-red-800" }
    : statusOf(stage);
  const hasDriver = stage >= 1;

  return (
    <>
      {header}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-8 pb-12 pt-7">
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <h1 className="text-[32px] font-extrabold text-navy">طلب #{order.id}</h1>
          <span className={`rounded-full px-3 py-0.5 text-[13px] font-semibold ${st.cls}`}>
            {st.label}
          </span>
          {stage >= 2 && stage <= 4 && (
            <span className="text-muted">الوصول المتوقع: [الوقت]</span>
          )}
        </div>

        <div className="grid items-start gap-6 md:grid-cols-[1.5fr_.9fr]">
          <div className="flex flex-col gap-4">
            <section className="overflow-hidden rounded-2xl border border-line bg-white">
              <RouteMap from={order.from} to={order.to} stage={stage} />
            </section>

            <section className={box}>
              <h2 className={boxTitle}>تفاصيل الرحلة</h2>
              <Row name="من" value={order.from} />
              <Row name="إلى" value={order.to} />
              <Row name="العربية" value={`${order.vehicleName} · ${order.distanceKm} كم`} />
              <Row name="الحمولة" value={order.desc} />
              <Row strong name="الإجمالي" value={formatEGP(order.total)} />
            </section>
          </div>

          <div className="flex flex-col gap-4">
            <section className={box}>
              <h2 className={boxTitle}>السواق</h2>
              {hasDriver ? (
                <>
                  {/* TODO: بيانات السواق الحقيقية من الـ API */}
                  <div className="text-[17px] font-bold">{order.driverName ?? "[اسم السواق]"}</div>
                  <div className="mb-3 mt-0.5 text-sm text-muted">
                    {order.vehicleName} · لوحة [رقم اللوحة]
                  </div>
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => setNotice("الاتصال هيتم من خلال Portex، وهيتفعّل لما نربط النظام.")}
                      className={`${btn} bg-navy text-white hover:bg-[#12385f]`}
                    >
                      اتصل بالسواق
                    </button>
                    <button
                      type="button"
                      onClick={() => setNotice("الرسائل هتتبعت من خلال Portex، وهتتفعّل لما نربط النظام.")}
                      className={`${btn} border-2 border-navy text-navy hover:bg-navy/5`}
                    >
                      ابعت رسالة
                    </button>
                  </div>
                  <p className="mt-2.5 text-[13px] text-muted">
                    الاتصال بيتم من خلال Portex وبيفضل رقم السواق مخفي.
                  </p>
                </>
              ) : (
                <p className="leading-7 text-muted">
                  هنعيّن سواق قريب ونبلغك على واتساب.
                </p>
              )}
            </section>

            <section className={box}>
              <h2 className={boxTitle}>مراحل الطلب</h2>
              {order.cancelled ? (
                <p className="leading-7 text-muted">تم إلغاء الطلب.</p>
              ) : (
                <ol className="m-0 list-none p-0">
                {STAGES.map((label, i) => {
                  const done = i < stage;
                  const current = i === stage;
                  return (
                    <li
                      key={label}
                      aria-current={current ? "step" : undefined}
                      className={`flex items-center gap-3 py-2 ${
                        current ? "font-bold text-navy" : "text-muted"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`flex size-6 flex-none items-center justify-center rounded-full text-[13px] font-bold ${
                          done
                            ? "bg-navy text-white"
                            : current
                              ? "bg-orange text-navy"
                              : "border-2 border-gray-400"
                        }`}
                      >
                        {done ? "✓" : current ? "●" : ""}
                      </span>
                      {label}
                    </li>
                  );
                })}
              </ol>
              )}
              <ComplaintForm orderId={order.id} />
            </section>

            {notice && (
              <p role="status" className="rounded-xl bg-amber-100 px-4 py-3 text-sm text-amber-800">
                {notice}
              </p>
            )}

            {process.env.NODE_ENV !== "production" && !order.cancelled && (
              <button
                type="button"
                onClick={() => setStage((s) => Math.min(s + 1, STAGES.length - 1))}
                className="rounded-xl border border-dashed border-gray-400 px-4 py-2.5 text-sm text-muted hover:bg-white"
              >
                تجريبي: المرحلة التالية
              </button>
            )}
          </div>
        </div>
      </main>
    </>
  );
}

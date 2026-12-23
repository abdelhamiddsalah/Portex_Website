"use client";

import { useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { VEHICLES, calcQuote, formatEGP, type VehicleId } from "@/lib/pricing";
import { saveOrder } from "@/lib/orders";

const field =
  "h-[46px] w-full rounded-[10px] border-[1.5px] border-gray-500 bg-white px-3 text-[15px] text-foreground";
const label = "mb-1 block text-sm font-semibold";
const btn = "min-h-[50px] w-full rounded-xl px-6 text-[17px] font-bold transition-colors";
const box = "rounded-2xl border border-line bg-white p-5";
const boxTitle = "mb-3.5 text-[19px] font-bold text-navy";

function Row({
  name,
  value,
  strong = false,
}: {
  name: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div
      className={`flex justify-between gap-3 py-2 ${
        strong ? "border-t-2 border-navy text-[22px] font-bold text-navy" : ""
      }`}
    >
      <span className={strong ? "" : "text-muted"}>{name}</span>
      <b>{value}</b>
    </div>
  );
}

export default function NewOrderPage() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [distance, setDistance] = useState("");
  const [vehicleId, setVehicleId] = useState<VehicleId>("half");
  const [desc, setDesc] = useState("");
  const [weight, setWeight] = useState("");
  const [when, setWhen] = useState("");
  const [wantWorkers, setWantWorkers] = useState(false);
  const [workers, setWorkers] = useState(2);
  const [wantInsurance, setWantInsurance] = useState(false);
  const [declared, setDeclared] = useState("");
  const [error, setError] = useState("");
  const [orderNo, setOrderNo] = useState<number | null>(null);

  const quote = calcQuote({
    vehicleId,
    distanceKm: Number(distance),
    workers: wantWorkers ? workers : 0,
    declaredValue: wantInsurance ? Number(declared) || 0 : 0,
  });

  function confirm() {
    if (!from.trim() || !to.trim()) {
      setError("اكتب نقطة التحميل ونقطة التسليم");
      return;
    }
    if (!quote) {
      setError("اكتب المسافة التقريبية عشان نحسب السعر");
      return;
    }
    if (!desc.trim()) {
      setError("اكتب وصف الحمولة");
      return;
    }
    // TODO: إرسال الطلب للـ API وإرجاع رقم الطلب الحقيقي
    const no = Math.floor(1000 + Math.random() * 9000);
    saveOrder({
      id: String(no),
      from: from.trim(),
      to: to.trim(),
      vehicleName: quote.vehicle.name,
      distanceKm: Number(distance),
      desc: desc.trim(),
      total: quote.total,
      stage: 0,
      date: "اليوم",
    });
    setError("");
    setOrderNo(no);
  }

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

  // شاشة تأكيد الطلب
  if (orderNo !== null && quote) {
    return (
      <>
        {header}
        <main className="flex-1 bg-surface px-4 py-12">
          <section className="mx-auto max-w-[560px] rounded-[20px] border border-line bg-white p-8 text-center">
            <svg width="72" height="72" viewBox="0 0 72 72" role="img" aria-label="تم" className="mx-auto">
              <circle cx="36" cy="36" r="34" fill="#DCFCE7" />
              <path d="M22 37l10 10 18-20" fill="none" stroke="#166534" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <h1 className="mb-1.5 mt-3.5 text-3xl font-extrabold text-navy">
              تم تأكيد طلبك #{orderNo}
            </h1>
            <p className="mb-5 leading-7 text-muted">
              هنعيّن سواق ونبلغك على واتساب. تقدر تتابع الطلب في أي وقت.
            </p>
            <div className="rounded-2xl bg-surface px-4 py-1.5 text-start">
              <Row name="المسار" value={`${from.trim()} ← ${to.trim()}`} />
              <Row name="العربية" value={quote.vehicle.name} />
              <Row name="الإجمالي" value={formatEGP(quote.total)} />
            </div>
            <div className="mt-5 flex flex-col gap-2.5">
              <Link href={`/orders/${orderNo}`} className={`${btn} flex items-center justify-center bg-orange text-navy hover:bg-[#ff8d3a]`}>
                تابع الطلب
              </Link>
              <Link href="/" className={`${btn} flex items-center justify-center border-2 border-navy text-navy hover:bg-navy/5`}>
                الرجوع للرئيسية
              </Link>
            </div>
          </section>
        </main>
      </>
    );
  }

  return (
    <>
      {header}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-8 pb-28 pt-8 md:pb-12">
        <h1 className="mb-5 text-[34px] font-extrabold text-navy">طلب نقل جديد</h1>

        <div className="grid items-start gap-6 md:grid-cols-[1.5fr_.85fr]">
          <div className="flex flex-col gap-4">
            <section className={box}>
              <h2 className={boxTitle}>المسار</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="from" className={label}>من</label>
                  <input id="from" className={field} placeholder="نقطة التحميل" value={from} onChange={(e) => setFrom(e.target.value)} />
                </div>
                <div>
                  <label htmlFor="to" className={label}>إلى</label>
                  <input id="to" className={field} placeholder="نقطة التسليم" value={to} onChange={(e) => setTo(e.target.value)} />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="distance" className={label}>المسافة التقريبية (كم)</label>
                  <input id="distance" type="number" min="1" inputMode="numeric" className={field} placeholder="مثلاً 220" value={distance} onChange={(e) => setDistance(e.target.value)} />
                  <p className="mt-1 text-sm text-muted">
                    هتتحسب أوتوماتيك لما نربط الخرائط.
                  </p>
                </div>
              </div>
            </section>

            <section className={box}>
              <h2 className={boxTitle}>نوع العربية</h2>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-2.5">
                {VEHICLES.map((v) => (
                  <label
                    key={v.id}
                    className="flex cursor-pointer flex-col gap-0.5 rounded-xl border-[1.5px] border-[#cbd2dc] bg-white px-3.5 py-3 has-[:checked]:border-orange has-[:checked]:bg-[#fff4ea] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-navy"
                  >
                    <input
                      type="radio"
                      name="vehicle"
                      className="sr-only"
                      checked={vehicleId === v.id}
                      onChange={() => setVehicleId(v.id)}
                    />
                    <b>{v.name}</b>
                    <span className="text-[13px] text-muted">{v.desc}</span>
                  </label>
                ))}
              </div>
            </section>

            <section className={box}>
              <h2 className={boxTitle}>الحمولة والميعاد</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="desc" className={label}>وصف الحمولة</label>
                  <input id="desc" className={field} placeholder="مثلاً: 40 كرتونة ملابس" value={desc} onChange={(e) => setDesc(e.target.value)} />
                </div>
                <div>
                  <label htmlFor="weight" className={label}>الوزن التقريبي (كجم)</label>
                  <input id="weight" type="number" min="0" className={field} value={weight} onChange={(e) => setWeight(e.target.value)} />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="when" className={label}>ميعاد التحميل</label>
                  <input id="when" type="datetime-local" className={field} value={when} onChange={(e) => setWhen(e.target.value)} />
                </div>
              </div>
            </section>

            <section className={box}>
              <h2 className={boxTitle}>خدمات إضافية</h2>
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <label className="flex items-center gap-2.5">
                    <input type="checkbox" className="size-5 accent-navy" checked={wantWorkers} onChange={(e) => setWantWorkers(e.target.checked)} />
                    عمال تحميل وتنزيل
                  </label>
                  {wantWorkers && (
                    <select aria-label="عدد العمال" className={`${field} !w-28`} value={workers} onChange={(e) => setWorkers(Number(e.target.value))}>
                      {[1, 2, 3, 4].map((n) => (
                        <option key={n} value={n}>{n} عامل</option>
                      ))}
                    </select>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="flex items-center gap-2.5">
                    <input type="checkbox" className="size-5 accent-navy" checked={wantInsurance} onChange={(e) => setWantInsurance(e.target.checked)} />
                    تأمين على البضاعة
                  </label>
                  {wantInsurance && (
                    <input type="number" min="0" aria-label="قيمة البضاعة بالجنيه" placeholder="قيمة البضاعة (جنيه)" className={`${field} !w-56`} value={declared} onChange={(e) => setDeclared(e.target.value)} />
                  )}
                </div>
              </div>
            </section>
          </div>

          <aside className={`${box} flex flex-col gap-1.5 md:sticky md:top-4`}>
            <h2 className={boxTitle}>ملخص السعر</h2>
            {quote ? (
              <>
                <p className="text-muted">
                  {quote.vehicle.name} · {Number(distance).toLocaleString("en-US")} كم
                </p>
                <Row name="سعر الفتح" value={formatEGP(quote.openFee)} />
                <Row name="تكلفة المسافة" value={formatEGP(quote.distanceCost)} />
                {quote.workers > 0 && <Row name="عمال التحميل" value={formatEGP(quote.workers)} />}
                {quote.insurance > 0 && <Row name="التأمين" value={formatEGP(quote.insurance)} />}
                <Row strong name="الإجمالي" value={formatEGP(quote.total)} />
                <p className="mb-2 text-sm leading-6 text-muted">
                  السعر نهائي من الأول، من غير مفاجآت.
                </p>
              </>
            ) : (
              <p className="mb-2 leading-7 text-muted">
                اكتب المسافة واختار العربية عشان يظهر السعر.
              </p>
            )}
            {error && (
              <p role="alert" className="mb-1 hidden text-sm font-semibold text-red-800 md:block">
                {error}
              </p>
            )}
            <button type="button" onClick={confirm} className={`hidden md:block ${btn} bg-orange text-navy hover:bg-[#ff8d3a]`}>
              أكّد الطلب
            </button>
            <p className="mt-1 hidden text-center text-[13px] text-muted md:block">
              هتتابع شحنتك بعد التأكيد.
            </p>
          </aside>
        </div>
      </main>
      <div className="fixed inset-x-0 bottom-0 z-10 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-line bg-white px-4 py-3 md:hidden">
        {error && (
          <p role="alert" className="w-full text-sm font-semibold text-red-800">
            {error}
          </p>
        )}
        <div>
          <div className="text-xs text-muted">الإجمالي</div>
          <b className="text-xl text-navy">{quote ? formatEGP(quote.total) : "-"}</b>
        </div>
        <button type="button" onClick={confirm} className="min-h-12 rounded-xl bg-orange px-8 text-base font-bold text-navy hover:bg-[#ff8d3a]">
          أكّد الطلب
        </button>
      </div>
    </>
  );
}

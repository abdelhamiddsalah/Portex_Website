"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { listOrders, type StoredOrder } from "@/lib/orders";
import { loadProfile, type Profile } from "@/lib/profile";

const box = "rounded-2xl border border-line bg-white p-5";
const boxTitle = "mb-3.5 text-[19px] font-bold text-navy";
const cell = "border-b border-line px-3 py-3.5 text-[15px]";
const HEADS = ["الفاتورة", "الطلب", "التاريخ", "المبلغ (جنيه)", "الحالة", ""];

type Invoice = { id: string; orderId: string; date: string; amount: number; paid: boolean };

// فاتورة لكل طلب مش ملغي. بتتاح للتحميل بعد التسليم.
function toInvoices(orders: StoredOrder[]): Invoice[] {
  return orders
    .filter((o) => !o.cancelled)
    .map((o) => ({
      id: `INV-${o.id}`,
      orderId: o.id,
      date: o.date ?? "اليوم",
      amount: o.total,
      paid: (o.stage ?? 0) >= 5,
    }));
}

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[] | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setInvoices(toInvoices(listOrders()));
    setProfile(loadProfile());
  }, []);

  const paidTotal = (invoices ?? []).filter((i) => i.paid).reduce((s, i) => s + i.amount, 0);
  const pendingTotal = (invoices ?? []).filter((i) => !i.paid).reduce((s, i) => s + i.amount, 0);

  return (
    <div className="grid items-start gap-6 md:grid-cols-[2.2fr_.9fr]">
      <section className={box}>
        <h2 className={boxTitle}>الفواتير</h2>
        {invoices === null ? (
          <p className="py-6 text-muted">جاري تحميل الفواتير...</p>
        ) : invoices.length === 0 ? (
          <p className="py-6 text-muted">مفيش فواتير لسه. بتظهر بعد أول طلب.</p>
        ) : (
          <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[620px] border-collapse">
              <thead>
                <tr>
                  {HEADS.map((h, i) => (
                    <th key={i} scope="col" className="border-b-2 border-line px-3 py-2.5 text-start text-[13px] font-semibold text-muted">
                      {h || <span className="sr-only">تحميل</span>}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id}>
                    <td className={`${cell} font-bold`}>{inv.id}</td>
                    <td className={cell}>
                      <Link href={`/orders/${inv.orderId}`} className="font-bold text-navy underline">
                        #{inv.orderId}
                      </Link>
                    </td>
                    <td className={cell}>{inv.date}</td>
                    <td className={cell}>{inv.amount.toLocaleString("en-US")}</td>
                    <td className={cell}>
                      <span
                        className={`inline-block whitespace-nowrap rounded-full px-3 py-0.5 text-[13px] font-semibold ${
                          inv.paid ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {inv.paid ? "مدفوعة" : "قيد الإصدار"}
                      </span>
                    </td>
                    <td className={cell}>
                      {inv.paid && (
                        <button
                          type="button"
                          onClick={() => setNotice("تحميل الفاتورة PDF هيتفعّل لما نربط النظام.")}
                          className="min-h-[38px] rounded-xl border-2 border-navy px-3.5 text-sm font-bold text-navy hover:bg-navy/5"
                        >
                          تحميل
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="m-0 flex list-none flex-col gap-3 p-0 md:hidden">
            {invoices.map((inv) => (
              <li key={inv.id} className="rounded-xl border border-line p-4">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <b>{inv.id}</b>
                  <span className={`inline-block whitespace-nowrap rounded-full px-3 py-0.5 text-[13px] font-semibold ${inv.paid ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>
                    {inv.paid ? "مدفوعة" : "قيد الإصدار"}
                  </span>
                </div>
                <p className="text-sm text-muted">
                  طلب{" "}
                  <Link href={`/orders/${inv.orderId}`} className="font-bold text-navy underline">#{inv.orderId}</Link> · {inv.date}
                </p>
                <p className="mt-1 font-bold">{inv.amount.toLocaleString("en-US")} جنيه</p>
                {inv.paid && (
                  <button
                    type="button"
                    onClick={() => setNotice("تحميل الفاتورة PDF هيتفعّل لما نربط النظام.")}
                    className="mt-2 min-h-11 rounded-xl border-2 border-navy px-4 text-sm font-bold text-navy hover:bg-navy/5"
                  >
                    تحميل
                  </button>
                )}
              </li>
            ))}
          </ul>
          </>
        )}
        <p className="mt-3 text-[13px] text-muted">الفاتورة بتتاح بعد تسليم الطلب.</p>
        {notice && (
          <p role="status" className="mt-3 rounded-xl bg-amber-100 px-4 py-3 text-sm text-amber-800">
            {notice}
          </p>
        )}
      </section>

      <div className="flex flex-col gap-4">
        <section className={box}>
          <h2 className={boxTitle}>الملخص</h2>
          <div className="text-sm text-muted">إجمالي المدفوع</div>
          <b className="text-[26px] text-green-800">{paidTotal.toLocaleString("en-US")}</b>
          <div className="mt-2.5 text-sm text-muted">قيد الإصدار</div>
          <b className="text-[26px] text-amber-800">{pendingTotal.toLocaleString("en-US")}</b>
        </section>

        <section className={box}>
          <h2 className={boxTitle}>بيانات الفاتورة</h2>
          <div className="text-sm leading-8 text-muted">
            الاسم التجاري: {profile?.company || "[الاسم]"}
            <br />
            الرقم الضريبي: {profile?.taxNumber || "[الرقم]"}
            <br />
            السجل التجاري: {profile?.commercialRegister || "[الرقم]"}
          </div>
          <Link
            href="/account/profile"
            className="mt-3 flex min-h-11 items-center justify-center rounded-xl border-2 border-navy font-bold text-navy hover:bg-navy/5"
          >
            تعديل
          </Link>
        </section>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";
import { OtpInput } from "@/components/OtpInput";
import { loadDriver, saveDriver } from "@/lib/driver";

const field =
  "h-12 w-full rounded-[10px] border-[1.5px] border-gray-500 bg-white px-3 text-base text-foreground";
const btn = "min-h-12 w-full rounded-xl px-6 text-base font-bold transition-colors";

export default function DriverLoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [phone, setPhone] = useState("");
  const [normalized, setNormalized] = useState("");
  const [code, setCode] = useState<string[]>(Array(6).fill(""));
  const [seconds, setSeconds] = useState(30);
  const [error, setError] = useState("");

  useEffect(() => {
    if (step !== 2 || seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [step, seconds]);

  function sendCode(e: React.FormEvent) {
    e.preventDefault();
    let n = phone.replace(/\D/g, "");
    if (n.startsWith("20") && n.length === 12) n = n.slice(2);
    n = n.replace(/^0/, "");
    if (!/^1[0125]\d{8}$/.test(n)) {
      setError("اكتب رقم موبايل مصري صحيح، مثلاً 01012345678");
      return;
    }
    // TODO: الـ API لازم يتأكد إن الرقم مسجّل عند الإدارة قبل ما يبعت الكود
    setError("");
    setNormalized(n);
    setCode(Array(6).fill(""));
    setSeconds(30);
    setStep(2);
  }

  function verify(e: React.FormEvent) {
    e.preventDefault();
    if (code.join("").length !== 6) {
      setError("اكتب الكود كامل (6 أرقام)");
      return;
    }
    // TODO: التحقق من الكود عن طريق الـ API (تجريبيًا أي 6 أرقام بتعدّي)
    saveDriver({ ...loadDriver(), phone: normalized });
    router.push("/driver");
  }

  return (
    <>
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-[68px] max-w-6xl items-center px-4 sm:px-8">
          <Link href="/">
            <Logo />
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center bg-surface px-4 py-10">
        <div className="w-full max-w-md rounded-[20px] bg-white p-7 shadow-[0_2px_12px_rgba(11,42,74,.08)]">
          <h1 className="mb-4 text-2xl font-extrabold text-navy">دخول السواقين</h1>

          {step === 1 ? (
            <form onSubmit={sendCode} className="flex flex-col gap-4" noValidate>
              <div>
                <label htmlFor="d-phone" className="mb-1 block text-sm font-semibold">
                  رقم الموبايل
                </label>
                <div className="flex gap-2" dir="ltr">
                  <span className="flex items-center rounded-[10px] border-[1.5px] border-gray-500 bg-surface px-3 font-bold">
                    +20
                  </span>
                  <input
                    id="d-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="1XX XXX XXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={field}
                  />
                </div>
              </div>
              {error && (
                <p role="alert" className="text-sm font-semibold text-red-800">
                  {error}
                </p>
              )}
              <button type="submit" className={`${btn} bg-orange text-navy hover:bg-[#ff8d3a]`}>
                ابعت الكود
              </button>
              <p className="rounded-xl bg-surface p-4 text-sm leading-7 text-muted">
                الدخول للسواقين المسجلين من إدارة Portex فقط. لو رقمك مش متسجل، تواصل مع
                الإدارة على واتساب: [الرقم].
              </p>
            </form>
          ) : (
            <form onSubmit={verify} className="flex flex-col gap-4" noValidate>
              <p className="text-sm leading-6 text-muted">
                بعتنا كود على{" "}
                <span dir="ltr" className="font-bold text-foreground">
                  +20 ••• ••• {normalized.slice(-4)}
                </span>
              </p>
              <OtpInput value={code} onChange={setCode} />
              {error && (
                <p role="alert" className="text-sm font-semibold text-red-800">
                  {error}
                </p>
              )}
              <button type="submit" className={`${btn} bg-navy text-white hover:bg-[#12385f]`}>
                دخول
              </button>
              <div className="flex items-center justify-between text-sm">
                <button
                  type="button"
                  disabled={seconds > 0}
                  onClick={() => {
                    setCode(Array(6).fill(""));
                    setSeconds(30);
                  }}
                  className="font-semibold text-navy underline disabled:text-muted disabled:no-underline"
                >
                  {seconds > 0 ? `ابعت الكود تاني بعد ${seconds} ثانية` : "ابعت الكود تاني"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setStep(1);
                  }}
                  className="font-semibold text-navy underline"
                >
                  تغيير الرقم
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
    </>
  );
}

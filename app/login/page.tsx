"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { EMPTY_PROFILE, loadProfile, saveProfile } from "@/lib/profile";

const field =
  "h-12 w-full rounded-[10px] border-[1.5px] border-gray-500 bg-white px-3 text-base text-foreground";
const label = "mb-1 block text-sm font-semibold";
const btn =
  "min-h-12 w-full rounded-xl px-6 text-base font-bold transition-colors";
const btnPrimary = `${btn} bg-orange text-navy hover:bg-[#ff8d3a]`;
const btnNavy = `${btn} bg-navy text-white hover:bg-[#12385f]`;

const activities = ["تاجر جملة", "مصنع", "شركة توزيع", "متجر أونلاين", "مقاول"];

type Step = 1 | 2 | 3;

export default function LoginPage() {
  const [step, setStep] = useState<Step>(1);
  const [phone, setPhone] = useState("");
  const [normalized, setNormalized] = useState("");
  const [code, setCode] = useState<string[]>(Array(6).fill(""));
  const [seconds, setSeconds] = useState(30);
  const [name, setName] = useState("");
  const [activity, setActivity] = useState(activities[0]);
  const [company, setCompany] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const boxes = useRef<(HTMLInputElement | null)[]>([]);

  // عدّاد إعادة إرسال الكود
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
    // TODO: استدعاء الـ API لإرسال الـ OTP
    setError("");
    setNormalized(n);
    setCode(Array(6).fill(""));
    setSeconds(30);
    setStep(2);
  }

  function resend() {
    // TODO: استدعاء الـ API لإعادة إرسال الكود
    setCode(Array(6).fill(""));
    setSeconds(30);
    boxes.current[0]?.focus();
  }

  function onCodeChange(i: number, v: string) {
    const d = v.replace(/\D/g, "").slice(-1);
    setCode((prev) => {
      const next = [...prev];
      next[i] = d;
      return next;
    });
    if (d && i < 5) boxes.current[i + 1]?.focus();
  }

  function onCodeKeyDown(i: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !code[i] && i > 0) {
      boxes.current[i - 1]?.focus();
    }
  }

  function onCodePaste(e: React.ClipboardEvent<HTMLInputElement>) {
    const d = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!d) return;
    e.preventDefault();
    setCode(Array.from({ length: 6 }, (_, i) => d[i] ?? ""));
    boxes.current[Math.min(d.length, 5)]?.focus();
  }

  function verify(e: React.FormEvent) {
    e.preventDefault();
    if (code.join("").length !== 6) {
      setError("اكتب الكود كامل (6 أرقام)");
      return;
    }
    // TODO: التحقق من الكود عن طريق الـ API (تجريبيًا أي 6 أرقام بتعدّي)
    setError("");
    setStep(3);
  }

  function finish(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("اكتب اسمك");
      return;
    }
    // TODO: حفظ بيانات العميل عن طريق الـ API
    saveProfile({
      ...(loadProfile() ?? EMPTY_PROFILE),
      phone: normalized,
      name: name.trim(),
      activity,
      company: company.trim(),
    });
    setError("");
    setDone(true);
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
          {done ? (
            <div className="text-center">
              <h1 className="mb-2 text-2xl font-extrabold text-navy">
                أهلاً بيك {name.trim()}
              </h1>
              <p className="mb-6 leading-7 text-muted">
                حسابك جاهز، تقدر تبدأ أول طلب نقل.
              </p>
              <Link
                href="/orders/new"
                className={`${btnPrimary} flex items-center justify-center`}
              >
                ابدأ الطلب
              </Link>
            </div>
          ) : (
            <>
              <ol
                className="mb-6 flex items-center justify-center gap-3"
                aria-label="خطوات التسجيل"
              >
                {[1, 2, 3].map((n) => (
                  <li
                    key={n}
                    aria-current={n === step ? "step" : undefined}
                    className={`flex size-9 items-center justify-center rounded-full text-sm font-bold ${
                      n < step
                        ? "bg-navy text-white"
                        : n === step
                          ? "bg-orange text-navy"
                          : "bg-line text-muted"
                    }`}
                  >
                    {n < step ? "✓" : n}
                  </li>
                ))}
              </ol>

              {step === 1 && (
                <form onSubmit={sendCode} className="flex flex-col gap-4" noValidate>
                  <h1 className="text-2xl font-extrabold text-navy">رقم موبايلك</h1>
                  <div>
                    <label htmlFor="phone" className={label}>
                      رقم الموبايل
                    </label>
                    <div className="flex gap-2" dir="ltr">
                      <span className="flex items-center rounded-[10px] border-[1.5px] border-gray-500 bg-surface px-3 font-bold">
                        +20
                      </span>
                      <input
                        id="phone"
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
                  <p className="text-sm leading-6 text-muted">
                    هنبعتلك كود تأكيد برسالة على الرقم ده. من غير كلمة سر.
                  </p>
                  {error && (
                    <p role="alert" className="text-sm font-semibold text-red-800">
                      {error}
                    </p>
                  )}
                  <button type="submit" className={btnPrimary}>
                    ابعت الكود
                  </button>
                </form>
              )}

              {step === 2 && (
                <form onSubmit={verify} className="flex flex-col gap-4" noValidate>
                  <h1 className="text-2xl font-extrabold text-navy">كود التأكيد</h1>
                  <p className="text-sm leading-6 text-muted">
                    بعتنا كود على{" "}
                    <span dir="ltr" className="font-bold text-foreground">
                      +20 ••• ••• {normalized.slice(-4)}
                    </span>
                  </p>
                  <div>
                    <span className={label}>ادخل الكود اللي وصلك</span>
                    <div className="flex gap-2" dir="ltr">
                      {code.map((d, i) => (
                        <input
                          key={i}
                          ref={(el) => {
                            boxes.current[i] = el;
                          }}
                          value={d}
                          inputMode="numeric"
                          autoComplete={i === 0 ? "one-time-code" : "off"}
                          maxLength={1}
                          aria-label={`الرقم ${i + 1}`}
                          onChange={(e) => onCodeChange(i, e.target.value)}
                          onKeyDown={(e) => onCodeKeyDown(i, e)}
                          onPaste={onCodePaste}
                          className="h-12 w-full min-w-0 rounded-[10px] border-[1.5px] border-gray-500 text-center text-xl font-bold"
                        />
                      ))}
                    </div>
                  </div>
                  {error && (
                    <p role="alert" className="text-sm font-semibold text-red-800">
                      {error}
                    </p>
                  )}
                  <button type="submit" className={btnNavy}>
                    تأكيد
                  </button>
                  <div className="flex items-center justify-between text-sm">
                    <button
                      type="button"
                      disabled={seconds > 0}
                      onClick={resend}
                      className="font-semibold text-navy underline disabled:text-muted disabled:no-underline"
                    >
                      {seconds > 0
                        ? `ابعت الكود تاني بعد ${seconds} ثانية`
                        : "ابعت الكود تاني"}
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

              {step === 3 && (
                <form onSubmit={finish} className="flex flex-col gap-4" noValidate>
                  <h1 className="text-2xl font-extrabold text-navy">كمّل بياناتك</h1>
                  <div>
                    <label htmlFor="name" className={label}>
                      الاسم
                    </label>
                    <input
                      id="name"
                      autoComplete="name"
                      placeholder="اسمك بالكامل"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={field}
                    />
                  </div>
                  <div>
                    <label htmlFor="activity" className={label}>
                      نوع النشاط
                    </label>
                    <select
                      id="activity"
                      value={activity}
                      onChange={(e) => setActivity(e.target.value)}
                      className={field}
                    >
                      {activities.map((a) => (
                        <option key={a}>{a}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="company" className={label}>
                      اسم الشركة (اختياري)
                    </label>
                    <input
                      id="company"
                      autoComplete="organization"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      className={field}
                    />
                  </div>
                  {error && (
                    <p role="alert" className="text-sm font-semibold text-red-800">
                      {error}
                    </p>
                  )}
                  <button type="submit" className={btnPrimary}>
                    ابدأ الطلب
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </main>
    </>
  );
}

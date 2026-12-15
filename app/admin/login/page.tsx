"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";
import { OtpInput } from "@/components/OtpInput";
import { saveAdmin } from "@/lib/admin";

const field =
  "h-12 w-full rounded-[10px] border-[1.5px] border-gray-500 bg-white px-3 text-base text-foreground";
const label = "mb-1 mt-4 block text-sm font-semibold";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState<string[]>(Array(6).fill(""));
  const [error, setError] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError("اكتب إيميل صحيح");
      return;
    }
    if (!password) {
      setError("اكتب كلمة السر");
      return;
    }
    if (code.join("").length !== 6) {
      setError("اكتب كود المصادقة الثنائية (6 أرقام)");
      return;
    }
    // TODO: الـ API يتحقق من الإيميل وكلمة السر والـ 2FA، ويقفل الحساب بعد محاولات فاشلة
    saveAdmin({ email: email.trim() });
    router.push("/admin");
  }

  return (
    <main className="flex flex-1 items-center justify-center bg-navy px-4 py-10">
      <form
        onSubmit={submit}
        noValidate
        className="w-full max-w-[420px] rounded-[20px] bg-white p-8"
      >
        <div className="mb-2 flex items-center gap-2.5">
          <Logo />
        </div>
        <h1 className="mb-1 text-2xl font-extrabold text-navy">دخول فريق Portex</h1>

        <label htmlFor="a-email" className={label}>البريد الإلكتروني</label>
        <input id="a-email" type="email" dir="ltr" autoComplete="username" className={`${field} text-start`} value={email} onChange={(e) => setEmail(e.target.value)} />

        <label htmlFor="a-pass" className={label}>كلمة السر</label>
        <input id="a-pass" type="password" dir="ltr" autoComplete="current-password" className={`${field} text-start`} value={password} onChange={(e) => setPassword(e.target.value)} />

        <span className={label}>كود المصادقة الثنائية (2FA)</span>
        <OtpInput value={code} onChange={setCode} />

        {error && (
          <p role="alert" className="mt-3 text-sm font-semibold text-red-800">
            {error}
          </p>
        )}
        <button
          type="submit"
          className="mt-5 min-h-[50px] w-full rounded-xl bg-orange text-[17px] font-bold text-navy hover:bg-[#ff8d3a]"
        >
          دخول
        </button>
        <p className="mt-3 text-[13px] leading-6 text-muted">
          كل عملية دخول بتتسجل. بعد عدة محاولات فاشلة الحساب بيتقفل مؤقتًا.
        </p>
      </form>
    </main>
  );
}

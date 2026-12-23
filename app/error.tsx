"use client";

import Link from "next/link";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-5 bg-surface px-4 py-16 text-center">
      <h1 className="text-3xl font-extrabold text-navy">حصل خطأ غير متوقع</h1>
      <p className="max-w-md leading-8 text-muted">جرّب تاني، ولو المشكلة استمرت كلمنا وقولنا إيه اللي حصل.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="min-h-12 rounded-xl bg-orange px-6 font-bold text-navy hover:bg-[#ff8d3a]">
          جرّب تاني
        </button>
        <Link href="/" className="flex min-h-12 items-center rounded-xl border-2 border-navy px-6 font-bold text-navy hover:bg-navy/5">
          الرئيسية
        </Link>
      </div>
    </main>
  );
}

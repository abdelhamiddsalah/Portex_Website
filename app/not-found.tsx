import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-5 bg-surface px-4 py-16 text-center">
      <Logo />
      <p className="text-[64px] font-extrabold leading-none text-orange" dir="ltr">404</p>
      <h1 className="text-3xl font-extrabold text-navy">الصفحة دي مش موجودة</h1>
      <p className="max-w-md leading-8 text-muted">ممكن الرابط غلط أو الصفحة اتنقلت. ارجع للرئيسية أو اطلب نقل جديد.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/" className="flex min-h-12 items-center rounded-xl bg-orange px-6 font-bold text-navy hover:bg-[#ff8d3a]">الرئيسية</Link>
        <Link href="/orders/new" className="flex min-h-12 items-center rounded-xl border-2 border-navy px-6 font-bold text-navy hover:bg-navy/5">طلب نقل جديد</Link>
      </div>
    </main>
  );
}

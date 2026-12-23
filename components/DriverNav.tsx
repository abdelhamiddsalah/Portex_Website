"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/driver", label: "الطلبات" },
  { href: "/driver/trip", label: "الرحلة الحالية" },
  { href: "/driver/earnings", label: "أرباحي" },
];

// على الشاشات الكبيرة: تبويبات فوق. على الموبايل: شريط ثابت تحت (أسهل للإبهام)
export function DriverNav() {
  const pathname = usePathname();
  return (
    <>
      <nav aria-label="أقسام بوابة السواق" className="mb-5 hidden border-b border-[#d9dee6] md:flex">
        {TABS.map((t) => {
          const active = pathname === t.href;
          return (
            <Link
              key={t.href}
              href={t.href}
              aria-current={active ? "page" : undefined}
              className={`border-b-[3px] px-[18px] py-3 font-semibold ${
                active ? "border-orange text-navy" : "border-transparent text-muted"
              }`}
            >
              {t.label}
            </Link>
          );
        })}
      </nav>

      <nav
        aria-label="التنقل السفلي"
        className="fixed inset-x-0 bottom-0 z-10 flex border-t border-[#d9dee6] bg-white md:hidden"
      >
        {TABS.map((t) => {
          const active = pathname === t.href;
          return (
            <Link
              key={t.href}
              href={t.href}
              aria-current={active ? "page" : undefined}
              className={`flex-1 border-t-[3px] py-3.5 text-center text-sm font-semibold ${
                active ? "border-orange text-navy" : "border-transparent text-muted"
              }`}
            >
              {t.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}

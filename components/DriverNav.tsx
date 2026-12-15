"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/driver", label: "الطلبات" },
  { href: "/driver/trip", label: "الرحلة الحالية" },
  { href: "/driver/earnings", label: "أرباحي" },
];

export function DriverNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="أقسام بوابة السواق" className="mb-5 flex flex-wrap border-b border-[#d9dee6]">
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
  );
}

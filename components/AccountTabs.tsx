"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// ready=false: الصفحة لسه ما اتعملتش، فبتظهر معطّلة (دلوقتي كلهم جاهزين)
const TABS = [
  { href: "/account/orders", label: "طلباتي", ready: true },
  { href: "/account/invoices", label: "الفواتير", ready: true },
  { href: "/account/addresses", label: "العناوين المحفوظة", ready: true },
  { href: "/account/profile", label: "الملف الشخصي", ready: true },
];

export function AccountTabs() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="أقسام الحساب"
      className="mb-5 flex overflow-x-auto whitespace-nowrap border-b border-[#d9dee6]"
    >
      {TABS.map((t) => {
        const active = pathname === t.href;
        if (!t.ready) {
          return (
            <span
              key={t.href}
              aria-disabled="true"
              className="border-b-[3px] border-transparent px-[18px] py-3 font-semibold text-gray-400"
            >
              {t.label} <small className="text-xs">(قريبًا)</small>
            </span>
          );
        }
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

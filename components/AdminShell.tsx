"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wordmark } from "@/components/Logo";
import { StackTables } from "@/components/StackTables";
import { useAdmin } from "@/lib/useAdmin";

// ready=false: الصفحة لسه ما اتعملتش
const NAV = [
  { href: "/admin", label: "الداشبورد", ready: true },
  { href: "/admin/orders", label: "الطلبات", ready: true },
  { href: "/admin/drivers", label: "السواقين", ready: true },
  { href: "/admin/vehicles", label: "العربيات", ready: true },
  { href: "/admin/customers", label: "العملاء", ready: true },
  { href: "/admin/pricing", label: "التسعير", ready: true },
  { href: "/admin/finance", label: "المالية", ready: true },
  { href: "/admin/complaints", label: "الشكاوى", ready: true },
  { href: "/admin/reports", label: "التقارير", ready: true },
  { href: "/admin/audit", label: "سجل العمليات", ready: true },
  { href: "/admin/users", label: "المستخدمون", ready: true },
];

function BrandRow() {
  return (
    <div className="flex items-center gap-2.5 px-2.5 pb-4">
      <svg width="36" height="36" viewBox="0 0 120 120" aria-hidden="true">
        <rect width="120" height="120" rx="26" fill="#fff" />
        <path d="M43 94V28H67a21 21 0 0 1 0 42H43" fill="none" stroke="#0B2A4A" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M62 38l12 11-12 11" fill="none" stroke="#FF7A1A" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <Wordmark light />
    </div>
  );
}

function NavLinks({ pathname }: { pathname: string }) {
  return (
    <nav aria-label="لوحة الأدمن" className="flex flex-col gap-1">
      {NAV.map((n) => {
        if (!n.ready) {
          return (
            <span key={n.href} aria-disabled="true" className="rounded-[10px] px-3.5 py-2.5 font-semibold text-white/40">
              {n.label} <small className="text-xs">(قريبًا)</small>
            </span>
          );
        }
        const active = n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href);
        return (
          <Link
            key={n.href}
            href={n.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-[10px] px-3.5 py-2.5 font-semibold ${
              active ? "bg-orange text-navy" : "text-[#d6e0ec] hover:bg-white/10"
            }`}
          >
            {n.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { admin, ready, logout } = useAdmin();
  const [open, setOpen] = useState(false);

  // القايمة بتتقفل لما الصفحة تتغير
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!ready || !admin) {
    return <p className="p-10 text-muted">جاري التحميل...</p>;
  }

  return (
    <div className="flex flex-1">
      <StackTables />

      <aside className="hidden w-[230px] flex-none flex-col bg-navy px-3.5 py-5 md:flex">
        <BrandRow />
        <NavLinks pathname={pathname} />
      </aside>

      {open && (
        <div className="fixed inset-0 z-30 md:hidden">
          <button
            type="button"
            aria-label="إغلاق القايمة"
            className="absolute inset-0 bg-black/40"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute inset-y-0 right-0 flex w-[270px] flex-col overflow-y-auto bg-navy px-3.5 py-5 shadow-xl">
            <BrandRow />
            <NavLinks pathname={pathname} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-line bg-white px-4 py-3 md:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="فتح القايمة"
              aria-expanded={open}
              onClick={() => setOpen(true)}
              className="flex size-11 items-center justify-center rounded-xl border-2 border-navy text-navy md:hidden"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
            <Link href="/admin" className="md:hidden">
              <Wordmark />
            </Link>
            <span className="hidden text-sm text-muted md:inline">لوحة الأدمن</span>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span dir="ltr" className="hidden text-muted sm:inline">{admin.email}</span>
            <button type="button" onClick={logout} className="font-semibold text-navy underline">
              تسجيل الخروج
            </button>
          </div>
        </header>
        <main className="flex-1 bg-surface p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}

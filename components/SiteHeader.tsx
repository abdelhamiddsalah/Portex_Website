"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/Logo";

const LINKS = [
  { href: "/#sizes", label: "الأحجام" },
  { href: "/#how", label: "إزاي بنشتغل" },
  { href: "/faq", label: "الأسئلة الشائعة" },
  { href: "/contact", label: "تواصل معنا" },
];

// هيدر الصفحة الرئيسية: روابط على الشاشات الكبيرة، وقايمة (Hamburger) على الموبايل
export function SiteHeader() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="relative border-b border-line bg-white">
      <div className="mx-auto flex h-[76px] max-w-6xl items-center justify-between gap-3 px-4 sm:px-8">
        <Link href="/" aria-label="Portex">
          <Logo />
        </Link>

        <nav aria-label="القايمة الرئيسية" className="hidden gap-7 font-semibold md:flex">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="flex min-h-11 items-center rounded-xl bg-orange px-4 text-sm font-bold text-navy transition-colors hover:bg-[#ff8d3a] sm:px-6 sm:text-base"
          >
            احجز الآن
          </Link>
          <button
            type="button"
            aria-label={open ? "إغلاق القايمة" : "فتح القايمة"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
            className="flex size-11 items-center justify-center rounded-xl border-2 border-navy text-navy md:hidden"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-menu"
          aria-label="القايمة"
          className="absolute inset-x-0 top-full z-20 flex flex-col border-b border-line bg-white px-4 py-1 shadow-lg md:hidden"
        >
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="border-b border-line py-3.5 text-lg font-semibold last:border-b-0"
            >
              {l.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}

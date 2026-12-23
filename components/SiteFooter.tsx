import Link from "next/link";
import { Wordmark } from "@/components/Logo";
import { SITE } from "@/lib/site";

const LINKS = [
  { href: "/about", label: "من نحن" },
  { href: "/faq", label: "الأسئلة الشائعة" },
  { href: "/contact", label: "تواصل معنا" },
  { href: "/terms", label: "الشروط والأحكام" },
  { href: "/privacy", label: "سياسة الخصوصية" },
];

export function SiteFooter() {
  return (
    <footer className="bg-navy py-10 text-[#d6e0ec]">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-8 px-4 sm:px-8">
        <div>
          <Wordmark light />
          <p className="mt-3 max-w-xs text-sm leading-7">{SITE.tagline}</p>
        </div>
        <nav aria-label="روابط الموقع" className="flex flex-col gap-2 text-sm">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="hover:underline">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="text-sm leading-8">
          واتساب: {SITE.whatsapp ? <span dir="ltr">+{SITE.whatsapp}</span> : "[رقم الواتساب]"}
          <br />
          البريد: {SITE.email ? <span dir="ltr">{SITE.email}</span> : "[البريد الإلكتروني]"}
          <br />
          <Link href="/driver/login" className="underline">
            بوابة السواقين
          </Link>
        </div>
      </div>
      <div className="mx-auto mt-8 max-w-6xl px-4 text-sm sm:px-8">© Portex</div>
    </footer>
  );
}

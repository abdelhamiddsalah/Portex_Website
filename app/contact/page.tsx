import type { Metadata } from "next";
import Link from "next/link";
import { PublicPage, Section } from "@/components/PublicPage";
import { SITE, waLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "تواصل معنا",
  description: "تواصل مع فريق Portex على واتساب أو البريد الإلكتروني للاستفسار عن النقل أو التسجيل كسواق.",
};

const btn = "flex min-h-12 items-center justify-center rounded-xl px-6 font-bold transition-colors";

export default function ContactPage() {
  const wa = waLink("أهلاً، عايز أستفسر عن Portex");
  return (
    <PublicPage title="تواصل معنا" intro="فريقنا بيرد عليك في أسرع وقت.">
      <Section title="واتساب">
        {wa ? (
          <a href={wa} className={`${btn} bg-orange text-navy hover:bg-[#ff8d3a]`} target="_blank" rel="noopener noreferrer">
            ابعتلنا على واتساب
          </a>
        ) : (
          <p className="text-muted">[رقم الواتساب] (ضيفه في ملف lib/site.ts)</p>
        )}
      </Section>
      <Section title="البريد الإلكتروني">
        {SITE.email ? (
          <a href={`mailto:${SITE.email}`} dir="ltr" className="font-bold text-navy underline">{SITE.email}</a>
        ) : (
          <p className="text-muted">[البريد الإلكتروني] (ضيفه في ملف lib/site.ts)</p>
        )}
      </Section>
      <Section title="لو أنت...">
        <p><b>تاجر أو شركة:</b> اطلب نقل من الموقع على طول، أو كلمنا لو محتاج عقد شهري.</p>
        <p><b>سواق وعايز تشتغل معانا:</b> ابعتلنا اسمك ونوع عربيتك والمنطقة، وهنقولك مستندات التسجيل المطلوبة.</p>
        <div className="flex flex-wrap gap-3 pt-1">
          <Link href="/login" className={`${btn} bg-navy text-white hover:bg-[#12385f]`}>اطلب نقل</Link>
          <Link href="/faq" className={`${btn} border-2 border-navy text-navy hover:bg-navy/5`}>الأسئلة الشائعة</Link>
        </div>
      </Section>
    </PublicPage>
  );
}

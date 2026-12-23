import type { Metadata } from "next";
import Link from "next/link";
import { Bullets, PublicPage, Section } from "@/components/PublicPage";

export const metadata: Metadata = {
  title: "من نحن",
  description: "Portex منصة وساطة لوجستية بتربط التجار والشركات بأصحاب عربيات النقل بسعر واضح ومتابعة لحد التسليم.",
};

export default function AboutPage() {
  return (
    <PublicPage title="من نحن" intro="Portex منصة بتربط اللي معاه بضاعة باللي معاه عربية، بسعر واضح ومتابعة لحد التسليم.">
      <Section title="إحنا بنعمل إيه؟">
        <p>
          التاجر أو الشركة بيطلب عربية نقل بالحجم اللي محتاجه من الموقع، ويشوف السعر قبل ما يأكد. وإحنا بنعيّن سواق
          مسجّل عندنا، ونفضل معاه لحد التسليم والفاتورة.
        </p>
      </Section>
      <Section title="المشكلة اللي بنحلها">
        <Bullets
          items={[
            "أسعار بالمفاصلة وبدون سعر ثابت يتقارن بيه.",
            "مفيش فاتورة ولا ضمان واضح للشحنة.",
            "العميل مش عارف بضاعته فين.",
            "عربيات بترجع فاضية وده بيغلّي السعر على الكل.",
          ]}
        />
      </Section>
      <Section title="إزاي بنشتغل؟">
        <Bullets
          items={[
            "العميل بيحدد من فين لفين ونوع العربية.",
            "السعر بيظهر فورًا قبل التأكيد.",
            "الإدارة بتعيّن سواق متاح من نفس نوع العربية.",
            "العميل بيتابع مراحل الشحنة لحد التسليم، وبياخد الفاتورة.",
          ]}
        />
      </Section>
      <Section title="اللي بنهتم بيه">
        <Bullets items={["سعر واضح من غير مفاجآت.", "سواقين مسجّلين بمستنداتهم.", "خصوصية: رقم السواق والعميل مش بيتشاركوا بينهم مباشرة.", "سرعة الرد والمتابعة."]} />
      </Section>
      <div className="flex flex-wrap gap-3 pt-2">
        <Link href="/login" className="flex min-h-12 items-center rounded-xl bg-orange px-6 font-bold text-navy hover:bg-[#ff8d3a]">
          اطلب نقل دلوقتي
        </Link>
        <Link href="/contact" className="flex min-h-12 items-center rounded-xl border-2 border-navy px-6 font-bold text-navy hover:bg-navy/5">
          تواصل معنا
        </Link>
      </div>
    </PublicPage>
  );
}

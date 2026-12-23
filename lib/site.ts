// إعدادات الموقع العامة: عبّي القيم الفاضية هنا مرة واحدة وتظهر في الفوتر وصفحة التواصل.
export const SITE = {
  name: "Portex",
  // عنوان الموقع الحقيقي بعد النشر (متغير بيئة NEXT_PUBLIC_SITE_URL)
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  tagline: "بضاعتك توصل.. وإنت مرتاح",
  whatsapp: "", // مثال: "201012345678" (كود الدولة من غير + ولا صفر)
  email: "", // مثال: "hello@your-domain.com"
};

export const waLink = (text?: string): string | null =>
  SITE.whatsapp
    ? `https://wa.me/${SITE.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`
    : null;

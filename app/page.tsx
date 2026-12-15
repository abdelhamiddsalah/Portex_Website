import Link from "next/link";
import { Logo, Wordmark } from "@/components/Logo";

const vehicles = [
  { name: "ربع نقل", desc: "للشحنات الصغيرة والتوصيل داخل المدينة." },
  { name: "نصف نقل", desc: "لتجار الجملة والتوزيع بين المحافظات." },
  { name: "جامبو", desc: "للحمولات المتوسطة والكبيرة." },
  { name: "ثلاجة", desc: "للأغذية والمنتجات المبردة." },
  { name: "تريلا", desc: "للحمولات الثقيلة والمسافات الطويلة." },
];

const steps = [
  { title: "اطلب", desc: "حدد من فين لفين ونوع العربية والميعاد." },
  { title: "سعر فوري", desc: "السعر واضح من الأول، وتأكد الطلب بضغطة." },
  { title: "تابع شحنتك", desc: "سواق موثّق وتتبع لحظي لحد التسليم." },
];

const field =
  "h-[46px] w-full rounded-[10px] border-[1.5px] border-gray-500 bg-white px-3 text-[15px] text-foreground";
const label = "mb-1 block text-sm font-semibold";
const btn = "min-h-12 rounded-xl px-6 text-base font-bold transition-colors";

export default function Home() {
  return (
    <>
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-[76px] max-w-6xl items-center justify-between px-8">
          <Link href="/">
            <Logo />
          </Link>
          <nav className="hidden gap-7 font-semibold md:flex">
            <a href="#sizes">الأحجام</a>
            <a href="#how">إزاي بنشتغل</a>
            <a href="#contact">تواصل معنا</a>
          </nav>
          <Link href="/login" className={`${btn} flex items-center bg-orange text-navy hover:bg-[#ff8d3a]`}>
            احجز الآن
          </Link>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-navy py-16 md:py-20">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-8 md:grid-cols-[1.1fr_.9fr]">
            <div className="flex flex-col gap-5">
              <h1 className="text-4xl font-extrabold leading-tight text-white md:text-[52px]">
                بضاعتك توصل..
                <br />
                <span className="text-orange">وإنت مرتاح</span>
              </h1>
              <p className="text-lg leading-8 text-[#d6e0ec]">
                اطلب عربية نقل بالحجم اللي محتاجه، شوف السعر فورًا من غير مفاجآت،
                وتابع شحنتك لحد التسليم.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/login" className={`${btn} flex items-center bg-orange text-navy hover:bg-[#ff8d3a]`}>
                  اطلب سعر دلوقتي
                </Link>
                <a href="#" className={`${btn} flex items-center border-2 border-white text-white hover:bg-white/10`}>
                  كلمنا على واتساب
                </a>
              </div>
            </div>

            <form className="flex flex-col gap-3.5 rounded-[20px] bg-white p-6">
              <h2 className="text-[22px] font-bold text-navy">احسب سعر رحلتك</h2>
              <div>
                <label htmlFor="from" className={label}>من</label>
                <input id="from" className={field} placeholder="نقطة التحميل" />
              </div>
              <div>
                <label htmlFor="to" className={label}>إلى</label>
                <input id="to" className={field} placeholder="نقطة التسليم" />
              </div>
              <div>
                <label htmlFor="vehicle" className={label}>نوع العربية</label>
                <select id="vehicle" className={field}>
                  {vehicles.map((v) => (
                    <option key={v.name}>{v.name}</option>
                  ))}
                </select>
              </div>
              <button type="button" className={`${btn} bg-navy text-white hover:bg-[#12385f]`}>
                اعرض السعر
              </button>
            </form>
          </div>
        </section>

        {/* Vehicle sizes */}
        <section id="sizes" className="py-16 md:py-[72px]">
          <div className="mx-auto max-w-6xl px-8">
            <h2 className="mb-2 text-3xl font-bold text-navy md:text-[34px]">
              عربية على قد حمولتك
            </h2>
            <p className="mb-7 text-[17px] text-muted">
              من الشحنات الصغيرة للحمولات الثقيلة، كل الأحجام في مكان واحد.
            </p>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
              {vehicles.map((v) => (
                <div key={v.name} className="rounded-2xl border border-line bg-surface p-5">
                  <h3 className="mb-1.5 text-lg font-bold text-navy">{v.name}</h3>
                  <p className="leading-relaxed text-muted">{v.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="bg-surface py-16">
          <div className="mx-auto max-w-6xl px-8">
            <h2 className="mb-7 text-3xl font-bold text-navy md:text-[34px]">
              إزاي بنشتغل
            </h2>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5">
              {steps.map((s, i) => (
                <div key={s.title} className="flex gap-3.5">
                  <b className="flex size-11 flex-none items-center justify-center rounded-full bg-navy text-xl text-white">
                    {i + 1}
                  </b>
                  <div>
                    <h3 className="mb-1 text-lg font-bold text-navy">{s.title}</h3>
                    <p className="leading-relaxed text-muted">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-orange py-12">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-5 px-8">
            <h2 className="text-3xl font-bold text-navy">جاهز تنقل بضاعتك؟</h2>
            <Link href="/login" className={`${btn} flex items-center bg-navy text-white hover:bg-[#12385f]`}>
              ابدأ دلوقتي
            </Link>
          </div>
        </section>
      </main>

      <footer id="contact" className="bg-navy py-10 text-[#d6e0ec]">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-5 px-8">
          <Wordmark light />
          <div className="leading-8">
            واتساب: [رقم الواتساب]
            <br />
            البريد: [البريد الإلكتروني]
          </div>
          <div className="flex flex-col items-end gap-1 self-end text-sm">
            <Link href="/driver/login" className="underline">بوابة السواقين</Link>
            <span>© Portex</span>
          </div>
        </div>
      </footer>
    </>
  );
}

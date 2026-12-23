import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

// غلاف الصفحات العامة (من نحن، الأسئلة، الشروط...)
export function PublicPage({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-surface px-4 py-10 sm:px-8 md:py-14">
        <div className="mx-auto max-w-3xl">
          <h1 className="mb-3 text-[34px] font-extrabold leading-tight text-navy md:text-[42px]">{title}</h1>
          {intro && <p className="mb-8 text-lg leading-8 text-muted">{intro}</p>}
          <div className="flex flex-col gap-4">{children}</div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-white p-6">
      <h2 className="mb-3 text-[22px] font-bold text-navy">{title}</h2>
      <div className="space-y-3 leading-8">{children}</div>
    </section>
  );
}

export function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1.5 ps-6">
      {items.map((i) => (
        <li key={i}>{i}</li>
      ))}
    </ul>
  );
}

import Link from "next/link";
import { Logo } from "@/components/Logo";
import { DriverNav } from "@/components/DriverNav";

export default function PortalLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between px-8">
          <Link href="/">
            <Logo />
          </Link>
          <span className="font-semibold text-navy">بوابة السواق</span>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-8 pb-12 pt-7">
        <h1 className="mb-2 text-[32px] font-extrabold text-navy">بوابة السواق</h1>
        <DriverNav />
        {children}
      </main>
    </>
  );
}

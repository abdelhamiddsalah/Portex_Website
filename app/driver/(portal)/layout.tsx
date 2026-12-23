import Link from "next/link";
import { Logo } from "@/components/Logo";
import { DriverNav } from "@/components/DriverNav";
import { StackTables } from "@/components/StackTables";

export default function PortalLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between px-4 sm:px-8">
          <Link href="/">
            <Logo />
          </Link>
          <span className="font-semibold text-navy">بوابة السواق</span>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-8 pb-28 pt-7 md:pb-12">
        <h1 className="mb-2 text-[32px] font-extrabold text-navy">بوابة السواق</h1>
        <DriverNav />
        <StackTables />
        {children}
      </main>
    </>
  );
}

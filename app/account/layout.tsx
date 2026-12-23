import Link from "next/link";
import { Logo } from "@/components/Logo";
import { AccountTabs } from "@/components/AccountTabs";

export default function AccountLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between px-4 sm:px-8">
          <Link href="/">
            <Logo />
          </Link>
          <Link href="/account/orders" className="font-semibold text-navy">
            طلباتي
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-8 pb-12 pt-7">
        <h1 className="mb-2 text-[32px] font-extrabold text-navy">حسابي</h1>
        <AccountTabs />
        {children}
      </main>
    </>
  );
}

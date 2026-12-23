import type { Metadata, Viewport } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";
import { SITE } from "@/lib/site";

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0B2A4A",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "Portex | نقل وشحن البضائع", template: "%s | Portex" },
  description:
    "اطلب عربية نقل بالحجم اللي محتاجه، شوف السعر فورًا، وتابع شحنتك لحد التسليم.",
  applicationName: "Portex",
  openGraph: {
    type: "website",
    locale: "ar_EG",
    siteName: "Portex",
    title: "Portex | نقل وشحن البضائع",
    description: "اطلب عربية نقل بالحجم اللي محتاجه، شوف السعر فورًا، وتابع شحنتك لحد التسليم.",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}

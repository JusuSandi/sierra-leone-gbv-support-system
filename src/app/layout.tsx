import type { Metadata } from "next";
import { LanguageProvider } from "@/components/language/LanguageProvider";
import { PagePerformanceLogger } from "@/components/performance/PagePerformanceLogger";
import "./globals.css";

export const metadata: Metadata = {
  title: "Freetown Safe Path | Anonymous GBV Reporting & Support in Sierra Leone",
  description:
    "Report gender-based violence anonymously, track your case with a private code, and reach listed support services across Sierra Leone. Free, confidential, and built for survivors.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html suppressHydrationWarning lang="en" data-scroll-behavior="smooth">
      <body suppressHydrationWarning>
        <LanguageProvider>
          <PagePerformanceLogger />
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}

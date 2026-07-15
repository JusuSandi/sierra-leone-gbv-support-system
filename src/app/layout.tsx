import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Freetown Safe Path | Anonymous GBV Reporting & Support in Sierra Leone",
  description:
    "Report gender-based violence anonymously, track your case with a private code, and reach verified support services across Sierra Leone. Free, confidential, and built for survivors.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html suppressHydrationWarning lang="en" data-scroll-behavior="smooth">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}

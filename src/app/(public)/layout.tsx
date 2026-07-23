import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { QuickExit } from "@/components/layout/QuickExit";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
      <Footer />
      <div className="fixed bottom-4 right-4 z-[60]">
        <QuickExit />
      </div>
    </>
  );
}

import { Sidebar } from "@/components/dashboard/Sidebar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-mist">
      <Sidebar />
      <div className="pb-20 lg:pb-0 lg:pl-[248px]">{children}</div>
    </div>
  );
}

import { Topbar } from "@/components/dashboard/Topbar";

export default function DashboardLoading() {
  return (
    <>
      <Topbar title="Loading..." subtitle="Preparing the latest dashboard view" />
      <div className="container-page space-y-4 py-8">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-24 animate-pulse rounded-[18px] bg-ink/6" />
          ))}
        </div>
        <div className="h-90 animate-pulse rounded-[22px] bg-ink/6" />
      </div>
    </>
  );
}

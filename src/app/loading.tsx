export default function Loading() {
  return (
    <div className="min-h-screen bg-mist px-4 py-16">
      <div className="container-page">
        <div className="h-7 w-44 animate-pulse rounded-full bg-ink/8" />
        <div className="mt-8 h-90 animate-pulse rounded-[22px] bg-ink/6" />
      </div>
    </div>
  );
}

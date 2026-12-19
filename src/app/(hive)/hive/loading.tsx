export default function HiveLoading() {
  return (
    <div className="max-w-6xl mx-auto px-6 py-12 space-y-8 animate-pulse">
      <div className="h-24 rounded-2xl bg-[#0D0D1F] border border-[var(--ch-border)]" />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-40 rounded-2xl bg-[#0D0D1F] border border-[var(--ch-border)]" />
        ))}
      </div>
    </div>
  );
}


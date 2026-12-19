export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-28 rounded-3xl bg-[#0D0D1F] border border-[var(--ch-border)]" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 rounded-2xl bg-[#0D0D1F] border border-[var(--ch-border)]" />
        ))}
      </div>
      <div className="h-80 rounded-2xl bg-[#0D0D1F] border border-[var(--ch-border)]" />
    </div>
  );
}


export default function EventsLoading() {
  return (
    <main className="min-h-screen bg-[#0A0A0A] pt-36 pb-16">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 space-y-8 animate-pulse">
        <div className="h-36 max-w-xl mx-auto rounded-2xl bg-[#0D0D1F]/70 border border-[var(--ch-border)]" />
        <div className="grid lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 grid sm:grid-cols-2 gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-52 rounded-2xl bg-[#0D0D1F]/70 border border-[var(--ch-border)]" />
            ))}
          </div>
          <div className="h-72 rounded-2xl bg-[#0D0D1F]/70 border border-[var(--ch-border)]" />
        </div>
      </div>
    </main>
  );
}


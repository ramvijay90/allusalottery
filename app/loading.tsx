export default function Loading() {
  return (
    <div className="min-h-screen bg-[#f8fafc]" aria-busy="true" aria-label="Loading lottery results">
      <div className="bg-[#0f172a] py-14 px-4">
        <div className="max-w-5xl mx-auto space-y-4 animate-pulse">
          <div className="h-4 w-44 rounded-full bg-white/10" />
          <div className="h-10 w-3/4 max-w-xl rounded-2xl bg-white/15" />
          <div className="h-5 w-2/3 max-w-lg rounded-xl bg-white/10" />
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <div className="h-4 w-28 rounded bg-slate-200" />
            <div className="h-7 w-48 rounded bg-slate-200" />
            <div className="flex gap-2">
              {[0, 1, 2, 3, 4].map((b) => (
                <div key={b} className="w-9 h-9 rounded-full bg-slate-200" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StatCard({ label, value, hint }: { label: string; value: number; hint?: string }) {
  return (
    <div className="border-t-2 border-champagne shadow-sm bg-white p-5">
      <p className="text-sm text-ink-soft">{label}</p>
      <p className="mt-2 font-display text-5xl font-medium">{value}</p>
      {hint ? <p className="mt-1 text-xs text-ink-soft">{hint}</p> : null}
    </div>
  );
}

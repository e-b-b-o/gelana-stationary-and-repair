export function SummaryBar({ text }) {
  if (!text) return null;
  return (
    <div className="mb-2 rounded-2xl bg-secondary/75 border border-border px-4 py-3 text-sm text-primary font-medium flex items-center gap-2.5">
      <span className="h-2 w-2 rounded-full bg-brand-accent shrink-0" />
      <span className="truncate">{text}</span>
    </div>
  );
}

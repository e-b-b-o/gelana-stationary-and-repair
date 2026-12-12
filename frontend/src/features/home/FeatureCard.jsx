function FeatureCard({ icon, title, description, index }) {
  return (
    <div className="group h-full rounded-2xl bg-card p-6 sm:p-7 border border-border shadow-[var(--shadow-editorial)] hover:shadow-[var(--shadow-editorial-lg)] hover:border-border-strong hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between gap-5">
      <div className="flex items-start justify-between gap-3">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-primary group-hover:bg-brand-accent-soft group-hover:text-brand-accent-ink transition-colors duration-300">
          {icon}
        </div>
        {index && (
          <span className="text-xs font-mono font-semibold text-muted-foreground">
            {index}
          </span>
        )}
      </div>

      <div className="space-y-2">
        <h3 className="text-lg font-bold tracking-tight text-primary">{title}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {description}
        </p>
      </div>
    </div>
  );
}

export default FeatureCard;

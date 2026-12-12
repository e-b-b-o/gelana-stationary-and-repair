function FeatureCard({ icon, title, description }) {
  return (
    <div className="h-full rounded-2xl bg-card p-6 sm:p-7 border border-border transition-colors duration-200 hover:border-border-strong flex flex-col gap-4">
      <div className="text-primary">{icon}</div>
      <div className="space-y-1.5">
        <h3 className="text-lg font-bold tracking-tight text-primary">{title}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {description}
        </p>
      </div>
    </div>
  );
}

export default FeatureCard;

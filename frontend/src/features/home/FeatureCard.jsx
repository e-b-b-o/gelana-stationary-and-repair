function FeatureCard({ icon, title, description }) {
  return (
    <div className="text-center space-y-3 bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 h-full flex flex-col">
      <div className="flex justify-center">{icon}</div>

      <h3 className="text-lg font-semibold">{title}</h3>

      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

export default FeatureCard;

import FeatureCard from "./FeatureCard";
import { ShieldCheck, Wrench, Clock, BadgeDollarSign } from "lucide-react";

function WhyUs() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-6 md:space-y-8 animate-fade-in-up">
      <div className="text-center space-y-2">
        <h2 className="text-2xl sm:text-3xl font-bold">Why Choose Us</h2>
        <p className="text-sm md:text-base text-muted-foreground max-w-2xl mx-auto">
          We provide reliable products and services designed to meet your
          everyday needs.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
        <FeatureCard
          icon={<ShieldCheck className="w-12 h-12 text-primary" strokeWidth={1.5} />}
          title="Quality Products"
          description="Carefully selected stationery and laptop parts you can rely on."
        />

        <FeatureCard
          icon={<Wrench className="w-12 h-12 text-primary" strokeWidth={1.5} />}
          title="Expert Repair"
          description="Handled by skilled technicians with real experience."
        />

        <FeatureCard
          icon={<Clock className="w-12 h-12 text-primary" strokeWidth={1.5} />}
          title="Fast Service"
          description="Quick turnaround for both purchases and repairs."
        />

        <FeatureCard
          icon={<BadgeDollarSign className="w-12 h-12 text-primary" strokeWidth={1.5} />}
          title="Affordable Prices"
          description="Get the best value without compromising quality."
        />
      </div>
    </section>
  );
}

export default WhyUs;

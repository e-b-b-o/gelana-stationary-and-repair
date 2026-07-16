import { Button } from "@/components/ui/button";

function Cta() {
  return (
    <section className="w-full mx-auto px-4 py-12 md:py-16 text-center space-y-6 bg-primary text-primary-foreground flex flex-col">
      <div className="space-y-2">
        <h2 className="text-3xl md:text-5xl font-bold">
          Ready to Get Started?
        </h2>
        <p className="text-gray-300 text-sm sm:text-base">
          Shop quality products or book a repair service with ease.
        </p>
      </div>
      <div className="space-x-3 flex items-center justify-center">
        <Button
          to="/products"
          className="bg-white text-primary hover:bg-gray-200 hover:opacity-100"
        >
          Shop Products
        </Button>
        <Button variant="hero" to="/booking">
          Book Repair
        </Button>
      </div>
    </section>
  );
}

export default Cta;

import { Button } from "@/components/ui/button";

function Categories() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-6 md:space-y-8 text-center animate-fade-in-up">
      <div>
        <h2 className="font-bold text-2xl md:text-3xl">Explore Our Services</h2>
        <p className="text-md text-muted-foreground">
          Explore our range of products and services tailored to your needs.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="group bg-white p-6 shadow-sm hover:shadow-xl transition-all duration-300 space-y-3 hover:-translate-y-1 h-full flex flex-col justify-between rounded-xl border border-gray-100">
          <h3 className="text-lg md:text-xl font-semibold">Stationery</h3>
          <p className="text-sm md:text-base text-muted-foreground">
            A place where you can find all the necessary stationery items and
            make them yours
          </p>
          <Button variant="outline" size="sm" to="/products">
            Shop Now
          </Button>
        </div>
        <div className="group bg-white p-6 shadow-sm hover:shadow-xl transition-all duration-300 space-y-3 hover:-translate-y-1 h-full flex flex-col justify-between rounded-xl border border-gray-100">
          <h3 className="text-lg md:text-xl font-semibold">Laptop Parts</h3>
          <p className="text-sm md:text-base text-muted-foreground">
            Small to large laptop parts that exactly match your laptop brand
          </p>
          <Button variant="outline" size="sm" to="/products">
            Shop Now
          </Button>
        </div>
        <div className="group bg-white p-6 shadow-sm hover:shadow-xl transition-all duration-300 space-y-3 hover:-translate-y-1 h-full flex flex-col justify-between rounded-xl border border-gray-100">
          <h3 className="text-lg md:text-xl font-semibold">Repair</h3>
          <p className="text-sm md:text-base text-muted-foreground">
            Let our engineers take a look at your laptop, find the exact issues,
            and repair them for you
          </p>
          <Button variant="outline" size="sm" to="/booking">
            Book Repair
          </Button>
        </div>
      </div>
    </section>
  );
}

export default Categories;

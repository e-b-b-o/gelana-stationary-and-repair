import { Button } from "@/components/ui/button";

function Hero() {
  return (
    <header className="relative h-screen flex items-center mb-16">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: "url(/Gemini_Generated_Image_fgzpy2fgzpy2fgzp.png)",
        }}
      />
      <div className="absolute inset-0 bg-linear-to-r from-black/75 via-black/45 to-black/20" />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-white md:text-left text-center drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)] w-full">
        <div className="max-w-lg">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold leading-tight">
            Your Best Stationery Store & Laptop Repair in Town
          </h1>
          <p className="mt-4 text-sm sm:text-base text-gray-200">
            Buy quality stationery, find reliable laptop parts, and book
            professional repair services — all in one place.
          </p>
          <div className="flex flex-col sm:flex-row mt-6 gap-4 justify-center md:justify-start">
            <Button
              size="lg"
              to="/products"
              className="bg-white text-primary hover:bg-gray-200 hover:opacity-100 sm:min-w-40"
            >
              Shop Products
            </Button>
            <Button variant="hero" size="lg" to="/booking" className="sm:min-w-40">
              Book Repair
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Hero;

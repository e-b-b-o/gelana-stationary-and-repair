import Hero from "./Hero";
import MarqueeStrip from "./MarqueeStrip";
import Categories from "./Categories";
import FeaturedProducts from "../products/FeaturedProducts";
import RepairShowcase from "./RepairShowcase";
import WhyUs from "./WhyUs";
import Cta from "./Cta";

function Home() {
  return (
    <div className="flex flex-col">
      <Hero />
      <MarqueeStrip />
      <Categories />
      <FeaturedProducts />
      <RepairShowcase />
      <WhyUs />
      <Cta />
    </div>
  );
}

export default Home;

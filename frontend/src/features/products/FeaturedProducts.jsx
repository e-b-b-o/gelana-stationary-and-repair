import ProductCard from "./ProductCard";
import { useEffect, useState } from "react";
import { getProducts } from "./productService";

function FeaturedProducts() {
  const [featuredProducts, setFeaturedProducts] = useState([]);

  useEffect(() => {
    async function loadProducts() {
      try {
        const data = await getProducts({ limit: 4, sort: "rating" });
        setFeaturedProducts(data.products);
      } catch (err) {
        // The home page still renders without the featured section
        setFeaturedProducts([]);
      }
    }

    loadProducts();
  }, []);

  if (featuredProducts.length === 0) return null;

  return (
    <section className="space-y-6 md:space-y-8 max-w-6xl mx-auto py-16">
      <div className="text-center">
        <h2 className="text-2xl sm:text-3xl font-bold">Featured Products</h2>
        <p className="text-sm md:text-base text-muted-foreground">
          Best selling products at our store
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {featuredProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}

export default FeaturedProducts;

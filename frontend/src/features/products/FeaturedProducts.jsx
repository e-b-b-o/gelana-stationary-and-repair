import ProductCard from "./ProductCard";
import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { getProducts } from "./productService";
import { useLanguage } from "../../i18n/LanguageContext";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";

function FeaturedProducts() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const { t } = useLanguage();

  useEffect(() => {
    async function loadProducts() {
      try {
        const data = await getProducts({ limit: 4, sort: "rating" });
        setFeaturedProducts(data.products);
      } catch {
        // The home page still renders without the featured section
        setFeaturedProducts([]);
      }
    }

    loadProducts();
  }, []);

  if (featuredProducts.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-10">
      <Reveal>
        <SectionHeading
          eyebrow={t("editorial.featuredEyebrow")}
          title={t("products.featured")}
          subtitle={t("products.featuredSubtitle")}
          action={
            <Button variant="outline" to="/products">
              <span>{t("products.viewAll")}</span>
              <ArrowUpRight className="w-4 h-4" />
            </Button>
          }
        />
      </Reveal>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
        {featuredProducts.map((product, index) => (
          <Reveal key={product.id} delay={index * 60}>
            <ProductCard product={product} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export default FeaturedProducts;

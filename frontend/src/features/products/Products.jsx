import { useSearchParams } from "react-router-dom";
import { useState, useEffect } from "react";
import ProductCard from "./ProductCard";
import ProductFilters from "./ProductFilters";
import Pagination from "../../ui/Pagination";
import { SkeletonProductCard } from "../../ui/Skeleton";
import { getProducts } from "./productService";
import EmptyState from "../../ui/EmptyState";
import { Search, AlertCircle } from "lucide-react";
import { useLanguage } from "../../i18n/LanguageContext";
import { SectionHeading } from "@/components/ui/section-heading";

function Products() {
  const [products, setProducts] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [searchParams, setSearchParams] = useSearchParams();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const { t } = useLanguage();

  const q = searchParams.get("q") || "";
  const category = searchParams.get("category") || "all";
  const sort = searchParams.get("sort") || "newest";
  const page = Math.max(parseInt(searchParams.get("page")) || 1, 1);

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      setIsLoading(true);
      setError(null);
      try {
        const data = await getProducts({
          page,
          search: q || undefined,
          category,
          sort,
          order: sort === "price" || sort === "name" ? "ASC" : "DESC",
        });
        if (!cancelled) {
          setProducts(data.products);
          setTotalPages(data.totalPages);
          setTotal(data.total);
        }
      } catch {
        if (!cancelled) setError(t("products.failedToLoad"));
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    const timer = setTimeout(loadProducts, q ? 400 : 0);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [q, category, sort, page, t]);

  function handlePageChange(newPage) {
    setSearchParams((prev) => {
      prev.set("page", newPage);
      return prev;
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8 animate-fade-in-up">
      <SectionHeading
        eyebrow={t("editorial.featuredEyebrow")}
        title={t("products.title")}
        subtitle={t("products.subtitle")}
      />

      <ProductFilters />

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {[...Array(8)].map((_, i) => (
            <SkeletonProductCard key={i} />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-3xl bg-card border border-border p-12 text-center space-y-3 shadow-[var(--shadow-editorial)]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <AlertCircle className="w-6 h-6" />
          </div>
          <p className="text-red-700 text-lg font-bold">{error}</p>
          <p className="text-muted-foreground text-sm">{t("common.tryLater")}</p>
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={Search}
          title={t("products.noProducts")}
          description={t("products.noProductsDesc")}
          compact
        />
      ) : (
        <>
          <div className="flex items-center justify-between border-b border-border pb-3">
            <p className="text-sm font-medium text-muted-foreground">
              {t("products.showing")}{" "}
              <span className="font-bold text-primary">{products.length}</span>{" "}
              {t("products.of")}{" "}
              <span className="font-bold text-primary">{total}</span>{" "}
              {total !== 1 ? t("products.products") : t("products.product")}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </section>
  );
}

export default Products;

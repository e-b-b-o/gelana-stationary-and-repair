import { useSearchParams } from "react-router-dom";
import { useState, useEffect } from "react";
import ProductCard from "./ProductCard";
import ProductFilters from "./ProductFilters";
import Pagination from "../../ui/Pagination";
import { SkeletonProductCard } from "../../ui/Skeleton";
import { getProducts } from "./productService";
import EmptyState from "../../ui/EmptyState";
import { Search } from "lucide-react";
import { useLanguage } from "../../i18n/LanguageContext";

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
      } catch (err) {
        if (!cancelled) setError(t("products.failedToLoad"));
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    // Debounce so typing in the search box doesn't fire a request per keystroke
    const timer = setTimeout(loadProducts, q ? 400 : 0);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [q, category, sort, page]);

  function handlePageChange(newPage) {
    setSearchParams((prev) => {
      prev.set("page", newPage);
      return prev;
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6 md:space-y-8 animate-fade-in-up">
      <div className="text-center space-y-1">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-primary">
          {t("products.title")}
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground">
          {t("products.subtitle")}
        </p>
      </div>
      <ProductFilters />
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <SkeletonProductCard key={i} />
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-16 space-y-2">
          <p className="text-red-600 text-lg font-medium">{error}</p>
          <p className="text-gray-400 text-sm">{t("common.tryLater")}</p>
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
          <p className="text-sm text-muted-foreground">
            {t("products.showing")} {products.length} {t("products.of")} {total}{" "}
            {total !== 1 ? t("products.products") : t("products.product")}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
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

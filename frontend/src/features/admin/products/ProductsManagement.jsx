import { useState, useEffect } from "react";
import { adminGetProducts, toggleProductStatus } from "../../products/productService";
import { formatCurrency } from "../../../utils/formatCurrency";
import Spinner from "../../../ui/Spinner";
import Pagination from "../../../ui/Pagination";
import ProductFormModal from "./ProductFormModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Search, Plus, SquarePen, X } from "lucide-react";
import { getImageUrl } from "../../../utils/getImageUrl";
import { useLanguage } from "../../../i18n/LanguageContext";

export default function ProductsManagement() {
  const { t } = useLanguage();
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [modalProduct, setModalProduct] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function fetchProducts() {
      setIsLoading(true);
      setLoadError(null);
      try {
        const data = await adminGetProducts({
          page,
          search: searchTerm || undefined,
        });
        if (!cancelled) {
          setProducts(data.products);
          setTotalPages(data.totalPages);
        }
      } catch {
        if (!cancelled) setLoadError(t("adminExtra.failedToLoadProducts"));
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    const timer = setTimeout(fetchProducts, searchTerm ? 400 : 0);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [page, searchTerm, refreshKey, t]);

  function handleSearch(e) {
    setSearchTerm(e.target.value);
    setPage(1);
  }

  function handleSaved() {
    setModalProduct(null);
    setRefreshKey((k) => k + 1);
  }

  async function handleToggleStatus(product) {
    setActionError(null);
    try {
      const response = await toggleProductStatus(product.id);
      if (response.status === "success") {
        setProducts((prev) =>
          prev.map((p) =>
            p.id === product.id
              ? { ...p, is_active: response.data.is_active }
              : p
          )
        );
      }
    } catch {
      setActionError(
        `${t("adminExtra.failedToUpdateStatusOf")} "${product.name}"`
      );
    }
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-primary">
            {t("admin.products")}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t("adminExtra.manageInventory")}
          </p>
        </div>
        <Button variant="accent" onClick={() => setModalProduct("new")}>
          <Plus className="w-4 h-4" />
          <span>{t("adminExtra.addProduct")}</span>
        </Button>
      </div>

      {/* FILTER & SEARCH */}
      <div className="bg-card p-3.5 rounded-2xl border border-border shadow-2xs flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder={t("adminExtra.searchProducts")}
            className="pl-10 rounded-full"
            value={searchTerm}
            onChange={handleSearch}
          />
        </div>
      </div>

      {actionError && (
        <Alert variant="destructive">
          <AlertDescription className="flex-1">{actionError}</AlertDescription>
          <button
            onClick={() => setActionError(null)}
            aria-label={t("adminExtra.dismiss")}
            className="shrink-0 hover:opacity-70 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </Alert>
      )}

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Spinner size="lg" />
        </div>
      ) : loadError ? (
        <Alert variant="destructive">
          <AlertDescription>{loadError}</AlertDescription>
        </Alert>
      ) : (
        <div className="bg-card rounded-2xl border border-border shadow-[var(--shadow-editorial)] overflow-hidden">
          <div className="overflow-x-auto">
            <Table className="whitespace-nowrap">
              <TableHeader>
                <TableRow>
                  <TableHead>{t("adminExtra.product")}</TableHead>
                  <TableHead>{t("adminExtra.category")}</TableHead>
                  <TableHead>{t("adminExtra.price")}</TableHead>
                  <TableHead>{t("adminExtra.stock")}</TableHead>
                  <TableHead>{t("adminExtra.status")}</TableHead>
                  <TableHead>{t("adminExtra.rating")}</TableHead>
                  <TableHead className="text-right">{t("admin.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <img
                          src={getImageUrl(product.image, 200)}
                          alt={product.name}
                          loading="lazy"
                          className="w-10 h-10 rounded-xl object-cover border border-border bg-secondary"
                        />
                        <div>
                          <p className="font-bold text-primary">{product.name}</p>
                          <p className="text-xs text-muted-foreground font-mono">
                            #{product.id}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {product.category}
                    </TableCell>
                    <TableCell className="font-bold tabular-nums">
                      {formatCurrency(Number(product.price))}
                    </TableCell>
                    <TableCell className="text-muted-foreground tabular-nums">
                      {product.stock}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          product.stock === 0
                            ? "destructive"
                            : product.is_active
                            ? "success"
                            : "secondary"
                        }
                      >
                        {product.stock === 0
                          ? t("adminExtra.outOfStock")
                          : product.is_active
                          ? t("adminExtra.active")
                          : t("adminExtra.inactive")}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-semibold text-muted-foreground tabular-nums">
                      {Number(product.rating).toFixed(1)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="minimal"
                          size="icon"
                          className="size-8 rounded-lg text-muted-foreground hover:text-primary"
                          onClick={() => setModalProduct(product)}
                          aria-label={`${t("adminExtra.editProduct")}: ${product.name}`}
                        >
                          <SquarePen className="w-4 h-4" />
                        </Button>
                        <button
                          onClick={() => handleToggleStatus(product)}
                          className={`text-xs font-semibold border rounded-full px-3 py-1 transition-colors cursor-pointer ${
                            product.is_active
                              ? "text-red-600 border-red-200 hover:bg-red-50"
                              : "text-emerald-700 border-emerald-200 hover:bg-emerald-50"
                          }`}
                        >
                          {product.is_active
                            ? t("adminExtra.deactivate")
                            : t("adminExtra.activate")}
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {products.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan="7"
                      className="px-6 py-10 text-center text-muted-foreground"
                    >
                      {t("adminExtra.noProductsFound")}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {totalPages > 1 && (
            <div className="px-6 py-4 border-t border-border">
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={setPage}
              />
            </div>
          )}
        </div>
      )}

      {modalProduct && (
        <ProductFormModal
          product={modalProduct === "new" ? null : modalProduct}
          onClose={() => setModalProduct(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}

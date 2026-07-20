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
  // loadError replaces the table; actionError shows above it (dismissible)
  const [loadError, setLoadError] = useState(null);
  const [actionError, setActionError] = useState(null);
  // null = closed, "new" = create form, product object = edit form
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

    // Debounce typed searches; page changes fetch immediately
    const timer = setTimeout(fetchProducts, searchTerm ? 400 : 0);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [page, searchTerm, refreshKey]);

  function handleSearch(e) {
    setSearchTerm(e.target.value);
    setPage(1);
  }

  function handleSaved() {
    setModalProduct(null);
    setRefreshKey((k) => k + 1); // re-fetch the current page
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
      setActionError(`${t("adminExtra.failedToUpdateStatusOf")} "${product.name}"`);
    }
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-primary">{t("admin.products")}</h1>
          <p className="text-muted-foreground">{t("adminExtra.manageInventory")}</p>
        </div>
        <Button onClick={() => setModalProduct("new")}>
          <Plus className="w-5 h-5" />
          {t("adminExtra.addProduct")}
        </Button>
      </div>

      {/* FILTER & SEARCH */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:w-96">
          <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <Input
            type="text"
            placeholder={t("adminExtra.searchProducts")}
            className="pl-10"
            value={searchTerm}
            onChange={handleSearch}
          />
        </div>
      </div>

      {/* ACTION ERROR (dismissible, table stays visible) */}
      {actionError && (
        <Alert variant="destructive">
          <AlertDescription className="flex-1">{actionError}</AlertDescription>
          <button
            onClick={() => setActionError(null)}
            aria-label={t("adminExtra.dismiss")}
            className="shrink-0 hover:opacity-70"
          >
            <X className="w-4 h-4" />
          </button>
        </Alert>
      )}

      {/* TABLE */}
      {isLoading ? (
        <div className="flex justify-center py-16">
          <Spinner size="lg" />
        </div>
      ) : loadError ? (
        <Alert variant="destructive">
          <AlertDescription>{loadError}</AlertDescription>
        </Alert>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <Table className="whitespace-nowrap">
            <TableHeader className="bg-gray-50 border-b border-gray-200">
              <TableRow>
                <TableHead className="px-6 py-4">{t("adminExtra.product")}</TableHead>
                <TableHead className="px-6 py-4">{t("adminExtra.category")}</TableHead>
                <TableHead className="px-6 py-4">{t("adminExtra.price")}</TableHead>
                <TableHead className="px-6 py-4">{t("adminExtra.stock")}</TableHead>
                <TableHead className="px-6 py-4">{t("adminExtra.status")}</TableHead>
                <TableHead className="px-6 py-4">{t("adminExtra.rating")}</TableHead>
                <TableHead className="px-6 py-4 text-right">{t("admin.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-gray-100">
              {products.map((product) => (
                <TableRow key={product.id} className="hover:bg-gray-50">
                  <TableCell className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img src={getImageUrl(product.image, 200)} alt={product.name} loading="lazy" className="w-10 h-10 rounded-md object-cover border border-gray-200" />
                      <div>
                        <p className="font-bold text-primary">{product.name}</p>
                        <p className="text-xs text-muted-foreground">ID: #{product.id}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="px-6 py-4 text-gray-600">{product.category}</TableCell>
                  <TableCell className="px-6 py-4 font-bold">{formatCurrency(Number(product.price))}</TableCell>
                  <TableCell className="px-6 py-4 text-gray-600">{product.stock}</TableCell>
                  <TableCell className="px-6 py-4">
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
                  <TableCell className="px-6 py-4 font-semibold text-gray-600">{Number(product.rating).toFixed(1)}</TableCell>
                  <TableCell className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="minimal"
                        size="icon"
                        className="size-8 text-gray-400 hover:text-primary"
                        onClick={() => setModalProduct(product)}
                        aria-label={`${t("adminExtra.editProduct")}: ${product.name}`}
                      >
                        <SquarePen className="w-4 h-4" />
                      </Button>
                      <button
                        onClick={() => handleToggleStatus(product)}
                        className={`text-xs font-semibold border rounded-lg px-3 py-1.5 transition-colors ${
                          product.is_active
                            ? "text-red-600 border-red-200 hover:border-red-400"
                            : "text-green-600 border-green-200 hover:border-green-400"
                        }`}
                      >
                        {product.is_active ? t("adminExtra.deactivate") : t("adminExtra.activate")}
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {products.length === 0 && (
                <TableRow>
                  <TableCell colSpan="7" className="px-6 py-8 text-center text-gray-500">
                    {t("adminExtra.noProductsFound")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          </div>

          {/* PAGINATION */}
          {totalPages > 1 && (
            <div className="px-6 py-4 border-t border-gray-100">
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={setPage}
              />
            </div>
          )}
        </div>
      )}

      {/* ADD / EDIT MODAL */}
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

import { useState, useEffect } from "react";
import { adminGetProducts, toggleProductStatus } from "../../products/productService";
import { formatCurrency } from "../../../utils/formatCurrency";
import Button from "../../../ui/Button";
import Spinner from "../../../ui/Spinner";
import Pagination from "../../../ui/Pagination";
import { MagnifyingGlassIcon, PlusIcon, PencilSquareIcon } from "@heroicons/react/24/outline";
import { getImageUrl } from "../../../utils/getImageUrl";

export default function ProductsManagement() {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchProducts() {
      setIsLoading(true);
      setError(null);
      try {
        const data = await adminGetProducts({
          page,
          search: searchTerm || undefined,
        });
        if (!cancelled) {
          setProducts(data.products);
          setTotalPages(data.totalPages);
        }
      } catch (err) {
        if (!cancelled) setError("Failed to load products");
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
  }, [page, searchTerm]);

  function handleSearch(e) {
    setSearchTerm(e.target.value);
    setPage(1);
  }

  async function handleToggleStatus(product) {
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
    } catch (err) {
      setError("Failed to update product status");
    }
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-primary">Products</h1>
          <p className="text-muted">Manage your store's inventory.</p>
        </div>
        <Button variant="primary" size="md" className="flex items-center gap-2">
          <PlusIcon className="w-5 h-5" />
          Add Product
        </Button>
      </div>

      {/* FILTER & SEARCH */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:w-96">
          <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search products..."
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-sm"
            value={searchTerm}
            onChange={handleSearch}
          />
        </div>
      </div>

      {/* TABLE */}
      {isLoading ? (
        <div className="flex justify-center py-16">
          <Spinner size="lg" />
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-xl px-5 py-4 text-red-700 font-medium">
          {error}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-gray-50 text-gray-600 font-semibold border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4">Product</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4">Stock</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Rating</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img src={getImageUrl(product.image)} alt={product.name} className="w-10 h-10 rounded-md object-cover border border-gray-200" />
                        <div>
                          <p className="font-bold text-primary">{product.name}</p>
                          <p className="text-xs text-muted">ID: #{product.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{product.category}</td>
                    <td className="px-6 py-4 font-bold">{formatCurrency(Number(product.price))}</td>
                    <td className="px-6 py-4 text-gray-600">{product.stock}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        product.stock === 0
                          ? "bg-red-100 text-red-700"
                          : product.is_active
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-700"
                      }`}>
                        {product.stock === 0
                          ? "Out of Stock"
                          : product.is_active
                            ? "Active"
                            : "Inactive"}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-semibold text-gray-600">{Number(product.rating).toFixed(1)}</td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button className="p-2 text-gray-400 hover:text-primary transition-colors bg-white border border-gray-200 rounded-md shadow-sm">
                        <PencilSquareIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleToggleStatus(product)}
                        className={`text-xs font-semibold border rounded-lg px-3 py-1.5 transition-colors ${
                          product.is_active
                            ? "text-red-600 border-red-200 hover:border-red-400"
                            : "text-green-600 border-green-200 hover:border-green-400"
                        }`}
                      >
                        {product.is_active ? "Deactivate" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))}
                {products.length === 0 && (
                  <tr>
                    <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                      No products found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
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
    </div>
  );
}

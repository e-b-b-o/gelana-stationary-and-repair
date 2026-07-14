import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { api } from "../../lib/axios";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price", label: "Price: Low to High" },
  { value: "name", label: "Name: A to Z" },
  { value: "rating", label: "Top Rated" },
];

export default function ProductFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);

  const currentSearch = searchParams.get("q") || "";
  const currentCategory = searchParams.get("category") || "all";
  const currentSort = searchParams.get("sort") || "newest";

  useEffect(() => {
    async function fetchCategories() {
      try {
        const response = await api.get("/categories");
        setCategories(response.data);
      } catch (err) {
        // Filter still works without the category list
        setCategories([]);
      }
    }

    fetchCategories();
  }, []);

  // Any filter change restarts from page 1
  const updateParam = (key, value, defaultValue) => {
    setSearchParams((prev) => {
      if (value && value !== defaultValue) prev.set(key, value);
      else prev.delete(key);
      prev.delete("page");
      return prev;
    });
  };

  return (
    <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 p-4 bg-white rounded-xl border border-gray-200 shadow-sm">
      {/* Search input */}
      <div className="relative flex-1 min-w-0">
        <MagnifyingGlassIcon className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          placeholder="Search products..."
          value={currentSearch}
          onChange={(e) => updateParam("q", e.target.value, "")}
          className="w-full h-11 pl-11 pr-4 border border-gray-300 rounded-md bg-white text-sm text-primary placeholder:text-gray-400 outline-none transition-all duration-200 focus:border-primary focus:ring-4 focus:ring-primary/10"
        />
      </div>

      {/* Category select */}
      <div className="relative sm:w-48 min-w-0">
        <select
          value={currentCategory}
          onChange={(e) => updateParam("category", e.target.value, "all")}
          className="w-full h-11 px-4 pr-10 border border-gray-300 rounded-md bg-white text-sm text-primary outline-none appearance-none cursor-pointer transition-all duration-200 focus:border-primary focus:ring-4 focus:ring-primary/10 hover:border-gray-400"
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.name}>
              {cat.name}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-400">
          <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
        </div>
      </div>

      {/* Sort select */}
      <div className="relative sm:w-48 min-w-0">
        <select
          value={currentSort}
          onChange={(e) => updateParam("sort", e.target.value, "newest")}
          className="w-full h-11 px-4 pr-10 border border-gray-300 rounded-md bg-white text-sm text-primary outline-none appearance-none cursor-pointer transition-all duration-200 focus:border-primary focus:ring-4 focus:ring-primary/10 hover:border-gray-400"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-400">
          <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { api } from "../../lib/axios";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLanguage } from "../../i18n/LanguageContext";

export default function ProductFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const { t } = useLanguage();

  const currentSearch = searchParams.get("q") || "";
  const currentCategory = searchParams.get("category") || "all";
  const currentSort = searchParams.get("sort") || "newest";

  // Build sort options dynamically so they respond to language changes
  const SORT_OPTIONS = [
    { value: "newest", label: t("products.sortNewest") },
    { value: "price", label: t("products.sortPriceLow") },
    { value: "name", label: t("products.sortNameAZ") },
    { value: "rating", label: t("products.sortTopRated") },
  ];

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
        <Search className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <Input
          type="text"
          placeholder={t("products.searchPlaceholder")}
          value={currentSearch}
          onChange={(e) => updateParam("q", e.target.value, "")}
          className="h-11 pl-11"
        />
      </div>

      {/* Category select */}
      <Select
        value={currentCategory}
        onValueChange={(value) => updateParam("category", value, "all")}
      >
        <SelectTrigger className="h-11 sm:w-48">
          <SelectValue placeholder={t("products.allCategories")} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{t("products.allCategories")}</SelectItem>
          {categories.map((cat) => (
            <SelectItem key={cat.id} value={cat.name}>
              {cat.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Sort select */}
      <Select
        value={currentSort}
        onValueChange={(value) => updateParam("sort", value, "newest")}
      >
        <SelectTrigger className="h-11 sm:w-48">
          <SelectValue placeholder={t("products.sortBy")} />
        </SelectTrigger>
        <SelectContent>
          {SORT_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

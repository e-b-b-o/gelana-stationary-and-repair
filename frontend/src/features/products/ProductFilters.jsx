import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X } from "lucide-react";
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
      } catch {
        setCategories([]);
      }
    }

    fetchCategories();
  }, []);

  const updateParam = (key, value, defaultValue) => {
    setSearchParams((prev) => {
      if (value && value !== defaultValue) prev.set(key, value);
      else prev.delete(key);
      prev.delete("page");
      return prev;
    });
  };

  const hasActiveFilter =
    Boolean(currentSearch) || currentCategory !== "all" || currentSort !== "newest";

  const clearAll = () => {
    setSearchParams({});
  };

  return (
    <div className="rounded-3xl bg-secondary/80 border border-border p-3 sm:p-4 space-y-3">
      <div className="flex flex-col md:flex-row gap-3">
        {/* Search input */}
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-muted-foreground absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            type="text"
            placeholder={t("products.searchPlaceholder")}
            value={currentSearch}
            onChange={(e) => updateParam("q", e.target.value, "")}
            className="h-11 pl-10 pr-9 rounded-full"
          />
          {currentSearch && (
            <button
              type="button"
              onClick={() => updateParam("q", "", "")}
              aria-label={t("common.close")}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-muted-foreground hover:text-primary hover:bg-secondary cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Category select */}
        <Select
          value={currentCategory}
          onValueChange={(value) => updateParam("category", value, "all")}
        >
          <SelectTrigger className="h-11 md:w-52 rounded-full">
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
          <SelectTrigger className="h-11 md:w-52 rounded-full">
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

      {/* Category quick-pills + reset */}
      {categories.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5 pt-0.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground shrink-0 px-1">
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </span>
          <button
            type="button"
            onClick={() => updateParam("category", "all", "all")}
            className={`shrink-0 rounded-full px-3.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
              currentCategory === "all"
                ? "bg-primary text-primary-foreground"
                : "bg-card border border-border text-muted-foreground hover:text-primary"
            }`}
          >
            {t("common.all")}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => updateParam("category", cat.name, "all")}
              className={`shrink-0 rounded-full px-3.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
                currentCategory === cat.name
                  ? "bg-brand-accent-dark text-white"
                  : "bg-card border border-border text-muted-foreground hover:text-primary"
              }`}
            >
              {cat.name}
            </button>
          ))}
          {hasActiveFilter && (
            <button
              type="button"
              onClick={clearAll}
              className="ml-auto shrink-0 text-xs font-semibold text-brand-accent-ink hover:underline px-2 cursor-pointer"
            >
              {t("common.dismiss")}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

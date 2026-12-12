import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, X } from "lucide-react";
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

  return (
    <div className="rounded-2xl bg-card border border-border p-3.5 sm:p-4 space-y-3">
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            type="text"
            placeholder={t("products.searchPlaceholder")}
            value={currentSearch}
            onChange={(e) => updateParam("q", e.target.value, "")}
            className="h-11 pl-10 pr-9"
          />
          {currentSearch && (
            <button
              type="button"
              onClick={() => updateParam("q", "", "")}
              aria-label={t("common.close")}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-muted-foreground hover:text-primary hover:bg-secondary cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <Select
          value={currentCategory}
          onValueChange={(value) => updateParam("category", value, "all")}
        >
          <SelectTrigger className="h-11 md:w-52">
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

        <Select
          value={currentSort}
          onValueChange={(value) => updateParam("sort", value, "newest")}
        >
          <SelectTrigger className="h-11 md:w-52">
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
    </div>
  );
}

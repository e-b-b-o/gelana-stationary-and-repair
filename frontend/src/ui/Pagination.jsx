import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";

// Windowed page list: 1 … around current … last
function getPageNumbers(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) pages.push("…");
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < totalPages - 1) pages.push("…");
  pages.push(totalPages);

  return pages;
}

export default function Pagination({ currentPage, totalPages, onPageChange }) {
  const { t } = useLanguage();

  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-center gap-1.5 flex-wrap pt-2"
    >
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        aria-label={t("pagination.previous")}
        className="w-10 h-10 flex items-center justify-center rounded-full border border-border bg-card text-foreground hover:border-primary hover:bg-secondary transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-border disabled:hover:bg-card"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      {getPageNumbers(currentPage, totalPages).map((page, index) =>
        page === "…" ? (
          <span
            key={`ellipsis-${index}`}
            className="w-9 text-center text-muted-foreground text-sm"
          >
            …
          </span>
        ) : (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            aria-current={currentPage === page ? "page" : undefined}
            className={`w-10 h-10 flex items-center justify-center rounded-full text-sm font-semibold transition-all cursor-pointer ${
              currentPage === page
                ? "bg-primary text-primary-foreground shadow-xs ring-2 ring-brand-accent/30"
                : "border border-border bg-card text-muted-foreground hover:border-primary hover:text-primary"
            }`}
          >
            {page}
          </button>
        )
      )}

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        aria-label={t("pagination.next")}
        className="w-10 h-10 flex items-center justify-center rounded-full border border-border bg-card text-foreground hover:border-primary hover:bg-secondary transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-border disabled:hover:bg-card"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </nav>
  );
}

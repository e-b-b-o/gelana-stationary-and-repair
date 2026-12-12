import { useState, useEffect } from "react";
import { Star, Trash2 } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import reviewService from "./reviewService";
import Spinner from "../../ui/Spinner";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { useLanguage } from "../../i18n/LanguageContext";

function Stars({ rating }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={
            star <= rating
              ? "w-4 h-4 fill-brand-accent text-brand-accent"
              : "w-4 h-4 text-border-strong"
          }
        />
      ))}
    </div>
  );
}

function ReviewForm({ productId, onCreated }) {
  const [rating, setRating] = useState(5);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const { t } = useLanguage();

  async function handleSubmit(e) {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      const response = await reviewService.createReview(productId, {
        rating,
        comment: comment.trim() || undefined,
      });
      if (response.status === "success") {
        setComment("");
        setRating(5);
        onCreated();
      }
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          t("reviews.failedToSubmit")
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-secondary/60 border border-border rounded-2xl p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <p className="text-sm font-bold text-primary">
          {t("reviews.writeAReview")}
        </p>

        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHovered(star)}
              onMouseLeave={() => setHovered(0)}
              aria-label={t("reviews.rateStars").replace("{count}", star)}
              className="p-0.5 cursor-pointer transition-transform hover:scale-110"
            >
              <Star
                className={
                  star <= (hovered || rating)
                    ? "w-5 h-5 fill-brand-accent text-brand-accent"
                    : "w-5 h-5 text-border-strong"
                }
              />
            </button>
          ))}
        </div>
      </div>

      <Textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        rows={3}
        maxLength={1000}
        placeholder={t("reviews.ratePlaceholder")}
        className="resize-none bg-card"
      />

      {error && <Alert variant="destructive">{error}</Alert>}

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting && <Spinner size="sm" />}
        <span>{t("reviews.submitReview")}</span>
      </Button>
    </form>
  );
}

export default function ProductReviews({ productId, onRatingChange }) {
  const [reviews, setReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user, isAuthenticated } = useAuth();
  const { t } = useLanguage();

  async function fetchReviews() {
    try {
      const response = await reviewService.getReviews(productId);
      if (response.status === "success") setReviews(response.data);
    } catch {
      setReviews([]);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      try {
        const response = await reviewService.getReviews(productId);
        if (!cancelled && response.status === "success") {
          setReviews(response.data);
        }
      } catch {
        if (!cancelled) setReviews([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [productId]);

  async function handleDelete(reviewId) {
    try {
      await reviewService.deleteReview(productId, reviewId);
      await fetchReviews();
      onRatingChange?.();
    } catch {
      // Row stays; nothing to clean up
    }
  }

  const alreadyReviewed = reviews.some((r) => r.userId === user?.id);

  return (
    <section className="border-t border-border pt-10 mb-14 space-y-6">
      <div className="flex items-center gap-3">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-primary">
          {t("reviews.title")}
        </h2>
        {reviews.length > 0 && (
          <span className="rounded-full bg-secondary border border-border px-3 py-0.5 text-xs font-bold text-primary">
            {reviews.length}
          </span>
        )}
      </div>

      <div className="space-y-5">
        {isAuthenticated && !alreadyReviewed && (
          <ReviewForm
            productId={productId}
            onCreated={() => {
              fetchReviews();
              onRatingChange?.();
            }}
          />
        )}

        {isLoading ? (
          <div className="flex justify-center py-8">
            <Spinner size="md" />
          </div>
        ) : reviews.length === 0 ? (
          <div className="rounded-2xl bg-card border border-border p-6 text-sm text-muted-foreground">
            {t("reviews.noReviewsYet")}
            {isAuthenticated ? "" : ` — ${t("reviews.loginToReview")}`}.
          </div>
        ) : (
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.map((review) => (
              <li
                key={review.id}
                className="bg-card border border-border rounded-2xl p-5 space-y-3 shadow-2xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold shrink-0">
                    {review.firstName.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-primary truncate">
                      {review.firstName} {review.lastName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="ml-auto flex items-center gap-2.5">
                    <Stars rating={review.rating} />
                    {(user?.id === review.userId || user?.role === "ADMIN") && (
                      <button
                        onClick={() => handleDelete(review.id)}
                        aria-label={t("reviews.deleteReview")}
                        className="p-1.5 rounded-full text-muted-foreground hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
                {review.comment && (
                  <p className="text-sm text-foreground/85 leading-relaxed">
                    {review.comment}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

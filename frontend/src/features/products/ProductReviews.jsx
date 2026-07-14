import { useState, useEffect } from "react";
import { StarIcon } from "@heroicons/react/24/solid";
import { StarIcon as StarOutlineIcon, TrashIcon } from "@heroicons/react/24/outline";
import { useAuth } from "../auth/AuthContext";
import reviewService from "./reviewService";
import Spinner from "../../ui/Spinner";

function Stars({ rating }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) =>
        star <= rating ? (
          <StarIcon key={star} className="w-4 h-4 text-amber-400" />
        ) : (
          <StarOutlineIcon key={star} className="w-4 h-4 text-gray-300" />
        )
      )}
    </div>
  );
}

function ReviewForm({ productId, onCreated }) {
  const [rating, setRating] = useState(5);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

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
          "Failed to submit review"
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-gray-50 border border-gray-100 rounded-xl p-4 sm:p-5 space-y-3"
    >
      <p className="text-sm font-bold text-gray-700">Write a review</p>

      {/* Star picker */}
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => setRating(star)}
            onMouseEnter={() => setHovered(star)}
            onMouseLeave={() => setHovered(0)}
            aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
            className="p-0.5"
          >
            {star <= (hovered || rating) ? (
              <StarIcon className="w-6 h-6 text-amber-400" />
            ) : (
              <StarOutlineIcon className="w-6 h-6 text-gray-300" />
            )}
          </button>
        ))}
      </div>

      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        rows={3}
        maxLength={1000}
        placeholder="Share your experience with this product (optional)..."
        className="w-full border border-gray-300 px-3 py-2 rounded-md text-sm bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none resize-none transition-all"
      />

      {error && <p className="text-sm text-red-600 font-medium">{error}</p>}

      <button
        type="submit"
        disabled={isSubmitting}
        className="flex items-center gap-2 text-sm font-bold text-white bg-primary hover:opacity-80 rounded-lg px-4 py-2 transition-opacity disabled:opacity-50"
      >
        {isSubmitting && <Spinner size="sm" />}
        Submit Review
      </button>
    </form>
  );
}

export default function ProductReviews({ productId, onRatingChange }) {
  const [reviews, setReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user, isAuthenticated } = useAuth();

  async function fetchReviews() {
    try {
      const response = await reviewService.getReviews(productId);
      if (response.status === "success") setReviews(response.data);
    } catch (err) {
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
      } catch (err) {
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
    } catch (err) {
      // Row stays; nothing to clean up
    }
  }

  const alreadyReviewed = reviews.some((r) => r.userId === user?.id);

  return (
    <section className="border-t border-gray-100 pt-8 mb-12">
      <h2 className="text-lg sm:text-xl font-extrabold text-primary mb-5">
        Reviews{reviews.length > 0 ? ` (${reviews.length})` : ""}
      </h2>

      <div className="space-y-4">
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
          <p className="text-sm text-muted py-4">
            No reviews yet{isAuthenticated ? "" : " — log in to review products you've purchased"}.
          </p>
        ) : (
          <ul className="space-y-3">
            {reviews.map((review) => (
              <li
                key={review.id}
                className="bg-white border border-gray-100 rounded-xl p-4 sm:p-5 space-y-2"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 text-xs font-bold">
                    {review.firstName.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-primary truncate">
                      {review.firstName} {review.lastName}
                    </p>
                    <p className="text-xs text-muted">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="ml-auto flex items-center gap-3">
                    <Stars rating={review.rating} />
                    {(user?.id === review.userId || user?.role === "ADMIN") && (
                      <button
                        onClick={() => handleDelete(review.id)}
                        aria-label="Delete review"
                        className="p-1.5 text-gray-400 hover:text-red-600 transition-colors"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
                {review.comment && (
                  <p className="text-sm text-gray-700 leading-relaxed">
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

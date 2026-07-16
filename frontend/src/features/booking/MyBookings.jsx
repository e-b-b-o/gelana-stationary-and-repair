import { useState } from "react";
import { useBooking } from "./BookingContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import Spinner from "../../ui/Spinner";
import EmptyState from "../../ui/EmptyState";
import { Wrench, MessageSquare } from "lucide-react";

const STATUS_VARIANTS = {
  pending: "warning",
  reviewed: "info",
  in_progress: "info",
  completed: "success",
  cancelled: "destructive",
};

const STATUS_LABELS = {
  pending: "Pending",
  reviewed: "Reviewed",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

function StatusBadge({ status }) {
  return (
    <Badge
      variant={STATUS_VARIANTS[status] || "secondary"}
      className="uppercase tracking-wide"
    >
      {STATUS_LABELS[status] || status}
    </Badge>
  );
}

export default function MyBookings() {
  const { bookings, isLoading, error, deleteBooking } = useBooking();
  const [cancellingId, setCancellingId] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [actionError, setActionError] = useState("");

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <p className="text-red-600 font-medium">{error}</p>
      </div>
    );
  }

  if (!bookings || bookings.length === 0) {
    return (
      <EmptyState
        icon={Wrench}
        title="No bookings yet"
        description="You haven't booked any repair services yet. Get started by booking a repair."
        actionText="Book a Repair"
        actionTo="/booking"
      />
    );
  }

  async function handleConfirmCancel() {
    if (!cancellingId) return;
    setActionError("");
    setIsCancelling(true);
    try {
      await deleteBooking(cancellingId);
      setCancellingId(null);
    } catch (err) {
      setCancellingId(null);
      setActionError(
        err?.response?.data?.message || "Failed to cancel booking."
      );
    } finally {
      setIsCancelling(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 min-h-screen animate-fade-in-up">
      <div className="space-y-1 mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-primary">My Bookings</h1>
          <p className="text-sm text-gray-500 mt-1">Track all your repair service requests.</p>
        </div>
        <Button to="/booking">+ New Booking</Button>
      </div>

      {actionError && (
        <Alert variant="destructive" className="mb-6">
          {actionError}
        </Alert>
      )}

      <div className="space-y-4">
        {bookings.map((booking) => (
          <div
            key={booking.id}
            className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 sm:p-6 hover:shadow-md transition-shadow duration-200"
          >
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
              {/* LEFT: main info */}
              <div className="space-y-3 flex-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="font-extrabold text-base sm:text-lg">
                    BKG-{String(booking.id).padStart(4, "0")}
                  </span>
                  <StatusBadge status={booking.status} />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-2 text-sm">
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Device</p>
                    <p className="font-medium text-primary mt-0.5">
                      {booking.deviceBrand}
                      {booking.deviceModel ? ` — ${booking.deviceModel}` : ""}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Type</p>
                    <p className="font-medium text-primary mt-0.5">{booking.deviceType}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Service</p>
                    <p className="font-medium text-primary mt-0.5">{booking.serviceType}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Preferred Date</p>
                    <p className="font-medium text-primary mt-0.5">
                      {new Date(booking.preferredDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Submitted</p>
                    <p className="font-medium text-primary mt-0.5">
                      {new Date(booking.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {/* Admin Notes */}
                {booking.adminNotes && (
                  <div className="flex items-start gap-2 bg-blue-50 border border-blue-100 rounded-lg px-4 py-3 mt-1">
                    <MessageSquare className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-blue-700 uppercase tracking-wide mb-0.5">
                        Note from our team
                      </p>
                      <p className="text-sm text-blue-800">{booking.adminNotes}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* RIGHT: actions */}
              {booking.status === "pending" && (
                <div className="shrink-0">
                  <button
                    onClick={() => setCancellingId(booking.id)}
                    className="text-sm font-semibold text-red-600 hover:text-red-800 transition-colors border border-red-200 hover:border-red-400 rounded-lg px-3 py-1.5"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={!!cancellingId}
        onOpenChange={(open) => !open && setCancellingId(null)}
        title="Cancel this booking?"
        description="This will remove your repair request. You can always book again later."
        confirmLabel="Cancel Booking"
        cancelLabel="Keep Booking"
        destructive
        loading={isCancelling}
        onConfirm={handleConfirmCancel}
      />
    </div>
  );
}

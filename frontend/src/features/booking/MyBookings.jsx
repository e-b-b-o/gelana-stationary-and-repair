import { useBooking } from "./BookingContext";
import Button from "../../ui/Button";
import Spinner from "../../ui/Spinner";
import EmptyState from "../../ui/EmptyState";
import { WrenchScrewdriverIcon, ChatBubbleLeftIcon } from "@heroicons/react/24/outline";

const STATUS_STYLES = {
  pending:     "bg-yellow-100 text-yellow-700",
  reviewed:    "bg-blue-100 text-blue-700",
  in_progress: "bg-purple-100 text-purple-700",
  completed:   "bg-green-100 text-green-700",
  cancelled:   "bg-red-100 text-red-700",
};

const STATUS_LABELS = {
  pending:     "Pending",
  reviewed:    "Reviewed",
  in_progress: "In Progress",
  completed:   "Completed",
  cancelled:   "Cancelled",
};

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-block text-xs font-bold uppercase tracking-wide rounded-full px-2.5 py-1 ${
        STATUS_STYLES[status] || "bg-gray-100 text-gray-700"
      }`}
    >
      {STATUS_LABELS[status] || status}
    </span>
  );
}

export default function MyBookings() {
  const { bookings, isLoading, error, deleteBooking } = useBooking();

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
        icon={WrenchScrewdriverIcon}
        title="No bookings yet"
        description="You haven't booked any repair services yet. Get started by booking a repair."
        actionText="Book a Repair"
        actionTo="/booking"
      />
    );
  }

  async function handleCancel(id) {
    if (!window.confirm("Cancel this booking?")) return;
    try {
      await deleteBooking(id);
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to cancel booking.");
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 min-h-screen animate-fade-in-up">
      <div className="space-y-1 mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-primary">My Bookings</h1>
          <p className="text-sm text-gray-500 mt-1">Track all your repair service requests.</p>
        </div>
        <Button to="/booking" variant="primary" size="md">
          + New Booking
        </Button>
      </div>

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
                    <p className="text-xs font-semibold text-muted uppercase tracking-wide">Device</p>
                    <p className="font-medium text-primary mt-0.5">
                      {booking.deviceBrand}
                      {booking.deviceModel ? ` — ${booking.deviceModel}` : ""}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted uppercase tracking-wide">Type</p>
                    <p className="font-medium text-primary mt-0.5">{booking.deviceType}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted uppercase tracking-wide">Service</p>
                    <p className="font-medium text-primary mt-0.5">{booking.serviceType}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted uppercase tracking-wide">Preferred Date</p>
                    <p className="font-medium text-primary mt-0.5">
                      {new Date(booking.preferredDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted uppercase tracking-wide">Submitted</p>
                    <p className="font-medium text-primary mt-0.5">
                      {new Date(booking.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {/* Admin Notes */}
                {booking.adminNotes && (
                  <div className="flex items-start gap-2 bg-blue-50 border border-blue-100 rounded-lg px-4 py-3 mt-1">
                    <ChatBubbleLeftIcon className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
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
                    onClick={() => handleCancel(booking.id)}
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
    </div>
  );
}

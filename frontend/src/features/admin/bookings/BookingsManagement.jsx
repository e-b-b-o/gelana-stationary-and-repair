import { useState, useEffect } from "react";
import bookingService from "../../booking/bookingService";
import Spinner from "../../../ui/Spinner";
import { CheckIcon, XMarkIcon } from "@heroicons/react/24/outline";

const STATUSES = ["pending", "reviewed", "in_progress", "completed", "cancelled"];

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

function BookingRow({ booking, onSave }) {
  const [editStatus, setEditStatus] = useState(booking.status);
  const [editNotes, setEditNotes] = useState(booking.adminNotes || "");
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);

  async function handleSave() {
    setIsSaving(true);
    setError(null);
    try {
      await onSave(booking.id, { status: editStatus, adminNotes: editNotes });
      setIsEditing(false);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to save");
    } finally {
      setIsSaving(false);
    }
  }

  function handleCancel() {
    setEditStatus(booking.status);
    setEditNotes(booking.adminNotes || "");
    setIsEditing(false);
    setError(null);
  }

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 sm:p-6 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="font-extrabold text-primary">
            BKG-{String(booking.id).padStart(4, "0")}
          </span>
          <StatusBadge status={booking.status} />
          <span className="text-xs text-muted">
            {new Date(booking.createdAt).toLocaleDateString()}
          </span>
        </div>
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="text-sm font-semibold text-primary border border-gray-200 hover:border-primary rounded-lg px-3 py-1.5 transition-colors"
          >
            Edit
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="flex items-center gap-1 text-sm font-semibold text-white bg-primary hover:opacity-80 rounded-lg px-3 py-1.5 transition-opacity disabled:opacity-50"
            >
              {isSaving ? <Spinner size="sm" /> : <CheckIcon className="w-4 h-4" />}
              Save
            </button>
            <button
              onClick={handleCancel}
              disabled={isSaving}
              className="flex items-center gap-1 text-sm font-semibold text-gray-600 border border-gray-200 hover:border-gray-400 rounded-lg px-3 py-1.5 transition-colors"
            >
              <XMarkIcon className="w-4 h-4" />
              Cancel
            </button>
          </div>
        )}
      </div>

      {error && (
        <p className="text-sm text-red-600 font-medium">{error}</p>
      )}

      {/* Customer & Device Info */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-3 text-sm">
        <div>
          <p className="text-xs font-semibold text-muted uppercase tracking-wide">Customer</p>
          <p className="font-medium text-primary mt-0.5">
            {booking.firstName} {booking.lastName}
          </p>
          <p className="text-xs text-muted">{booking.email}</p>
        </div>
        <div>
          <p className="text-xs font-semibold text-muted uppercase tracking-wide">Device</p>
          <p className="font-medium text-primary mt-0.5">
            {booking.deviceBrand}
            {booking.deviceModel ? ` — ${booking.deviceModel}` : ""}
          </p>
          <p className="text-xs text-muted">{booking.deviceType}</p>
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
      </div>

      {/* Problem Description */}
      <div>
        <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-1">Issue</p>
        <p className="text-sm text-gray-700 leading-relaxed">{booking.problemDescription}</p>
      </div>

      {/* Editable: Status + Admin Notes */}
      {isEditing ? (
        <div className="space-y-3 pt-3 border-t border-gray-100">
          <div className="space-y-1.5">
            <label className="text-sm font-bold text-gray-700">Status</label>
            <select
              value={editStatus}
              onChange={(e) => setEditStatus(e.target.value)}
              className="w-full sm:w-64 h-10 border border-gray-300 px-3 rounded-md text-sm bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-bold text-gray-700">Admin Notes</label>
            <textarea
              value={editNotes}
              onChange={(e) => setEditNotes(e.target.value)}
              rows={3}
              placeholder="Write a note for the customer..."
              className="w-full border border-gray-300 px-3 py-2 rounded-md text-sm bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none resize-none transition-all"
            />
          </div>
        </div>
      ) : (
        booking.adminNotes && (
          <div className="bg-blue-50 border border-blue-100 rounded-lg px-4 py-3">
            <p className="text-xs font-bold text-blue-700 uppercase tracking-wide mb-1">Admin Notes</p>
            <p className="text-sm text-blue-800">{booking.adminNotes}</p>
          </div>
        )
      )}
    </div>
  );
}

export default function BookingsManagement() {
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchBookings() {
      setIsLoading(true);
      setError(null);
      try {
        const response = await bookingService.adminGetBookings(statusFilter || null);
        if (response.status === "success") {
          setBookings(response.data);
        }
      } catch (err) {
        setError("Failed to load bookings");
      } finally {
        setIsLoading(false);
      }
    }

    fetchBookings();
  }, [statusFilter]);

  async function handleSave(id, updateData) {
    const response = await bookingService.adminUpdateBooking(id, updateData);
    if (response.status === "success") {
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, ...response.data } : b))
      );
    }
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-primary">Bookings</h1>
          <p className="text-muted">Manage all repair service requests.</p>
        </div>

        {/* Status filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 border border-gray-300 px-3 rounded-md text-sm bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all w-full sm:w-48"
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Spinner size="lg" />
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-xl px-5 py-4 text-red-700 font-medium">
          {error}
        </div>
      ) : bookings.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm px-6 py-16 text-center text-muted">
          No bookings found{statusFilter ? ` with status "${STATUS_LABELS[statusFilter]}"` : ""}.
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <BookingRow key={booking.id} booking={booking} onSave={handleSave} />
          ))}
        </div>
      )}
    </div>
  );
}

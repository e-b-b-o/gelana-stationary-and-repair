import { useState, useEffect } from "react";
import bookingService from "../../booking/bookingService";
import Spinner from "../../../ui/Spinner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

const STATUSES = ["pending", "reviewed", "in_progress", "completed", "cancelled"];

const STATUS_VARIANTS = {
  pending:     "warning",
  reviewed:    "info",
  in_progress: "info",
  completed:   "success",
  cancelled:   "destructive",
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
    <Badge
      variant={STATUS_VARIANTS[status] || "secondary"}
      className="uppercase tracking-wide"
    >
      {STATUS_LABELS[status] || status}
    </Badge>
  );
}

function BookingEditDialog({ booking, onSave, onClose }) {
  const [editStatus, setEditStatus] = useState(booking.status);
  const [editNotes, setEditNotes] = useState(booking.adminNotes || "");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);

  async function handleSave() {
    setIsSaving(true);
    setError(null);
    try {
      await onSave(booking.id, { status: editStatus, adminNotes: editNotes });
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to save booking changes");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !isSaving && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            Edit Booking BKG-{String(booking.id).padStart(4, "0")}
          </DialogTitle>
          <DialogDescription>
            Update the status and leave a note for the customer.
          </DialogDescription>
        </DialogHeader>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Field label="Status" htmlFor={`booking-status-${booking.id}`}>
          <Select value={editStatus} onValueChange={setEditStatus}>
            <SelectTrigger id={`booking-status-${booking.id}`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {STATUS_LABELS[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field label="Admin Notes" htmlFor={`booking-notes-${booking.id}`}>
          <Textarea
            id={`booking-notes-${booking.id}`}
            value={editNotes}
            onChange={(e) => setEditNotes(e.target.value)}
            rows={3}
            placeholder="Write a note for the customer..."
            className="resize-none"
          />
        </Field>

        <DialogFooter>
          <Button variant="minimal" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving && <Spinner size="sm" />}
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function BookingRow({ booking, onEdit }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 sm:p-6 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="font-extrabold text-primary">
            BKG-{String(booking.id).padStart(4, "0")}
          </span>
          <StatusBadge status={booking.status} />
          <span className="text-xs text-muted-foreground">
            {new Date(booking.createdAt).toLocaleDateString()}
          </span>
        </div>
        <Button variant="minimal" size="sm" onClick={() => onEdit(booking)}>
          Edit
        </Button>
      </div>

      {/* Customer & Device Info */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-3 text-sm">
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Customer</p>
          <p className="font-medium text-primary mt-0.5">
            {booking.firstName} {booking.lastName}
          </p>
          <p className="text-xs text-muted-foreground">{booking.email}</p>
        </div>
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Device</p>
          <p className="font-medium text-primary mt-0.5">
            {booking.deviceBrand}
            {booking.deviceModel ? ` — ${booking.deviceModel}` : ""}
          </p>
          <p className="text-xs text-muted-foreground">{booking.deviceType}</p>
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
      </div>

      {/* Problem Description */}
      <div>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Issue</p>
        <p className="text-sm text-gray-700 leading-relaxed">{booking.problemDescription}</p>
      </div>

      {/* Admin Notes */}
      {booking.adminNotes && (
        <div className="bg-blue-50 border border-blue-100 rounded-lg px-4 py-3">
          <p className="text-xs font-bold text-blue-700 uppercase tracking-wide mb-1">Admin Notes</p>
          <p className="text-sm text-blue-800">{booking.adminNotes}</p>
        </div>
      )}
    </div>
  );
}

export default function BookingsManagement() {
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loadError, setLoadError] = useState(null);
  const [editingBooking, setEditingBooking] = useState(null);

  useEffect(() => {
    async function fetchBookings() {
      setIsLoading(true);
      setLoadError(null);
      try {
        const response = await bookingService.adminGetBookings(
          statusFilter === "all" ? null : statusFilter
        );
        if (response.status === "success") {
          setBookings(response.data);
        }
      } catch {
        setLoadError("Failed to load bookings");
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
          <p className="text-muted-foreground">Manage all repair service requests.</p>
        </div>

        {/* Status filter */}
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {STATUS_LABELS[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Spinner size="lg" />
        </div>
      ) : loadError ? (
        <Alert variant="destructive">
          <AlertDescription>{loadError}</AlertDescription>
        </Alert>
      ) : bookings.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm px-6 py-16 text-center text-muted-foreground">
          No bookings found{statusFilter !== "all" ? ` with status "${STATUS_LABELS[statusFilter]}"` : ""}.
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <BookingRow
              key={booking.id}
              booking={booking}
              onEdit={setEditingBooking}
            />
          ))}
        </div>
      )}

      {/* EDIT DIALOG */}
      {editingBooking && (
        <BookingEditDialog
          booking={editingBooking}
          onSave={handleSave}
          onClose={() => setEditingBooking(null)}
        />
      )}
    </div>
  );
}

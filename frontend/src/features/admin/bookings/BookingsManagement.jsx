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
import { useLanguage } from "../../../i18n/LanguageContext";

const STATUSES = ["pending", "reviewed", "in_progress", "completed", "cancelled"];

const STATUS_VARIANTS = {
  pending: "warning",
  reviewed: "info",
  in_progress: "accent",
  completed: "success",
  cancelled: "destructive",
};

const STATUS_KEYS = {
  pending: "booking.pending",
  reviewed: "booking.reviewed",
  in_progress: "booking.inProgress",
  completed: "booking.completed",
  cancelled: "booking.cancelledStatus",
};

function StatusBadge({ status }) {
  const { t } = useLanguage();
  return (
    <Badge
      variant={STATUS_VARIANTS[status] || "secondary"}
      className="uppercase tracking-wide"
    >
      {STATUS_KEYS[status] ? t(STATUS_KEYS[status]) : status}
    </Badge>
  );
}

function BookingEditDialog({ booking, onSave, onClose }) {
  const [editStatus, setEditStatus] = useState(booking.status);
  const [editNotes, setEditNotes] = useState(booking.adminNotes || "");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);
  const { t } = useLanguage();

  async function handleSave() {
    setIsSaving(true);
    setError(null);
    try {
      await onSave(booking.id, { status: editStatus, adminNotes: editNotes });
      onClose();
    } catch (err) {
      setError(
        err?.response?.data?.message || t("adminExtra.failedToSaveBooking")
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !isSaving && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {t("adminExtra.editBookingTitle")} BKG-
            {String(booking.id).padStart(4, "0")}
          </DialogTitle>
          <DialogDescription>
            {t("adminExtra.updateStatusNote")}
          </DialogDescription>
        </DialogHeader>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Field label={t("adminExtra.status")} htmlFor={`booking-status-${booking.id}`}>
          <Select value={editStatus} onValueChange={setEditStatus}>
            <SelectTrigger id={`booking-status-${booking.id}`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {t(STATUS_KEYS[s])}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field
          label={t("adminExtra.adminNotes")}
          htmlFor={`booking-notes-${booking.id}`}
        >
          <Textarea
            id={`booking-notes-${booking.id}`}
            value={editNotes}
            onChange={(e) => setEditNotes(e.target.value)}
            rows={3}
            placeholder={t("adminExtra.adminNotesPh")}
            className="resize-none"
          />
        </Field>

        <DialogFooter>
          <Button variant="minimal" onClick={onClose} disabled={isSaving}>
            {t("common.cancel")}
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving && <Spinner size="sm" />}
            <span>{t("adminExtra.saveChanges")}</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function BookingRow({ booking, onEdit }) {
  const { t } = useLanguage();
  return (
    <div className="bg-card rounded-2xl border border-border shadow-[var(--shadow-editorial)] p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="font-bold font-mono text-primary">
            BKG-{String(booking.id).padStart(4, "0")}
          </span>
          <StatusBadge status={booking.status} />
          <span className="text-xs text-muted-foreground">
            {new Date(booking.createdAt).toLocaleDateString()}
          </span>
        </div>
        <Button variant="outline" size="sm" onClick={() => onEdit(booking)}>
          {t("common.edit")}
        </Button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm rounded-xl bg-secondary/50 border border-border p-4">
        <div>
          <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
            {t("adminExtra.customer")}
          </p>
          <p className="font-semibold text-primary mt-0.5">
            {booking.firstName} {booking.lastName}
          </p>
          <p className="text-xs text-muted-foreground truncate">{booking.email}</p>
        </div>
        <div>
          <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
            {t("myBookings.device")}
          </p>
          <p className="font-semibold text-primary mt-0.5">
            {booking.deviceBrand}
            {booking.deviceModel ? ` — ${booking.deviceModel}` : ""}
          </p>
          <p className="text-xs text-muted-foreground">{booking.deviceType}</p>
        </div>
        <div>
          <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
            {t("myBookings.service")}
          </p>
          <p className="font-semibold text-primary mt-0.5">
            {booking.serviceType}
          </p>
        </div>
        <div>
          <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
            {t("myBookings.preferredDate")}
          </p>
          <p className="font-semibold text-primary mt-0.5">
            {new Date(booking.preferredDate).toLocaleDateString()}
          </p>
        </div>
      </div>

      <div>
        <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
          {t("adminExtra.issue")}
        </p>
        <p className="text-sm text-foreground/85 leading-relaxed">
          {booking.problemDescription}
        </p>
      </div>

      {booking.adminNotes && (
        <div className="bg-brand-accent-soft/65 border border-brand-accent/25 rounded-xl px-4 py-3">
          <p className="text-xs font-bold text-brand-accent-ink uppercase tracking-wider mb-1">
            {t("adminExtra.adminNotes")}
          </p>
          <p className="text-sm text-primary">{booking.adminNotes}</p>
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
  const { t } = useLanguage();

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
        setLoadError(t("adminExtra.failedToLoadBookings"));
      } finally {
        setIsLoading(false);
      }
    }

    fetchBookings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-primary">
            {t("admin.bookings")}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t("adminExtra.manageBookings")}
          </p>
        </div>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48 rounded-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("admin.allStatuses")}</SelectItem>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {t(STATUS_KEYS[s])}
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
        <div className="bg-card rounded-2xl border border-border shadow-2xs px-6 py-16 text-center text-muted-foreground">
          {t("adminExtra.noBookingsFound")}
          {statusFilter !== "all"
            ? ` ${t("adminExtra.withStatus")} "${t(STATUS_KEYS[statusFilter])}"`
            : ""}
          .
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

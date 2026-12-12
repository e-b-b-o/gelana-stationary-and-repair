import { useState } from "react";
import { useBooking } from "./BookingContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import Spinner from "../../ui/Spinner";
import EmptyState from "../../ui/EmptyState";
import { Wrench, MessageSquare, Plus } from "lucide-react";
import { useLanguage } from "../../i18n/LanguageContext";
import { SectionHeading } from "@/components/ui/section-heading";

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

export default function MyBookings() {
  const { bookings, isLoading, error, deleteBooking } = useBooking();
  const [cancellingId, setCancellingId] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [actionError, setActionError] = useState("");
  const { t } = useLanguage();

  if (isLoading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center">
        <Alert variant="destructive">{error}</Alert>
      </div>
    );
  }

  if (!bookings || bookings.length === 0) {
    return (
      <EmptyState
        icon={Wrench}
        title={t("myBookings.noBookingsTitle")}
        description={t("myBookings.noBookingsDesc")}
        actionText={t("myBookings.bookARepair")}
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
        err?.response?.data?.message || t("myBookings.failedToCancel")
      );
    } finally {
      setIsCancelling(false);
    }
  }

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 min-h-[75vh] space-y-8 animate-fade-in-up">
      <SectionHeading
        eyebrow={t("editorial.repairEyebrow")}
        title={t("myBookings.title")}
        subtitle={t("myBookings.subtitle")}
        action={
          <Button variant="accent" to="/booking">
            <Plus className="w-4 h-4" />
            <span>{t("myBookings.newBooking").replace("+ ", "")}</span>
          </Button>
        }
      />

      {actionError && <Alert variant="destructive">{actionError}</Alert>}

      <div className="space-y-4">
        {bookings.map((booking) => (
          <div
            key={booking.id}
            className="bg-card rounded-2xl border border-border p-5 sm:p-7 shadow-[var(--shadow-editorial)] hover:border-border-strong transition-all duration-200"
          >
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
              <div className="space-y-4 flex-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="font-bold font-mono text-base sm:text-lg text-primary">
                    BKG-{String(booking.id).padStart(4, "0")}
                  </span>
                  <StatusBadge status={booking.status} />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-5 gap-y-3 text-sm rounded-xl bg-secondary/50 border border-border p-4">
                  <div>
                    <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                      {t("myBookings.device")}
                    </p>
                    <p className="font-semibold text-primary mt-0.5">
                      {booking.deviceBrand}
                      {booking.deviceModel ? ` — ${booking.deviceModel}` : ""}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                      {t("myBookings.type")}
                    </p>
                    <p className="font-semibold text-primary mt-0.5">
                      {booking.deviceType}
                    </p>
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
                  <div>
                    <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                      {t("myBookings.submitted")}
                    </p>
                    <p className="font-semibold text-primary mt-0.5">
                      {new Date(booking.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {booking.adminNotes && (
                  <div className="flex items-start gap-2.5 bg-brand-accent-soft/65 border border-brand-accent/25 rounded-xl px-4 py-3">
                    <MessageSquare className="w-4 h-4 text-brand-accent-ink mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-brand-accent-ink uppercase tracking-wider mb-0.5">
                        {t("myBookings.noteFromTeam")}
                      </p>
                      <p className="text-sm text-primary">{booking.adminNotes}</p>
                    </div>
                  </div>
                )}
              </div>

              {booking.status === "pending" && (
                <div className="shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCancellingId(booking.id)}
                    className="border-red-200 text-red-600 hover:bg-red-600 hover:border-red-600 hover:text-white"
                  >
                    {t("myBookings.cancel")}
                  </Button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={!!cancellingId}
        onOpenChange={(open) => !open && setCancellingId(null)}
        title={t("myBookings.cancelTitle")}
        description={t("myBookings.cancelDesc")}
        confirmLabel={t("myBookings.cancelConfirm")}
        cancelLabel={t("myBookings.cancelKeep")}
        destructive
        loading={isCancelling}
        onConfirm={handleConfirmCancel}
      />
    </section>
  );
}

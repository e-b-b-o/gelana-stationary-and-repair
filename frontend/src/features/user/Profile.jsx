import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "../auth/AuthContext";
import { useOrder } from "../order/OrderContext";
import { useWishlist } from "../wishlist/WishlistContext";
import { useBooking } from "../booking/BookingContext";
import AddressList from "./addresses/AddressList";
import {
  ShoppingBag,
  Heart,
  CalendarDays,
  SquarePen,
  LogOut,
  ArrowUpRight,
} from "lucide-react";
import { SkeletonProfileCard, SkeletonStatCard } from "../../ui/Skeleton";
import { useLanguage } from "../../i18n/LanguageContext";
import { SectionHeading } from "@/components/ui/section-heading";

const BOOKING_STATUS_VARIANTS = {
  pending: "warning",
  reviewed: "info",
  in_progress: "accent",
  completed: "success",
  cancelled: "destructive",
};

function Profile() {
  const { user, logout, loading: authLoading } = useAuth();
  const { orders, isLoading: ordersLoading } = useOrder();
  const { wishlistItems } = useWishlist();
  const { bookings, isLoading: bookingsLoading } = useBooking();
  const { t } = useLanguage();

  const isLoading = authLoading || (ordersLoading && orders.length === 0);

  const joinYear = user?.created_at
    ? new Date(user.created_at).getFullYear()
    : "—";

  const fullname =
    user?.first_name && user?.last_name
      ? `${user.first_name} ${user.last_name}`
      : null;

  const initials = fullname
    ? fullname
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : user?.email?.charAt(0).toUpperCase() || "U";

  if (isLoading) {
    return (
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6 animate-fade-in-up">
        <div className="space-y-2">
          <div className="w-40 h-8 bg-secondary rounded-xl animate-pulse" />
          <div className="w-64 h-4 bg-secondary rounded-xl animate-pulse" />
        </div>
        <SkeletonProfileCard />
        <div className="grid grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <SkeletonStatCard key={i} />
          ))}
        </div>
        <SkeletonProfileCard />
      </section>
    );
  }

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6 animate-fade-in-up">
      <SectionHeading
        eyebrow={t("auth.myProfile")}
        title={t("profilePage.myAccount")}
        subtitle={t("profilePage.manageAccount")}
      />

      {/* PROFILE HERO */}
      <div className="rounded-3xl bg-primary text-primary-foreground p-6 sm:p-8 shadow-[var(--shadow-editorial)]">
        <div className="flex flex-col sm:flex-row items-center sm:items-center gap-6 justify-between">
          <div className="flex flex-col sm:flex-row items-center gap-5">
            <div className="w-20 h-20 rounded-full bg-brand-accent-dark text-white flex items-center justify-center text-2xl font-bold shrink-0 ring-4 ring-white/15">
              {initials}
            </div>
            <div className="text-center sm:text-left space-y-1">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                {fullname || t("profilePage.noNameSet")}
              </h2>
              <p className="text-white/75 text-sm">{user?.email}</p>
              <p className="text-xs text-white/55">
                {t("profilePage.memberSince")} {joinYear}
              </p>
            </div>
          </div>
          <div className="shrink-0">
            <Button
              size="sm"
              to="/editprofile"
              className="bg-white text-primary hover:text-white"
            >
              <SquarePen className="w-4 h-4" />
              <span>{t("profilePage.editProfile")}</span>
            </Button>
          </div>
        </div>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-2xl p-5 flex items-center gap-4 shadow-2xs">
          <div className="h-12 w-12 rounded-xl bg-secondary flex items-center justify-center text-primary shrink-0">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-primary tabular-nums">
              {orders?.length ?? 0}
            </h3>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              {t("profilePage.orders")}
            </p>
          </div>
        </div>

        <div className="bg-card border border-border rounded-2xl p-5 flex items-center gap-4 shadow-2xs">
          <div className="h-12 w-12 rounded-xl bg-brand-accent-soft flex items-center justify-center text-brand-accent-ink shrink-0">
            <Heart className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-primary tabular-nums">
              {wishlistItems?.length ?? 0}
            </h3>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              {t("profilePage.wishlist")}
            </p>
          </div>
        </div>

        <div className="bg-card border border-border rounded-2xl p-5 flex items-center gap-4 shadow-2xs">
          <div className="h-12 w-12 rounded-xl bg-secondary flex items-center justify-center text-primary shrink-0">
            <CalendarDays className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-primary tabular-nums">
              {bookingsLoading ? "…" : bookings?.length ?? 0}
            </h3>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              {t("profilePage.bookings")}
            </p>
          </div>
        </div>
      </div>

      {/* PERSONAL INFO */}
      <div className="bg-card border border-border shadow-[var(--shadow-editorial)] rounded-2xl p-6 sm:p-8">
        <div className="flex justify-between items-center mb-6 gap-4">
          <div>
            <h3 className="text-lg font-bold text-primary">
              {t("profilePage.personalInfo")}
            </h3>
            <p className="text-muted-foreground text-sm mt-0.5">
              {t("profilePage.personalInfoDesc")}
            </p>
          </div>
          <Button variant="outline" size="sm" to="/editprofile">
            {t("profilePage.edit")}
          </Button>
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              {t("profilePage.fullName")}
            </p>
            <p className="font-semibold text-primary mt-1">
              {fullname || (
                <span className="text-muted-foreground/60 italic">
                  {t("profilePage.notSet")}
                </span>
              )}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              {t("auth.emailAddress")}
            </p>
            <p className="font-semibold text-primary mt-1">
              {user?.email || (
                <span className="text-muted-foreground/60 italic">
                  {t("profilePage.notSet")}
                </span>
              )}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              {t("profile.phone") || "Phone"}
            </p>
            <p className="font-semibold text-primary mt-1">
              {user?.phone || (
                <span className="text-muted-foreground/60 italic">
                  {t("profilePage.notSet")}
                </span>
              )}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              {t("profilePage.memberSince")}
            </p>
            <p className="font-semibold text-primary mt-1">
              {user?.created_at ? (
                new Date(user.created_at).toLocaleDateString()
              ) : (
                <span className="text-muted-foreground/60 italic">
                  {t("profilePage.notSet")}
                </span>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* ADDRESSES */}
      <div className="bg-card border border-border shadow-[var(--shadow-editorial)] rounded-2xl p-6 sm:p-8">
        <div className="mb-6">
          <h3 className="text-lg font-bold text-primary">
            {t("profilePage.addresses")}
          </h3>
          <p className="text-muted-foreground text-sm mt-0.5">
            {t("profilePage.addressesDesc")}
          </p>
        </div>
        <AddressList />
      </div>

      {/* RECENT BOOKINGS */}
      {bookings?.length > 0 && (
        <div className="bg-card border border-border shadow-[var(--shadow-editorial)] rounded-2xl p-6 sm:p-8">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-primary">
              {t("profilePage.recentBookings")}
            </h3>
            <Button variant="outline" size="sm" to="/my-bookings">
              <span>{t("profilePage.viewAll")}</span>
              <ArrowUpRight className="w-4 h-4" />
            </Button>
          </div>
          <div className="divide-y divide-border">
            {bookings.slice(0, 3).map((b) => (
              <div
                key={b.id}
                className="flex items-start justify-between gap-4 py-3.5 first:pt-1 last:pb-0"
              >
                <div>
                  <p className="font-semibold text-sm text-primary">
                    {b.deviceBrand} — {b.serviceType}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {b.preferredDate
                      ? new Date(b.preferredDate).toLocaleDateString()
                      : ""}
                    {b.createdAt
                      ? ` · ${t("profilePage.booked")} ${new Date(
                          b.createdAt
                        ).toLocaleDateString()}`
                      : ""}
                  </p>
                </div>
                <Badge
                  variant={BOOKING_STATUS_VARIANTS[b.status] || "secondary"}
                  className="uppercase tracking-wide shrink-0"
                >
                  {b.status}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ACCOUNT ACTIONS */}
      <div className="bg-card border border-border shadow-[var(--shadow-editorial)] rounded-2xl p-6 sm:p-8">
        <h3 className="text-lg font-bold text-primary mb-4">
          {t("profilePage.accountActions")}
        </h3>
        <div className="flex flex-col sm:flex-row gap-3">
          <Button variant="outline" to="/editprofile">
            {t("profilePage.changePassword")}
          </Button>
          <Button variant="destructive" onClick={logout}>
            <LogOut className="w-4 h-4" />
            <span>{t("profilePage.logout")}</span>
          </Button>
        </div>
      </div>
    </section>
  );
}

export default Profile;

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
} from "lucide-react";
import { SkeletonProfileCard, SkeletonStatCard } from "../../ui/Skeleton";
import { useLanguage } from "../../i18n/LanguageContext";

const BOOKING_STATUS_VARIANTS = {
  pending: "warning",
  reviewed: "info",
  in_progress: "info",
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

  const fullname = user?.first_name && user?.last_name ? `${user.first_name} ${user.last_name}` : null;

  const initials = fullname
    ? fullname.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
    : user?.email?.charAt(0).toUpperCase() || "U";

  if (isLoading) {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6 animate-fade-in-up">
        <div className="space-y-2">
          <div className="w-40 h-8 bg-gray-200 rounded animate-pulse" />
          <div className="w-64 h-4 bg-gray-200 rounded animate-pulse" />
        </div>
        <SkeletonProfileCard />
        <div className="grid grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <SkeletonStatCard key={i} />)}
        </div>
        <SkeletonProfileCard />
        <SkeletonProfileCard />
      </section>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6 animate-fade-in-up">
      {/* PAGE HEADER */}
      <div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-primary">{t("profilePage.myAccount")}</h1>
        <p className="mt-1 text-muted-foreground text-sm">{t("profilePage.manageAccount")}</p>
      </div>

      {/* PROFILE HERO */}
      <div className="bg-white border border-gray-200 shadow-sm rounded-xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 justify-between">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
            {/* Avatar */}
            <div className="w-20 h-20 rounded-full bg-primary text-white flex items-center justify-center text-2xl font-bold shrink-0">
              {initials}
            </div>
            <div className="text-center sm:text-left">
              <h2 className="text-xl font-bold text-primary">{fullname || t("profilePage.noNameSet")}</h2>
              <p className="text-muted-foreground text-sm mt-0.5">{user?.email}</p>
              <p className="text-xs text-muted-foreground mt-1">{t("profilePage.memberSince")} {joinYear}</p>
            </div>
          </div>
          <div className="flex gap-3 shrink-0">
            <Button size="sm" to="/editprofile">
              <SquarePen className="w-4 h-4" />
              {t("profilePage.editProfile")}
            </Button>
          </div>
        </div>
      </div>

      {/* REAL STATS */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-5 text-center hover:shadow-md transition-shadow duration-200">
          <ShoppingBag className="w-7 h-7 mx-auto mb-2 text-primary" />
          <h3 className="text-2xl font-extrabold text-primary">{orders?.length ?? 0}</h3>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mt-1">{t("profilePage.orders")}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-5 text-center hover:shadow-md transition-shadow duration-200">
          <Heart className="w-7 h-7 mx-auto mb-2 text-primary" />
          <h3 className="text-2xl font-extrabold text-primary">{wishlistItems?.length ?? 0}</h3>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mt-1">{t("profilePage.wishlist")}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-5 text-center hover:shadow-md transition-shadow duration-200">
          <CalendarDays className="w-7 h-7 mx-auto mb-2 text-primary" />
          <h3 className="text-2xl font-extrabold text-primary">
            {bookingsLoading ? "…" : bookings?.length ?? 0}
          </h3>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mt-1">{t("profilePage.bookings")}</p>
        </div>
      </div>

      {/* PERSONAL INFO */}
      <div className="bg-white border border-gray-200 shadow-sm rounded-xl p-6 sm:p-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-bold text-primary">{t("profilePage.personalInfo")}</h3>
            <p className="text-muted-foreground text-sm mt-0.5">{t("profilePage.personalInfoDesc")}</p>
          </div>
          <Button variant="outline" size="sm" to="/editprofile">{t("profilePage.edit")}</Button>
        </div>
        <div className="grid sm:grid-cols-2 gap-6">
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{t("profilePage.fullName")}</p>
            <p className="font-medium text-primary mt-1">{fullname || <span className="text-gray-300 italic">{t("profilePage.notSet")}</span>}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{t("auth.emailAddress")}</p>
            <p className="font-medium text-primary mt-1">{user?.email || <span className="text-gray-300 italic">{t("profilePage.notSet")}</span>}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{t("auth.phone") || "Phone"}</p>
            <p className="font-medium text-primary mt-1">{user?.phone || <span className="text-gray-300 italic">{t("profilePage.notSet")}</span>}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{t("profilePage.memberSince")}</p>
            <p className="font-medium text-primary mt-1">{user?.created_at ? new Date(user.created_at).toLocaleDateString() : <span className="text-gray-300 italic">{t("profilePage.notSet")}</span>}</p>
          </div>
        </div>
      </div>

      {/* ADDRESSES */}
      <div className="bg-white border border-gray-200 shadow-sm rounded-xl p-6 sm:p-8">
        <div className="mb-6">
          <h3 className="text-lg font-bold text-primary">{t("profilePage.addresses")}</h3>
          <p className="text-muted-foreground text-sm mt-0.5">{t("profilePage.addressesDesc")}</p>
        </div>
        <AddressList />
      </div>

      {/* RECENT BOOKINGS */}
      {bookings?.length > 0 && (
        <div className="bg-white border border-gray-200 shadow-sm rounded-xl p-6 sm:p-8">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-primary">{t("profilePage.recentBookings")}</h3>
            <Button variant="outline" size="sm" to="/my-bookings">{t("profilePage.viewAll")}</Button>
          </div>
          <div className="space-y-3">
            {bookings.slice(0, 3).map((b) => (
              <div key={b.id} className="flex items-start justify-between gap-4 py-3 border-b border-gray-100 last:border-0">
                <div>
                  <p className="font-semibold text-sm text-primary">{b.deviceBrand} — {b.serviceType}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {b.preferredDate ? new Date(b.preferredDate).toLocaleDateString() : ""}
                    {b.createdAt ? ` · ${t("profilePage.booked")} ${new Date(b.createdAt).toLocaleDateString()}` : ""}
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
      <div className="bg-white border border-gray-200 shadow-sm rounded-xl p-6 sm:p-8">
        <h3 className="text-lg font-bold text-primary mb-4">{t("profilePage.accountActions")}</h3>
        <div className="flex flex-col sm:flex-row gap-3">
          <Button variant="outline" to="/editprofile">
            {t("profilePage.changePassword")}
          </Button>
          <Button onClick={logout}>
            <LogOut className="w-4 h-4" />
            {t("profilePage.logout")}
          </Button>
        </div>
      </div>
    </section>
  );
}

export default Profile;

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

const BOOKING_STATUS_VARIANTS = {
  pending: "warning",
  reviewed: "info",
  in_progress: "info",
  completed: "success",
  cancelled: "destructive",
};

const InfoRow = ({ label, value }) => (
  <div>
    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{label}</p>
    <p className="font-medium text-primary mt-1">{value || <span className="text-gray-300 italic">Not set</span>}</p>
  </div>
);

function Profile() {
  const { user, logout, loading: authLoading } = useAuth();
  const { orders, isLoading: ordersLoading } = useOrder();
  const { wishlistItems } = useWishlist();
  const { bookings, isLoading: bookingsLoading } = useBooking();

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
        <h1 className="text-3xl sm:text-4xl font-extrabold text-primary">My Account</h1>
        <p className="mt-1 text-muted-foreground text-sm">Manage your profile, orders and bookings.</p>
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
              <h2 className="text-xl font-bold text-primary">{fullname || "No Name Set"}</h2>
              <p className="text-muted-foreground text-sm mt-0.5">{user?.email}</p>
              <p className="text-xs text-muted-foreground mt-1">Member since {joinYear}</p>
            </div>
          </div>
          <div className="flex gap-3 shrink-0">
            <Button size="sm" to="/editprofile">
              <SquarePen className="w-4 h-4" />
              Edit Profile
            </Button>
          </div>
        </div>
      </div>

      {/* REAL STATS */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-5 text-center hover:shadow-md transition-shadow duration-200">
          <ShoppingBag className="w-7 h-7 mx-auto mb-2 text-primary" />
          <h3 className="text-2xl font-extrabold text-primary">{orders?.length ?? 0}</h3>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mt-1">Orders</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-5 text-center hover:shadow-md transition-shadow duration-200">
          <Heart className="w-7 h-7 mx-auto mb-2 text-primary" />
          <h3 className="text-2xl font-extrabold text-primary">{wishlistItems?.length ?? 0}</h3>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mt-1">Wishlist</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-5 text-center hover:shadow-md transition-shadow duration-200">
          <CalendarDays className="w-7 h-7 mx-auto mb-2 text-primary" />
          <h3 className="text-2xl font-extrabold text-primary">
            {bookingsLoading ? "…" : bookings?.length ?? 0}
          </h3>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mt-1">Bookings</p>
        </div>
      </div>

      {/* PERSONAL INFO */}
      <div className="bg-white border border-gray-200 shadow-sm rounded-xl p-6 sm:p-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-bold text-primary">Personal Information</h3>
            <p className="text-muted-foreground text-sm mt-0.5">Basic details linked to your account.</p>
          </div>
          <Button variant="outline" size="sm" to="/editprofile">Edit</Button>
        </div>
        <div className="grid sm:grid-cols-2 gap-6">
          <InfoRow label="Full Name" value={fullname} />
          <InfoRow label="Email" value={user?.email} />
          <InfoRow label="Phone" value={user?.phone} />
          <InfoRow label="Member Since" value={user?.created_at ? new Date(user.created_at).toLocaleDateString() : null} />
        </div>
      </div>

      {/* ADDRESSES */}
      <div className="bg-white border border-gray-200 shadow-sm rounded-xl p-6 sm:p-8">
        <div className="mb-6">
          <h3 className="text-lg font-bold text-primary">Addresses</h3>
          <p className="text-muted-foreground text-sm mt-0.5">Manage your delivery and billing addresses.</p>
        </div>
        <AddressList />
      </div>

      {/* RECENT BOOKINGS */}
      {bookings?.length > 0 && (
        <div className="bg-white border border-gray-200 shadow-sm rounded-xl p-6 sm:p-8">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-primary">Recent Bookings</h3>
            <Button variant="outline" size="sm" to="/my-bookings">View All</Button>
          </div>
          <div className="space-y-3">
            {bookings.slice(0, 3).map((b) => (
              <div key={b.id} className="flex items-start justify-between gap-4 py-3 border-b border-gray-100 last:border-0">
                <div>
                  <p className="font-semibold text-sm text-primary">{b.deviceBrand} — {b.serviceType}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {b.preferredDate ? new Date(b.preferredDate).toLocaleDateString() : ""}
                    {b.createdAt ? ` · Booked ${new Date(b.createdAt).toLocaleDateString()}` : ""}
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
        <h3 className="text-lg font-bold text-primary mb-4">Account Actions</h3>
        <div className="flex flex-col sm:flex-row gap-3">
          <Button variant="outline" to="/editprofile">
            Change Password
          </Button>
          <Button onClick={logout}>
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>
      </div>
    </section>
  );
}

export default Profile;

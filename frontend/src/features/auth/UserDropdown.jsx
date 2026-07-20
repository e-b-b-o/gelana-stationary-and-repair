import { useNavigate } from "react-router-dom";
import {
  CircleUserRound,
  Heart,
  ClipboardList,
  Wrench,
  LayoutDashboard,
  LogOut,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "./AuthContext";
import { useLanguage } from "../../i18n/LanguageContext";

function UserDropdown() {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const fullName =
    [user?.first_name, user?.last_name].filter(Boolean).join(" ") ||
    user?.email ||
    "Guest User";
  const initial = (user?.first_name || user?.email || "U")
    .charAt(0)
    .toUpperCase();
  const roleLabel =
    user?.role === "ADMIN"
      ? t("auth.adminDashboard")?.replace(" Dashboard", "") || "Administrator"
      : "Customer";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold text-base hover:opacity-90 transition outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          aria-label={t("adminExtra.openUserMenu")}
        >
          {initial}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56 sm:w-64 max-w-[calc(100vw-2rem)] z-[100]">
        {/* USER INFO */}
        <div className="flex items-center gap-3 px-3 py-3">
          <div className="h-10 w-10 shrink-0 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-lg font-bold">
            {initial}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-primary truncate">
              {fullName}
            </p>
            <p className="text-xs text-muted-foreground">{roleLabel}</p>
          </div>
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuItem onSelect={() => navigate("/profile")}>
          <CircleUserRound />
          {t("auth.myProfile")}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => navigate("/wishlist")}>
          <Heart />
          {t("nav.wishlist")}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => navigate("/orders")}>
          <ClipboardList />
          {t("auth.myOrders")}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => navigate("/my-bookings")}>
          <Wrench />
          {t("auth.myBookings")}
        </DropdownMenuItem>
        {user?.role === "ADMIN" && (
          <DropdownMenuItem onSelect={() => navigate("/admin")}>
            <LayoutDashboard />
            {t("auth.adminDashboard")}
          </DropdownMenuItem>
        )}

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onSelect={logout}
          className="text-red-500 focus:bg-red-50 focus:text-red-600"
        >
          <LogOut />
          {t("auth.logout")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default UserDropdown;

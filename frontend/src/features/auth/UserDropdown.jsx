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
          className="h-9 w-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm hover:bg-brand-accent-dark transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/60 cursor-pointer ring-2 ring-border"
          aria-label={t("adminExtra.openUserMenu")}
        >
          {initial}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-60 sm:w-64 max-w-[calc(100vw-2rem)] z-[100]"
      >
        <div className="flex items-center gap-3 px-3 py-3">
          <div className="h-10 w-10 shrink-0 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-base font-bold">
            {initial}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-primary truncate">
              {fullName}
            </p>
            <p className="text-xs text-muted-foreground flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-accent" />
              {roleLabel}
            </p>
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
          className="text-red-600 focus:bg-red-50 focus:text-red-700"
        >
          <LogOut />
          {t("auth.logout")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default UserDropdown;

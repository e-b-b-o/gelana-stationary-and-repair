import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutGrid,
  ShoppingBag,
  Tag,
  Users,
  Settings,
  LogOut,
  Box,
  Wrench,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { Button } from "@/components/ui/button";
import { useLanguage } from "../../i18n/LanguageContext";

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Dynamic navigation — labels update when locale changes
  const navigation = [
    { name: t("admin.dashboard"), to: "/admin", end: true, icon: LayoutGrid },
    { name: t("admin.products"), to: "/admin/products", icon: Box },
    { name: t("admin.categories"), to: "/admin/categories", icon: Tag },
    { name: t("admin.orders"), to: "/admin/orders", icon: ShoppingBag },
    { name: t("admin.bookings"), to: "/admin/bookings", icon: Wrench },
    { name: t("admin.users"), to: "/admin/users", icon: Users },
    { name: t("admin.settings"), to: "/admin/settings", icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const SidebarContent = () => (
    <>
      <div className="h-16 flex items-center px-6 border-b border-gray-200 shrink-0">
        <span className="text-xl font-extrabold tracking-tight text-primary">
          {t("admin.adminPanel")}
        </span>
      </div>

      {/* User Info Section */}
      <div className="px-6 py-4 flex items-center gap-3 border-b border-gray-100 shrink-0">
        <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-bold">
          {user?.first_name?.charAt(0) || "A"}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-primary truncate">
            {user?.first_name} {user?.last_name}
          </p>
          <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
        </div>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        <p className="px-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
          Menu
        </p>
        {navigation.map((item) => (
          <NavLink
            key={item.name}
            to={item.to}
            end={item.end}
            onClick={() => setIsMobileMenuOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                isActive
                  ? "bg-primary text-white"
                  : "text-gray-600 hover:bg-gray-100 hover:text-primary"
              }`
            }
          >
            <item.icon className="w-5 h-5 shrink-0" />
            {item.name}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-200 shrink-0">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          {t("auth.logout")}
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans text-primary overflow-hidden">
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden md:flex w-64 bg-white border-r border-gray-200 flex-col fixed inset-y-0 left-0 z-20">
        <SidebarContent />
      </aside>

      {/* MOBILE SIDEBAR (Drawer) */}
      <div
        className={`fixed inset-0 z-50 bg-black/50 transition-opacity duration-300 md:hidden ${
          isMobileMenuOpen ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
        onClick={() => setIsMobileMenuOpen(false)}
      />
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 flex flex-col transform transition-transform duration-300 ease-in-out md:hidden ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Mobile Close Button */}
        <button
          onClick={() => setIsMobileMenuOpen(false)}
          className="absolute top-4 right-4 p-1 rounded-md text-gray-500 hover:text-gray-900 bg-gray-100 hover:bg-gray-200"
        >
          <X className="w-5 h-5" />
        </button>
        <SidebarContent />
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 md:ml-64 flex flex-col min-h-screen max-w-full">
        {/* TOPBAR */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 sm:px-8 sticky top-0 z-10 w-full">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 -ml-2 rounded-md text-gray-600 hover:bg-gray-100 md:hidden"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-sm text-gray-500">
              <span>{t("admin.adminPanel")}</span>
              <span>/</span>
              <span className="font-semibold text-primary capitalize">
                {pathname.split("/").filter(Boolean).pop() === "admin"
                  ? t("admin.dashboard")
                  : pathname.split("/").filter(Boolean).pop()}
              </span>
            </div>
            {/* Mobile simplified breadcrumb */}
            <span className="sm:hidden font-semibold text-primary capitalize text-lg">
              {pathname.split("/").filter(Boolean).pop() === "admin"
                ? t("admin.dashboard")
                : pathname.split("/").filter(Boolean).pop()}
            </span>
          </div>
          <Button size="sm" to="/" className="shrink-0">
            {t("common.view")}
          </Button>
        </header>

        {/* PAGE CONTENT */}
        <div className="flex-1 p-4 sm:p-8 overflow-y-auto w-full overflow-x-hidden">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

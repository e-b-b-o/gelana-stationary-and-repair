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
  ArrowUpRight,
} from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { Button } from "@/components/ui/button";
import { useLanguage } from "../../i18n/LanguageContext";

function SidebarContent({ navigation, user, t, onNavigate, onLogout }) {
  return (
    <>
      <div className="h-16 flex items-center gap-2.5 px-6 border-b border-border shrink-0">
        <span className="h-2.5 w-2.5 rounded-full bg-brand-accent" />
        <span className="text-lg font-bold tracking-tight text-primary">
          {t("admin.adminPanel")}
        </span>
      </div>

      {/* User Info */}
      <div className="px-5 py-4 flex items-center gap-3 border-b border-border bg-secondary/40 shrink-0">
        <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold shrink-0">
          {user?.first_name?.charAt(0) || "A"}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-primary truncate">
            {user?.first_name} {user?.last_name}
          </p>
          <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
        </div>
      </div>

      <nav className="flex-1 px-3.5 py-5 space-y-1 overflow-y-auto">
        {navigation.map((item) => (
          <NavLink
            key={item.name}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                isActive
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:bg-secondary hover:text-primary"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? "text-brand-accent" : ""
                  }`}
                />
                <span>{item.name}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="p-3.5 border-t border-border shrink-0">
        <button
          onClick={onLogout}
          className="flex items-center gap-3 px-3.5 py-2.5 w-full rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>{t("auth.logout")}</span>
        </button>
      </div>
    </>
  );
}

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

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

  const currentSegment = pathname.split("/").filter(Boolean).pop();
  const pageTitle =
    currentSegment === "admin" ? t("admin.dashboard") : currentSegment;

  return (
    <div className="min-h-screen bg-background flex font-sans text-primary overflow-hidden">
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden md:flex w-64 bg-card border-r border-border flex-col fixed inset-y-0 left-0 z-20">
        <SidebarContent
          navigation={navigation}
          user={user}
          t={t}
          onNavigate={() => setIsMobileMenuOpen(false)}
          onLogout={handleLogout}
        />
      </aside>

      {/* MOBILE SIDEBAR (Drawer) */}
      <div
        className={`fixed inset-0 z-50 bg-primary/45 backdrop-blur-xs transition-opacity duration-300 md:hidden ${
          isMobileMenuOpen ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
        onClick={() => setIsMobileMenuOpen(false)}
      />
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-border flex flex-col transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:hidden ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <button
          onClick={() => setIsMobileMenuOpen(false)}
          aria-label={t("common.close")}
          className="absolute top-3.5 right-3.5 p-1.5 rounded-full text-muted-foreground hover:text-primary bg-secondary"
        >
          <X className="w-4 h-4" />
        </button>
        <SidebarContent
          navigation={navigation}
          user={user}
          t={t}
          onNavigate={() => setIsMobileMenuOpen(false)}
          onLogout={handleLogout}
        />
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 md:ml-64 flex flex-col min-h-screen max-w-full">
        <header className="h-16 bg-card/90 backdrop-blur-md border-b border-border flex items-center justify-between px-4 sm:px-8 sticky top-0 z-10 w-full">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label={t("nav.openMenu")}
              className="p-2 -ml-2 rounded-full text-muted-foreground hover:bg-secondary md:hidden"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground">
              <span>{t("admin.adminPanel")}</span>
              <span>/</span>
              <span className="font-bold text-primary capitalize">
                {pageTitle}
              </span>
            </div>
            <span className="sm:hidden font-bold text-primary capitalize text-base">
              {pageTitle}
            </span>
          </div>
          <Button size="sm" variant="outline" to="/" className="shrink-0">
            <span>{t("common.view")}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Button>
        </header>

        <div className="flex-1 p-4 sm:p-8 overflow-y-auto w-full overflow-x-hidden max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

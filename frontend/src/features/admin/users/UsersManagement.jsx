import { useState, useEffect } from "react";
import adminService from "../adminService";
import Spinner from "../../../ui/Spinner";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Search, X } from "lucide-react";
import { useLanguage } from "../../../i18n/LanguageContext";

export default function UsersManagement() {
  const { t } = useLanguage();
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [actionError, setActionError] = useState(null);

  useEffect(() => {
    async function fetchUsers() {
      setIsLoading(true);
      setLoadError(null);
      try {
        const response = await adminService.getUsers(page);
        if (response.status === "success") {
          setUsers(response.data.users);
          setTotalPages(response.data.totalPages);
        }
      } catch {
        setLoadError(t("adminExtra.failedToLoadUsers"));
      } finally {
        setIsLoading(false);
      }
    }

    fetchUsers();
  }, [page, t]);

  async function handleToggleStatus(user) {
    setActionError(null);
    try {
      const response = await adminService.updateUserStatus(
        user.id,
        !user.isActive
      );
      if (response.status === "success") {
        setUsers((prev) =>
          prev.map((u) =>
            u.id === user.id ? { ...u, isActive: response.data.isActive } : u
          )
        );
      }
    } catch {
      setActionError(
        `${t("adminExtra.failedToUpdateStatusOf")} ${user.firstName} ${
          user.lastName
        }`
      );
    }
  }

  const filteredUsers = users.filter((u) =>
    `${u.firstName} ${u.lastName} ${u.email}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-primary">
          {t("adminExtra.customers")}
        </h1>
        <p className="text-sm text-muted-foreground">
          {t("adminExtra.manageUsers")}
        </p>
      </div>

      <div className="bg-card p-3.5 rounded-2xl border border-border shadow-2xs flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder={t("adminExtra.searchCustomers")}
            className="pl-10 rounded-full"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <p className="text-xs text-muted-foreground sm:text-right">
          {t("adminExtra.searchFiltersPage")}
        </p>
      </div>

      {actionError && (
        <Alert variant="destructive">
          <AlertDescription className="flex-1">{actionError}</AlertDescription>
          <button
            onClick={() => setActionError(null)}
            aria-label={t("adminExtra.dismiss")}
            className="shrink-0 hover:opacity-70 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </Alert>
      )}

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Spinner size="lg" />
        </div>
      ) : loadError ? (
        <Alert variant="destructive">
          <AlertDescription>{loadError}</AlertDescription>
        </Alert>
      ) : (
        <div className="bg-card rounded-2xl border border-border shadow-[var(--shadow-editorial)] overflow-hidden">
          <div className="overflow-x-auto">
            <Table className="whitespace-nowrap">
              <TableHeader>
                <TableRow>
                  <TableHead>{t("adminExtra.customer")}</TableHead>
                  <TableHead>{t("adminExtra.email")}</TableHead>
                  <TableHead>{t("adminExtra.role")}</TableHead>
                  <TableHead>{t("adminExtra.totalOrders")}</TableHead>
                  <TableHead>{t("adminExtra.status")}</TableHead>
                  <TableHead>{t("adminExtra.joined")}</TableHead>
                  <TableHead className="text-right">{t("adminExtra.action")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-bold text-primary">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-secondary border border-border flex items-center justify-center text-primary text-xs font-bold shrink-0">
                          {user.firstName.charAt(0)}
                        </div>
                        <span>
                          {user.firstName} {user.lastName}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {user.email}
                    </TableCell>
                    <TableCell>
                      <Badge variant={user.role === "ADMIN" ? "accent" : "secondary"}>
                        {user.role}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-semibold text-muted-foreground tabular-nums">
                      {user.orderCount}
                    </TableCell>
                    <TableCell>
                      <Badge variant={user.isActive ? "success" : "destructive"}>
                        {user.isActive
                          ? t("adminExtra.active")
                          : t("adminExtra.inactive")}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <button
                        onClick={() => handleToggleStatus(user)}
                        className={`text-xs font-semibold border rounded-full px-3 py-1 transition-colors cursor-pointer ${
                          user.isActive
                            ? "text-red-600 border-red-200 hover:bg-red-50"
                            : "text-emerald-700 border-emerald-200 hover:bg-emerald-50"
                        }`}
                      >
                        {user.isActive
                          ? t("adminExtra.deactivate")
                          : t("adminExtra.activate")}
                      </button>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredUsers.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan="7"
                      className="px-6 py-10 text-center text-muted-foreground"
                    >
                      {t("adminExtra.noCustomersFound")}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-border">
              <Button
                variant="minimal"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                {t("adminExtra.previous")}
              </Button>
              <span className="text-sm text-muted-foreground">
                {t("adminExtra.page")} {page} {t("adminExtra.of")} {totalPages}
              </span>
              <Button
                variant="minimal"
                size="sm"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                {t("adminExtra.next")}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

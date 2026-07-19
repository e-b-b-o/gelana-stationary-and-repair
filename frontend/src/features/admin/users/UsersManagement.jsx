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

export default function UsersManagement() {
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  // loadError replaces the table; actionError shows above it (dismissible)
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
        setLoadError("Failed to load users");
      } finally {
        setIsLoading(false);
      }
    }

    fetchUsers();
  }, [page]);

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
        `Failed to update status of ${user.firstName} ${user.lastName}`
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
        <h1 className="text-2xl font-extrabold text-primary">Customers</h1>
        <p className="text-muted-foreground">Manage your user accounts.</p>
      </div>

      {/* FILTER & SEARCH */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:w-96">
          <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <Input
            type="text"
            placeholder="Search customers..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <p className="text-xs text-muted-foreground sm:text-right">
          Search filters the current page only.
        </p>
      </div>

      {/* ACTION ERROR (dismissible, table stays visible) */}
      {actionError && (
        <Alert variant="destructive">
          <AlertDescription className="flex-1">{actionError}</AlertDescription>
          <button
            onClick={() => setActionError(null)}
            aria-label="Dismiss"
            className="shrink-0 hover:opacity-70"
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
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <Table className="whitespace-nowrap">
            <TableHeader className="bg-gray-50 border-b border-gray-200">
              <TableRow>
                <TableHead className="px-6 py-4">Customer</TableHead>
                <TableHead className="px-6 py-4">Email</TableHead>
                <TableHead className="px-6 py-4">Role</TableHead>
                <TableHead className="px-6 py-4">Total Orders</TableHead>
                <TableHead className="px-6 py-4">Status</TableHead>
                <TableHead className="px-6 py-4">Joined</TableHead>
                <TableHead className="px-6 py-4 text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-gray-100">
              {filteredUsers.map((user) => (
                <TableRow key={user.id} className="hover:bg-gray-50">
                  <TableCell className="px-6 py-4 font-bold text-primary">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 text-xs">
                        {user.firstName.charAt(0)}
                      </div>
                      {user.firstName} {user.lastName}
                    </div>
                  </TableCell>
                  <TableCell className="px-6 py-4 text-gray-600">{user.email}</TableCell>
                  <TableCell className="px-6 py-4">
                    <Badge variant={user.role === "ADMIN" ? "default" : "info"}>
                      {user.role}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-6 py-4 font-semibold text-gray-600">{user.orderCount}</TableCell>
                  <TableCell className="px-6 py-4">
                    <Badge variant={user.isActive ? "success" : "destructive"}>
                      {user.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-6 py-4 text-gray-500">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleToggleStatus(user)}
                      className={`text-xs font-semibold border rounded-lg px-3 py-1.5 transition-colors ${
                        user.isActive
                          ? "text-red-600 border-red-200 hover:border-red-400"
                          : "text-green-600 border-green-200 hover:border-green-400"
                      }`}
                    >
                      {user.isActive ? "Deactivate" : "Activate"}
                    </button>
                  </TableCell>
                </TableRow>
              ))}
              {filteredUsers.length === 0 && (
                <TableRow>
                  <TableCell colSpan="7" className="px-6 py-8 text-center text-gray-500">
                    No customers found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          </div>

          {/* PAGINATION */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
              <Button
                variant="minimal"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="minimal"
                size="sm"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

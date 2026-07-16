import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import Spinner from "../../ui/Spinner";

export default function AdminRoute({ children }) {
  const { user, isAuthenticated, loading } = useAuth();

  // Wait for the initial /auth/me check so a hard refresh on /admin
  // doesn't bounce an authenticated admin to /login.
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== "ADMIN") {
    return <Navigate to="/" replace />;
  }

  return children ? children : <Outlet />;
}

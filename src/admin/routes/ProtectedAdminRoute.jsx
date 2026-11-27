import { Navigate } from "react-router-dom";

export default function ProtectedAdminRoute({
  children,
  guestOnly = false,
}) {
  const token = localStorage.getItem("adminToken");

  if (guestOnly && token) {
    return <Navigate to="/admin" replace />;
  }

  if (!guestOnly && !token) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}
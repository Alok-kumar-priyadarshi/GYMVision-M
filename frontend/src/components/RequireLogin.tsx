import { Navigate, Outlet } from "react-router";

import { getToken } from "../api/login";

export function RequireLogin() {
  return getToken() ? <Outlet /> : <Navigate to="/login" replace />;
}

import { Navigate, Outlet, useLocation } from "react-router-dom"

import { LoadingScreen } from "@/components/shared/LoadingScreen"
import { useAuth } from "@/hooks/useAuth"

export function ProtectedRoute() {
  const { loading, user } = useAuth()
  const location = useLocation()

  if (loading) {
    return <LoadingScreen />
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}

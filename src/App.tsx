import { Navigate, Route, Routes } from "react-router-dom"

import { AppLayout } from "@/components/layout/AppLayout"
import { AuthLayout } from "@/components/layout/AuthLayout"
import { Toaster } from "@/components/ui/sonner"
import { ProtectedRoute } from "@/routes/ProtectedRoute"
import { ForgotPasswordPage } from "@/pages/auth/ForgotPasswordPage"
import { LoginPage } from "@/pages/auth/LoginPage"
import { RegisterPage } from "@/pages/auth/RegisterPage"
import { ResetPasswordPage } from "@/pages/auth/ResetPasswordPage"
import { AppHomePage } from "@/pages/app/AppHomePage"
import { CrmPage } from "@/pages/app/CrmPage"
import { DocumentsPage } from "@/pages/app/DocumentsPage"
import { ContactPage } from "@/pages/public/ContactPage"

export function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Navigate to="/app" replace />} />
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
        </Route>
        <Route path="/contact" element={<ContactPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/app" element={<AppLayout />}>
            <Route index element={<AppHomePage />} />
            <Route path="crm" element={<CrmPage />} />
            <Route path="documents" element={<DocumentsPage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/app" replace />} />
      </Routes>
      <Toaster richColors />
    </>
  )
}

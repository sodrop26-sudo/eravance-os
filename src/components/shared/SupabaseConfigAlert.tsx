import { AlertTriangleIcon } from "lucide-react"

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"
import { useAuth } from "@/hooks/useAuth"

export function SupabaseConfigAlert() {
  const { isConfigured } = useAuth()

  if (isConfigured) {
    return null
  }

  return (
    <Alert variant="destructive">
      <AlertTriangleIcon />
      <AlertTitle>Configuration Supabase manquante</AlertTitle>
      <AlertDescription>
        Copiez `.env.example` vers `.env`, puis renseignez
        `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`.
      </AlertDescription>
    </Alert>
  )
}

import { useEffect, useState } from "react"

import { useAuth } from "@/hooks/useAuth"
import { supabase } from "@/services/supabaseClient"

export type CurrentOrganization = {
  id: string
  name: string
}

type OrganizationMembershipRow = {
  organization_id?: string
  organizations?: { name?: string } | { name?: string }[] | null
} | null

type EnsureOrganizationRow = {
  organization_id?: string
  organization_name?: string
}

function mapMembershipRow(
  row: OrganizationMembershipRow
): CurrentOrganization | null {
  const organizationRecord = row?.organizations
  const organizationName = Array.isArray(organizationRecord)
    ? organizationRecord[0]?.name
    : organizationRecord?.name

  return row?.organization_id
    ? {
        id: row.organization_id,
        name: organizationName || "ERAVANCE",
      }
    : null
}

async function fetchCurrentOrganization(userId: string) {
  if (!supabase) {
    return null
  }

  const { data, error } = await supabase
    .from("organization_users")
    .select("organization_id, organizations(name)")
    .eq("user_id", userId)
    .limit(1)
    .maybeSingle()

  if (error) {
    throw error
  }

  return mapMembershipRow(data as OrganizationMembershipRow)
}

async function ensureDefaultOrganization() {
  if (!supabase) {
    return null
  }

  const { data, error } = await supabase
    .rpc("ensure_default_organization_for_current_user")
    .maybeSingle()

  if (error) {
    throw error
  }

  const row = data as EnsureOrganizationRow | null

  return row?.organization_id
    ? {
        id: row.organization_id,
        name: row.organization_name || "ERAVANCE",
      }
    : null
}

export function useCurrentOrganization() {
  const { user } = useAuth()
  const [organization, setOrganization] =
    useState<CurrentOrganization | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true

    async function loadOrganization() {
      if (!user || !supabase) {
        setOrganization(null)
        setLoading(false)
        return
      }

      setLoading(true)
      setError(null)

      try {
        const existingOrganization = await fetchCurrentOrganization(user.id)

        if (!isMounted) {
          return
        }

        if (existingOrganization) {
          setOrganization(existingOrganization)
          setLoading(false)
          return
        }

        await ensureDefaultOrganization()
        const reloadedOrganization = await fetchCurrentOrganization(user.id)

        if (!isMounted) {
          return
        }

        setOrganization(reloadedOrganization)
        setLoading(false)
      } catch (requestError) {
        if (!isMounted) {
          return
        }

        setError(
          requestError instanceof Error
            ? requestError.message
            : "Impossible de charger l'organisation."
        )
        setOrganization(null)
        setLoading(false)
      }
    }

    loadOrganization()

    return () => {
      isMounted = false
    }
  }, [user])

  return { organization, loading, error }
}

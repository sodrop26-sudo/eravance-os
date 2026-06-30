import {
  CircleDotIcon,
  FileTextIcon,
  InboxIcon,
  SparklesIcon,
  TrendingUpIcon,
  UserCheckIcon,
  UsersRoundIcon,
} from "lucide-react"
import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { useCurrentOrganization } from "@/hooks/useCurrentOrganization"
import { supabase } from "@/services/supabaseClient"
import type { CompanyStatus } from "@/types/company"

const recentActivity = [
  {
    title: "Nouveau prospect ajoute",
    detail: "Atelier Nova a rejoint le pipeline commercial.",
    time: "Il y a 12 min",
    icon: UsersRoundIcon,
  },
  {
    title: "Document envoye",
    detail: "Proposition commerciale transmise a Maison Valen.",
    time: "Il y a 1 h",
    icon: FileTextIcon,
  },
  {
    title: "Demande de contact recue",
    detail: "Une demande entrante attend qualification.",
    time: "Aujourd'hui",
    icon: InboxIcon,
  },
]

async function countCompaniesByStatus(
  organizationId: string,
  status: CompanyStatus
) {
  if (!supabase) {
    return 0
  }

  const { count, error } = await supabase
    .from("companies")
    .select("id", { count: "exact", head: true })
    .eq("organization_id", organizationId)
    .eq("status", status)

  if (error) {
    throw error
  }

  return count || 0
}

async function countDocuments(organizationId: string) {
  if (!supabase) {
    return 0
  }

  const { count, error } = await supabase
    .from("documents")
    .select("id", { count: "exact", head: true })
    .eq("organization_id", organizationId)

  if (error) {
    throw error
  }

  return count || 0
}

export function AppHomePage() {
  const { organization } = useCurrentOrganization()
  const [prospectsCount, setProspectsCount] = useState(0)
  const [clientsCount, setClientsCount] = useState(0)
  const [documentsCount, setDocumentsCount] = useState(0)
  const [loadingCounts, setLoadingCounts] = useState(true)

  const loadCounts = useCallback(async () => {
    if (!organization) {
      setProspectsCount(0)
      setClientsCount(0)
      setDocumentsCount(0)
      setLoadingCounts(false)
      return
    }

    setLoadingCounts(true)
    try {
      const [prospects, clients, documents] = await Promise.all([
        countCompaniesByStatus(organization.id, "prospect"),
        countCompaniesByStatus(organization.id, "client"),
        countDocuments(organization.id),
      ])

      setProspectsCount(prospects)
      setClientsCount(clients)
      setDocumentsCount(documents)
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Impossible de charger les compteurs CRM."
      )
    } finally {
      setLoadingCounts(false)
    }
  }, [organization])

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      loadCounts()
    }, 0)

    return () => window.clearTimeout(timeout)
  }, [loadCounts])

  const kpis = [
    {
      label: "Prospects",
      value: loadingCounts ? "..." : String(prospectsCount),
      helper: "Depuis Supabase",
      icon: UsersRoundIcon,
      iconClassName: "bg-primary/10 text-primary",
    },
    {
      label: "Clients",
      value: loadingCounts ? "..." : String(clientsCount),
      helper: "Depuis Supabase",
      icon: UserCheckIcon,
      iconClassName: "bg-accent/20 text-accent-foreground",
    },
    {
      label: "Documents",
      value: loadingCounts ? "..." : String(documentsCount),
      helper: "Depuis Supabase",
      icon: FileTextIcon,
      iconClassName: "bg-secondary text-secondary-foreground",
    },
    {
      label: "Demandes",
      value: "0",
      helper: "Module non developpe",
      icon: InboxIcon,
      iconClassName: "bg-muted text-muted-foreground",
    },
  ]

  return (
    <div className="flex flex-col gap-8">
      <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-center">
          <div className="flex max-w-3xl flex-col gap-5">
            <Badge variant="secondary" className="w-fit rounded-full px-3 py-1">
              <SparklesIcon />
              ERAVANCE OS
            </Badge>
            <div className="flex flex-col gap-2">
              <h1 className="max-w-2xl text-4xl font-semibold tracking-tight md:text-5xl">
                Bienvenue sur ERAVANCE OS
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
                Centralisez vos prospects, vos documents et votre activité
                depuis une interface unique.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className="rounded-full px-3 py-1">
                CRM connecte
              </Badge>
              <Badge variant="outline" className="rounded-full px-3 py-1">
                Documents centralises
              </Badge>
              <Badge variant="outline" className="rounded-full px-3 py-1">
                Donnees synchronisees
              </Badge>
            </div>
          </div>
          <div className="hidden rounded-2xl border bg-secondary/40 p-5 lg:flex lg:flex-col lg:gap-4">
            <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <CircleDotIcon className="size-6" />
            </div>
            <div className="flex flex-col gap-1">
              <p className="text-sm font-semibold">Workspace premium</p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Une base simple pour piloter clients, fichiers et activite.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <Card
            key={kpi.label}
            className="transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
          >
            <CardHeader className="flex flex-row items-start justify-between gap-3 pb-3">
              <div className="flex flex-col gap-1">
                <CardDescription className="font-medium">
                  {kpi.label}
                </CardDescription>
                <CardTitle className="text-4xl tracking-tight">
                  {kpi.value}
                </CardTitle>
              </div>
              <div
                className={`flex size-11 items-center justify-center rounded-lg ${kpi.iconClassName}`}
              >
                <kpi.icon className="size-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <TrendingUpIcon className="size-4" />
                <span>{kpi.helper}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(360px,0.65fr)]">
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Activite recente</CardTitle>
            <CardDescription>
              Les derniers signaux importants de votre espace de travail.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-1">
            {recentActivity.map((activity, index) => (
              <div key={activity.title} className="relative flex gap-4 py-3">
                <div className="flex flex-col items-center">
                  <div className="flex size-9 items-center justify-center rounded-full border bg-background shadow-sm">
                    <activity.icon className="size-4 text-primary" />
                  </div>
                  {index < recentActivity.length - 1 && (
                    <div className="mt-2 h-full min-h-8 w-px bg-border" />
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-2 rounded-lg bg-secondary/40 p-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 flex-col gap-1">
                    <p className="font-medium">{activity.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {activity.detail}
                    </p>
                  </div>
                  <Badge variant="outline" className="w-fit">
                    {activity.time}
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="overflow-hidden shadow-sm">
          <CardHeader>
            <div className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <CircleDotIcon className="size-5" />
            </div>
            <CardTitle>Bienvenue sur ERAVANCE OS</CardTitle>
            <CardDescription>
              Votre socle SaaS est pret pour les prochaines phases.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <p className="text-sm text-muted-foreground">
              Le dashboard centralise les indicateurs essentiels sans activer
              encore les modules CRM, Documents ou Parametres.
            </p>
            <Separator />
            <div className="flex flex-col gap-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">CRM</span>
                <Badge variant="secondary" className="rounded-full">
                  Actif
                </Badge>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Documents</span>
                <Badge variant="secondary" className="rounded-full">
                  Actif
                </Badge>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Parametres</span>
                <Badge variant="secondary" className="rounded-full">
                  Bientot
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

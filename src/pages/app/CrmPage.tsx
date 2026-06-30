import {
  Building2Icon,
  EditIcon,
  PlusIcon,
  SearchIcon,
  SparklesIcon,
  Trash2Icon,
} from "lucide-react"
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react"
import { toast } from "sonner"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { useCurrentOrganization } from "@/hooks/useCurrentOrganization"
import { supabase } from "@/services/supabaseClient"
import type {
  Company,
  CompanyFormValues,
  CompanyStatus,
} from "@/types/company"

const emptyForm: CompanyFormValues = {
  company_name: "",
  contact_name: "",
  email: "",
  phone: "",
  industry: "",
  status: "prospect",
  notes: "",
}

const statusLabels: Record<CompanyStatus, string> = {
  prospect: "Prospect",
  client: "Client",
  perdu: "Perdu",
}

function toFormValues(company: Company): CompanyFormValues {
  return {
    company_name: company.company_name,
    contact_name: company.contact_name || "",
    email: company.email || "",
    phone: company.phone || "",
    industry: company.industry || "",
    status: company.status,
    notes: company.notes || "",
  }
}

function emptyToNull(value: string) {
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

function buildCompanyPayload(
  values: CompanyFormValues,
  organizationId: string
) {
  return {
    organization_id: organizationId,
    company_name: values.company_name.trim(),
    contact_name: emptyToNull(values.contact_name),
    email: emptyToNull(values.email),
    phone: emptyToNull(values.phone),
    industry: emptyToNull(values.industry),
    status: values.status,
    notes: emptyToNull(values.notes),
  }
}

function getStatusVariant(status: CompanyStatus) {
  if (status === "client") {
    return "default"
  }

  if (status === "perdu") {
    return "outline"
  }

  return "secondary"
}

export function CrmPage() {
  const { organization, loading: organizationLoading } =
    useCurrentOrganization()
  const [companies, setCompanies] = useState<Company[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingCompany, setEditingCompany] = useState<Company | null>(null)
  const [companyToDelete, setCompanyToDelete] = useState<Company | null>(null)
  const [formValues, setFormValues] = useState<CompanyFormValues>(emptyForm)
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const loadCompanies = useCallback(async () => {
    if (!organization || !supabase) {
      setCompanies([])
      setLoading(false)
      return
    }

    setLoading(true)
    const { data, error } = await supabase
      .from("companies")
      .select("*")
      .eq("organization_id", organization.id)
      .order("created_at", { ascending: false })

    if (error) {
      toast.error(error.message)
      setCompanies([])
    } else {
      setCompanies((data || []) as Company[])
    }

    setLoading(false)
  }, [organization])

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      loadCompanies()
    }, 0)

    return () => window.clearTimeout(timeout)
  }, [loadCompanies])

  const filteredCompanies = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()

    if (!normalizedSearch) {
      return companies
    }

    return companies.filter((company) =>
      [
        company.company_name,
        company.contact_name,
        company.email,
        company.phone,
        company.industry,
        statusLabels[company.status],
      ]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(normalizedSearch)
        )
    )
  }, [companies, search])

  function openCreateDialog() {
    setEditingCompany(null)
    setFormValues(emptyForm)
    setFormError(null)
    setDialogOpen(true)
  }

  function openEditDialog(company: Company) {
    setEditingCompany(company)
    setFormValues(toFormValues(company))
    setFormError(null)
    setDialogOpen(true)
  }

  function updateFormValue(
    field: keyof CompanyFormValues,
    value: CompanyFormValues[keyof CompanyFormValues]
  ) {
    setFormValues((current) => ({
      ...current,
      [field]: value,
    }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!organization || !supabase) {
      setFormError("Organisation introuvable.")
      return
    }

    if (!formValues.company_name.trim()) {
      setFormError("Le nom de l'entreprise est requis.")
      return
    }

    setSubmitting(true)
    setFormError(null)

    const payload = buildCompanyPayload(formValues, organization.id)
    const request = editingCompany
      ? supabase.from("companies").update(payload).eq("id", editingCompany.id)
      : supabase.from("companies").insert(payload)

    const { error } = await request

    if (error) {
      setFormError(error.message)
      setSubmitting(false)
      return
    }

    toast.success(editingCompany ? "Prospect modifie." : "Prospect ajoute.")
    setDialogOpen(false)
    setSubmitting(false)
    loadCompanies()
  }

  async function handleDelete() {
    if (!companyToDelete || !supabase) {
      return
    }

    const { error } = await supabase
      .from("companies")
      .delete()
      .eq("id", companyToDelete.id)

    if (error) {
      toast.error(error.message)
      return
    }

    toast.success("Prospect supprime.")
    setCompanyToDelete(null)
    loadCompanies()
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="rounded-xl border bg-card p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex max-w-3xl flex-col gap-2">
          <Badge variant="secondary" className="w-fit rounded-full px-3">
            <SparklesIcon />
            CRM
          </Badge>
          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
            Entreprises et prospects
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">
            Liste simple des prospects et clients rattaches a votre
            organisation.
          </p>
        </div>
        <Button type="button" onClick={openCreateDialog} className="shadow-sm">
          <PlusIcon data-icon="inline-start" />
          Ajouter un prospect
        </Button>
        </div>
      </div>

      <Card className="shadow-sm">
        <CardHeader>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex flex-col gap-1">
              <CardTitle>Pipeline commercial</CardTitle>
              <CardDescription>
                {organization?.name || "Organisation"} ·{" "}
                {filteredCompanies.length} resultat
                {filteredCompanies.length > 1 ? "s" : ""}
              </CardDescription>
            </div>
            <div className="relative w-full lg:w-80">
              <SearchIcon className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
              <Input
                className="pl-9"
                placeholder="Rechercher..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {organizationLoading || loading ? (
            <div className="flex min-h-40 items-center justify-center rounded-lg border bg-secondary/30 text-sm text-muted-foreground">
              Chargement du CRM...
            </div>
          ) : filteredCompanies.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-xl border bg-secondary/30 p-6 text-center">
              <div className="flex size-14 items-center justify-center rounded-full border bg-background shadow-sm">
                <Building2Icon className="size-7 text-primary" />
              </div>
              <div className="flex max-w-sm flex-col gap-1">
                <p className="text-lg font-semibold">
                  Aucune entreprise trouvee
                </p>
                <p className="text-sm text-muted-foreground">
                  Ajoutez un premier prospect pour alimenter votre pipeline.
                </p>
              </div>
              <p className="text-xs text-muted-foreground">
                CRM pret a recevoir vos premieres opportunites.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Entreprise</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Telephone</TableHead>
                  <TableHead>Secteur</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCompanies.map((company) => (
                  <TableRow key={company.id}>
                    <TableCell className="font-medium">
                      {company.company_name}
                    </TableCell>
                    <TableCell>{company.contact_name || "-"}</TableCell>
                    <TableCell>{company.email || "-"}</TableCell>
                    <TableCell>{company.phone || "-"}</TableCell>
                    <TableCell>{company.industry || "-"}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusVariant(company.status)}>
                        {statusLabels[company.status]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => openEditDialog(company)}
                        >
                          <EditIcon />
                          <span className="sr-only">Modifier</span>
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => setCompanyToDelete(company)}
                        >
                          <Trash2Icon />
                          <span className="sr-only">Supprimer</span>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingCompany ? "Modifier le prospect" : "Ajouter un prospect"}
            </DialogTitle>
            <DialogDescription>
              Renseignez les informations principales de l'entreprise.
            </DialogDescription>
          </DialogHeader>
          <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
            <FieldGroup>
              <div className="grid gap-4 md:grid-cols-2">
                <Field data-invalid={!!formError && !formValues.company_name}>
                  <FieldLabel htmlFor="company_name">Entreprise</FieldLabel>
                  <Input
                    id="company_name"
                    value={formValues.company_name}
                    onChange={(event) =>
                      updateFormValue("company_name", event.target.value)
                    }
                    aria-invalid={!!formError && !formValues.company_name}
                  />
                  <FieldError
                    errors={
                      formError && !formValues.company_name
                        ? [{ message: formError }]
                        : []
                    }
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="contact_name">Contact</FieldLabel>
                  <Input
                    id="contact_name"
                    value={formValues.contact_name}
                    onChange={(event) =>
                      updateFormValue("contact_name", event.target.value)
                    }
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="email">Email</FieldLabel>
                  <Input
                    id="email"
                    type="email"
                    value={formValues.email}
                    onChange={(event) =>
                      updateFormValue("email", event.target.value)
                    }
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="phone">Telephone</FieldLabel>
                  <Input
                    id="phone"
                    value={formValues.phone}
                    onChange={(event) =>
                      updateFormValue("phone", event.target.value)
                    }
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="industry">Secteur</FieldLabel>
                  <Input
                    id="industry"
                    value={formValues.industry}
                    onChange={(event) =>
                      updateFormValue("industry", event.target.value)
                    }
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="status">Statut</FieldLabel>
                  <Select
                    value={formValues.status}
                    onValueChange={(value) =>
                      updateFormValue("status", value as CompanyStatus)
                    }
                  >
                    <SelectTrigger id="status" className="w-full">
                      <SelectValue placeholder="Statut" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="prospect">Prospect</SelectItem>
                        <SelectItem value="client">Client</SelectItem>
                        <SelectItem value="perdu">Perdu</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
              </div>
              <Field>
                <FieldLabel htmlFor="notes">Notes</FieldLabel>
                <Textarea
                  id="notes"
                  value={formValues.notes}
                  onChange={(event) =>
                    updateFormValue("notes", event.target.value)
                  }
                />
              </Field>
              {formError && formValues.company_name && (
                <FieldError errors={[{ message: formError }]} />
              )}
            </FieldGroup>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Annuler
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? "Enregistrement..." : "Enregistrer"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={!!companyToDelete}
        onOpenChange={(open) => !open && setCompanyToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer ce prospect ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action supprimera {companyToDelete?.company_name} du CRM.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleDelete}>
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

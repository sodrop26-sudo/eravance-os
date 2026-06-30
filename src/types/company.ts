export type CompanyStatus = "prospect" | "client" | "perdu"

export type Company = {
  id: string
  organization_id: string
  company_name: string
  contact_name: string | null
  email: string | null
  phone: string | null
  industry: string | null
  status: CompanyStatus
  notes: string | null
  created_at: string
  updated_at: string
}

export type CompanyFormValues = {
  company_name: string
  contact_name: string
  email: string
  phone: string
  industry: string
  status: CompanyStatus
  notes: string
}

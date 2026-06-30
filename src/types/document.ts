export type DocumentRecord = {
  id: string
  organization_id: string
  name: string
  storage_path: string
  mime_type: string | null
  size_bytes: number
  created_by: string | null
  created_at: string
}

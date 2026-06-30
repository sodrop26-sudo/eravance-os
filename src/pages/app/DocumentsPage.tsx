import {
  DownloadIcon,
  FolderOpenIcon,
  SparklesIcon,
  Trash2Icon,
  UploadIcon,
} from "lucide-react"
import {
  useCallback,
  useEffect,
  useState,
  type ChangeEvent,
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
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useAuth } from "@/hooks/useAuth"
import { useCurrentOrganization } from "@/hooks/useCurrentOrganization"
import { supabase } from "@/services/supabaseClient"
import type { DocumentRecord } from "@/types/document"

const DOCUMENTS_BUCKET = "documents"

function formatFileSize(size: number) {
  if (size < 1024) {
    return `${size} o`
  }

  if (size < 1024 * 1024) {
    return `${Math.round(size / 1024)} Ko`
  }

  return `${(size / 1024 / 1024).toFixed(1)} Mo`
}

function sanitizeFileName(fileName: string) {
  return fileName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase()
}

export function DocumentsPage() {
  const { user } = useAuth()
  const { organization, loading: organizationLoading } =
    useCurrentOrganization()
  const [documents, setDocuments] = useState<DocumentRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [documentToDelete, setDocumentToDelete] =
    useState<DocumentRecord | null>(null)

  const loadDocuments = useCallback(async () => {
    if (!organization || !supabase) {
      setDocuments([])
      setLoading(false)
      return
    }

    setLoading(true)
    const { data, error } = await supabase
      .from("documents")
      .select("*")
      .eq("organization_id", organization.id)
      .order("created_at", { ascending: false })

    if (error) {
      toast.error(error.message)
      setDocuments([])
    } else {
      setDocuments((data || []) as DocumentRecord[])
    }

    setLoading(false)
  }, [organization])

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      loadDocuments()
    }, 0)

    return () => window.clearTimeout(timeout)
  }, [loadDocuments])

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    setSelectedFile(event.target.files?.[0] || null)
    setFormError(null)
  }

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!organization || !supabase || !user) {
      setFormError("Organisation introuvable.")
      return
    }

    if (!selectedFile) {
      setFormError("Selectionnez un fichier a uploader.")
      return
    }

    setUploading(true)
    setFormError(null)

    const safeName = sanitizeFileName(selectedFile.name) || "document"
    const storagePath = `${organization.id}/${crypto.randomUUID()}-${safeName}`

    const { error: uploadError } = await supabase.storage
      .from(DOCUMENTS_BUCKET)
      .upload(storagePath, selectedFile, {
        contentType: selectedFile.type || undefined,
        upsert: false,
      })

    if (uploadError) {
      setFormError(uploadError.message)
      setUploading(false)
      return
    }

    const { error: insertError } = await supabase.from("documents").insert({
      organization_id: organization.id,
      name: selectedFile.name,
      storage_path: storagePath,
      mime_type: selectedFile.type || null,
      size_bytes: selectedFile.size,
      created_by: user.id,
    })

    if (insertError) {
      await supabase.storage.from(DOCUMENTS_BUCKET).remove([storagePath])
      setFormError(insertError.message)
      setUploading(false)
      return
    }

    toast.success("Document ajoute.")
    setSelectedFile(null)
    setUploading(false)
    event.currentTarget.reset()
    loadDocuments()
  }

  async function handleDownload(document: DocumentRecord) {
    if (!supabase) {
      return
    }

    const { data, error } = await supabase.storage
      .from(DOCUMENTS_BUCKET)
      .createSignedUrl(document.storage_path, 60)

    if (error) {
      toast.error(error.message)
      return
    }

    window.open(data.signedUrl, "_blank", "noopener,noreferrer")
  }

  async function handleDelete() {
    if (!documentToDelete || !supabase) {
      return
    }

    const { error: storageError } = await supabase.storage
      .from(DOCUMENTS_BUCKET)
      .remove([documentToDelete.storage_path])

    if (storageError) {
      toast.error(storageError.message)
      return
    }

    const { error: deleteError } = await supabase
      .from("documents")
      .delete()
      .eq("id", documentToDelete.id)

    if (deleteError) {
      toast.error(deleteError.message)
      return
    }

    toast.success("Document supprime.")
    setDocumentToDelete(null)
    loadDocuments()
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="rounded-xl border bg-card p-5 shadow-sm sm:p-6">
        <div className="flex max-w-3xl flex-col gap-3">
        <Badge variant="secondary" className="w-fit rounded-full px-3">
          <SparklesIcon />
          Documents
        </Badge>
          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
            Documents
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">
            Uploadez, telechargez et supprimez les fichiers de votre
            organisation.
          </p>
        </div>
      </div>

      <Card className="shadow-sm">
        <CardHeader>
          <div className="flex items-start gap-3">
            <div className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <UploadIcon className="size-5" />
            </div>
            <div className="flex flex-col gap-1">
              <CardTitle>Upload</CardTitle>
          <CardDescription>
            Les fichiers sont stockes dans Supabase Storage et rattaches a{" "}
            {organization?.name || "votre organisation"}.
          </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form className="flex flex-col gap-4" onSubmit={handleUpload}>
            <FieldGroup>
              <Field data-invalid={!!formError}>
                <FieldLabel htmlFor="document">Fichier</FieldLabel>
                <Input
                  id="document"
                  type="file"
                  onChange={handleFileChange}
                  aria-invalid={!!formError}
                  disabled={uploading || organizationLoading}
                />
                <FieldDescription>
                  Bucket Storage attendu : {DOCUMENTS_BUCKET}
                </FieldDescription>
                <FieldError
                  errors={formError ? [{ message: formError }] : []}
                />
              </Field>
            </FieldGroup>
            <div>
              <Button
                type="submit"
                disabled={uploading || organizationLoading}
              >
                <UploadIcon data-icon="inline-start" />
                {uploading ? "Upload..." : "Uploader"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Liste des documents</CardTitle>
          <CardDescription>
            {documents.length} document{documents.length > 1 ? "s" : ""}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {organizationLoading || loading ? (
            <div className="flex min-h-40 items-center justify-center rounded-lg border bg-secondary/30 text-sm text-muted-foreground">
              Chargement des documents...
            </div>
          ) : documents.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-xl border bg-secondary/30 p-6 text-center">
              <div className="flex size-14 items-center justify-center rounded-full border bg-background shadow-sm">
                <FolderOpenIcon className="size-7 text-primary" />
              </div>
              <div className="flex max-w-sm flex-col gap-1">
                <p className="text-lg font-semibold">Aucun document</p>
                <p className="text-sm text-muted-foreground">
                  Uploadez un premier fichier pour alimenter la bibliotheque.
                </p>
              </div>
              <p className="text-xs text-muted-foreground">
                Vos fichiers apparaitront ici avec actions rapides.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nom</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Taille</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {documents.map((document) => (
                  <TableRow key={document.id}>
                    <TableCell className="font-medium">
                      {document.name}
                    </TableCell>
                    <TableCell>{document.mime_type || "-"}</TableCell>
                    <TableCell>
                      {formatFileSize(document.size_bytes)}
                    </TableCell>
                    <TableCell>
                      {new Date(document.created_at).toLocaleDateString(
                        "fr-FR"
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleDownload(document)}
                        >
                          <DownloadIcon />
                          <span className="sr-only">Telecharger</span>
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => setDocumentToDelete(document)}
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

      <AlertDialog
        open={!!documentToDelete}
        onOpenChange={(open) => !open && setDocumentToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer ce document ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action supprimera {documentToDelete?.name} du Storage et de
              la liste Documents.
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

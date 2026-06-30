import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowRightIcon } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { Link, Navigate } from "react-router-dom"
import { toast } from "sonner"
import { z } from "zod"

import { SupabaseConfigAlert } from "@/components/shared/SupabaseConfigAlert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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
import { useAuth } from "@/hooks/useAuth"

const schema = z.object({
  organizationName: z.string().min(2, "Le nom de l'entreprise est requis."),
  email: z.email("Adresse email invalide."),
  password: z
    .string()
    .min(8, "Le mot de passe doit contenir au moins 8 caracteres."),
})

type RegisterFormValues = z.infer<typeof schema>

export function RegisterPage() {
  const { signUp, user, isConfigured } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [confirmationSent, setConfirmationSent] = useState(false)

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      organizationName: "",
      email: "",
      password: "",
    },
  })

  if (user) {
    return <Navigate to="/app" replace />
  }

  async function onSubmit(values: RegisterFormValues) {
    setIsSubmitting(true)
    try {
      const result = await signUp(
        values.email,
        values.password,
        values.organizationName
      )
      if (result.needsEmailConfirmation) {
        setConfirmationSent(true)
        toast.success("Email de confirmation envoye.")
      } else {
        toast.success("Compte cree.")
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "L'inscription a echoue."
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <SupabaseConfigAlert />
      <Card>
        <CardHeader>
          <CardTitle>Creer un compte</CardTitle>
          <CardDescription>
            Votre organisation sera creee automatiquement.
          </CardDescription>
        </CardHeader>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent>
            <FieldGroup>
              <Field data-invalid={!!form.formState.errors.organizationName}>
                <FieldLabel htmlFor="organizationName">
                  Nom de l'entreprise
                </FieldLabel>
                <Input
                  id="organizationName"
                  autoComplete="organization"
                  aria-invalid={!!form.formState.errors.organizationName}
                  {...form.register("organizationName")}
                />
                <FieldError
                  errors={[form.formState.errors.organizationName]}
                />
              </Field>
              <Field data-invalid={!!form.formState.errors.email}>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  aria-invalid={!!form.formState.errors.email}
                  {...form.register("email")}
                />
                <FieldError errors={[form.formState.errors.email]} />
              </Field>
              <Field data-invalid={!!form.formState.errors.password}>
                <FieldLabel htmlFor="password">Mot de passe</FieldLabel>
                <Input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  aria-invalid={!!form.formState.errors.password}
                  {...form.register("password")}
                />
                <FieldError errors={[form.formState.errors.password]} />
              </Field>
              {confirmationSent && (
                <FieldDescription>
                  Verifiez votre boite mail pour confirmer le compte.
                </FieldDescription>
              )}
            </FieldGroup>
          </CardContent>
          <CardFooter className="flex flex-col gap-3 pt-6">
            <Button
              type="submit"
              className="w-full"
              disabled={isSubmitting || !isConfigured}
            >
              {isSubmitting ? "Creation..." : "Creer le compte"}
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
            <Button asChild variant="link">
              <Link to="/login">J'ai deja un compte</Link>
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}

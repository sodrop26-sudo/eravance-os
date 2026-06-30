import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowRightIcon } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { Link } from "react-router-dom"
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
  email: z.email("Adresse email invalide."),
})

type ForgotPasswordFormValues = z.infer<typeof schema>

export function ForgotPasswordPage() {
  const { resetPassword, isConfigured } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [sent, setSent] = useState(false)

  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: "",
    },
  })

  async function onSubmit(values: ForgotPasswordFormValues) {
    setIsSubmitting(true)
    try {
      await resetPassword(values.email)
      setSent(true)
      toast.success("Email de reinitialisation envoye.")
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "L'envoi a echoue."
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
          <CardTitle>Mot de passe oublie</CardTitle>
          <CardDescription>
            Recevez un lien pour reinitialiser votre acces.
          </CardDescription>
        </CardHeader>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent>
            <FieldGroup>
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
              {sent && (
                <FieldDescription>
                  Si un compte existe avec cet email, un lien vient d'etre
                  envoye.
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
              {isSubmitting ? "Envoi..." : "Envoyer le lien"}
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
            <Button asChild variant="link">
              <Link to="/login">Retour a la connexion</Link>
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}

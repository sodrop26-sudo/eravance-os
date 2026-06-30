import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowRightIcon } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom"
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
  password: z.string().min(1, "Le mot de passe est requis."),
})

type LoginFormValues = z.infer<typeof schema>

export function LoginPage() {
  const { signIn, user, isConfigured } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || "/app"

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: "",
      password: "",
    },
  })

  if (user) {
    return <Navigate to="/app" replace />
  }

  async function onSubmit(values: LoginFormValues) {
    setIsSubmitting(true)
    try {
      await signIn(values.email, values.password)
      navigate(from, { replace: true })
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "La connexion a echoue."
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
          <CardTitle>Connexion</CardTitle>
          <CardDescription>
            Accedez a votre espace ERAVANCE OS.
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
                <FieldError
                  errors={[form.formState.errors.email]}
                />
              </Field>
              <Field data-invalid={!!form.formState.errors.password}>
                <FieldLabel htmlFor="password">Mot de passe</FieldLabel>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  aria-invalid={!!form.formState.errors.password}
                  {...form.register("password")}
                />
                <FieldError
                  errors={[form.formState.errors.password]}
                />
              </Field>
              <FieldDescription>
                <Link to="/forgot-password">
                  Mot de passe oublie ?
                </Link>
              </FieldDescription>
            </FieldGroup>
          </CardContent>
          <CardFooter className="flex flex-col gap-3 pt-6">
            <Button
              type="submit"
              className="w-full"
              disabled={isSubmitting || !isConfigured}
            >
              {isSubmitting ? "Connexion..." : "Se connecter"}
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
            <Button asChild variant="link">
              <Link to="/register">Creer un compte</Link>
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}

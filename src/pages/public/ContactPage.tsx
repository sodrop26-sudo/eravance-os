import { Link } from "react-router-dom"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export function ContactPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Contact ERAVANCE</CardTitle>
          <CardDescription>
            Le formulaire public sera developpe dans la phase dediee au contact.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <p className="text-sm text-muted-foreground">
            Phase actuelle : initialisation, authentification et structure SaaS.
          </p>
          <Button asChild>
            <Link to="/login">Acceder a l'application</Link>
          </Button>
        </CardContent>
      </Card>
    </main>
  )
}

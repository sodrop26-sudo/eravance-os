import { Outlet } from "react-router-dom"

export function AuthLayout() {
  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-[0.92fr_1.08fr]">
      <section className="hidden border-r bg-primary text-primary-foreground lg:flex">
        <div className="flex min-h-screen w-full flex-col justify-between p-10">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-md bg-primary-foreground/12 ring-1 ring-primary-foreground/25" />
            <span className="text-sm font-semibold tracking-wide">
              ERAVANCE OS
            </span>
          </div>

          <div className="flex max-w-md flex-col gap-5">
            <p className="text-sm uppercase tracking-[0.24em] text-primary-foreground/65">
              SaaS multi-tenant
            </p>
            <h1 className="text-4xl font-semibold leading-tight">
              Le socle operationnel pour structurer une PME avant
              l'automatisation.
            </h1>
            <p className="text-base leading-7 text-primary-foreground/72">
              Authentification, organisation et architecture claire pour
              construire progressivement CRM, documents et automatisations.
            </p>
          </div>

          <p className="text-xs text-primary-foreground/55">
            Phase 0 + Phase 1 du MVP ERAVANCE OS
          </p>
        </div>
      </section>

      <section className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-6">
        <Outlet />
      </section>
    </main>
  )
}

export function LoadingScreen() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="size-10 rounded-md border border-primary/30 bg-primary/10" />
        <p className="text-sm text-muted-foreground">Chargement...</p>
      </div>
    </main>
  )
}

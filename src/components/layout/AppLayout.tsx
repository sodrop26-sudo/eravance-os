import {
  BellIcon,
  ChevronDownIcon,
  FileTextIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MenuIcon,
  SettingsIcon,
  ShieldCheckIcon,
  UserRoundIcon,
  UsersRoundIcon,
} from "lucide-react"
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom"
import { toast } from "sonner"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useAuth } from "@/hooks/useAuth"
import { cn } from "@/lib/utils"

const navigation = [
  { label: "Dashboard", to: "/app", icon: LayoutDashboardIcon },
  { label: "CRM", to: "/app/crm", icon: UsersRoundIcon },
  {
    label: "Documents",
    to: "/app/documents",
    icon: FileTextIcon,
  },
  {
    label: "Parametres",
    to: "/app/settings",
    icon: SettingsIcon,
    disabled: true,
  },
]

function getInitials(email?: string) {
  if (!email) {
    return "EO"
  }

  return email.slice(0, 2).toUpperCase()
}

export function AppLayout() {
  const { signOut, user } = useAuth()
  const navigate = useNavigate()
  const initials = getInitials(user?.email)
  const organizationName =
    typeof user?.user_metadata.organization_name === "string"
      ? user.user_metadata.organization_name
      : "ERAVANCE"

  async function handleSignOut() {
    try {
      await signOut()
      navigate("/login", { replace: true })
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "La deconnexion a echoue."
      )
    }
  }

  const sidebarContent = (
    <>
      <div className="flex flex-col items-center gap-3 px-6 py-7 text-center">
        <div className="flex h-[90px] w-full items-center justify-center">
          <img
            src="/logo-eravance.jpeg"
            alt="ERAVANCE"
            className="max-h-[90px] w-full object-contain"
          />
        </div>
        <span className="text-lg font-semibold tracking-tight text-white">
          ERAVANCE OS
        </span>
      </div>
      <Separator className="bg-white/10" />
      <nav className="flex flex-1 flex-col gap-2 p-4">
        {navigation.map((item) =>
          item.disabled ? (
            <span
              key={item.to}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/45"
            >
              <item.icon className="size-4" />
              {item.label}
              <Badge className="ml-auto border-white/10 bg-white/10 text-white/70">
                Bientot
              </Badge>
            </span>
          ) : (
            <NavLink
              key={item.to}
              to={item.to}
              end
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/70 transition-all hover:bg-[#12345f] hover:text-white",
                  isActive &&
                    "bg-[#1d4f86] text-white shadow-sm ring-1 ring-[#74b7ff]/25"
                )
              }
            >
              <item.icon className="size-4" />
              {item.label}
            </NavLink>
          )
        )}
      </nav>
      <div className="p-4">
        <div className="rounded-lg border border-white/10 bg-white/10 p-4 shadow-sm">
          <div className="flex items-center gap-2">
            <ShieldCheckIcon className="size-4 text-white" />
            <p className="text-xs font-semibold text-white">Dashboard</p>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-white/60">
            Vue centrale de pilotage pour votre organisation.
          </p>
        </div>
      </div>
    </>
  )

  const mobileSidebarContent = (
    <>
      <SheetHeader className="sr-only">
        <SheetTitle>Navigation ERAVANCE OS</SheetTitle>
        <SheetDescription>Acces au dashboard et aux modules.</SheetDescription>
      </SheetHeader>
      <div className="flex flex-col items-center gap-3 px-6 py-7 text-center">
        <div className="flex h-[90px] w-full items-center justify-center">
          <img
            src="/logo-eravance.jpeg"
            alt="ERAVANCE"
            className="max-h-[90px] w-full object-contain"
          />
        </div>
        <span className="text-lg font-semibold tracking-tight text-white">
          ERAVANCE OS
        </span>
      </div>
      <Separator className="bg-white/10" />
      <nav className="flex flex-col gap-2 p-4">
        {navigation.map((item) =>
          item.disabled ? (
            <span
              key={item.to}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/45"
            >
              <item.icon className="size-4" />
              {item.label}
              <Badge className="ml-auto border-white/10 bg-white/10 text-white/70">
                Bientot
              </Badge>
            </span>
          ) : (
            <SheetClose key={item.to} asChild>
              <NavLink
                to={item.to}
                end
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/70 transition-all hover:bg-[#12345f] hover:text-white",
                    isActive &&
                      "bg-[#1d4f86] text-white shadow-sm ring-1 ring-[#74b7ff]/25"
                  )
                }
              >
                <item.icon className="size-4" />
                {item.label}
              </NavLink>
            </SheetClose>
          )
        )}
      </nav>
    </>
  )

  const userMenu = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="gap-2 rounded-full px-2 pr-3">
          <Avatar size="sm">
            <AvatarFallback className="bg-primary text-primary-foreground">
              {initials}
            </AvatarFallback>
          </Avatar>
          <span className="hidden max-w-40 truncate sm:inline">
            {user?.email}
          </span>
          <ChevronDownIcon data-icon="inline-end" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel>
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarFallback className="bg-primary text-primary-foreground">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-col gap-1">
              <span className="truncate">Compte utilisateur</span>
              <span className="truncate text-xs font-normal text-muted-foreground">
                {user?.email}
              </span>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem disabled>
            <UserRoundIcon />
            Profil
          </DropdownMenuItem>
          <DropdownMenuItem disabled>
            <SettingsIcon />
            Parametres
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSignOut}>
          <LogOutIcon />
          Se deconnecter
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 hidden w-72 border-r border-white/10 bg-linear-to-b from-[#07172f] via-[#0b2140] to-[#06101f] lg:flex lg:flex-col">
        {sidebarContent}
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 flex min-h-20 items-center justify-between gap-4 border-b bg-background/90 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="rounded-full lg:hidden">
                  <MenuIcon />
                  <span className="sr-only">Ouvrir la navigation</span>
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="w-72 border-white/10 bg-linear-to-b from-[#07172f] via-[#0b2140] to-[#06101f] p-0"
                showCloseButton
              >
                {mobileSidebarContent}
              </SheetContent>
            </Sheet>
            <Link to="/app" className="text-sm font-semibold lg:hidden">
              ERAVANCE OS
            </Link>
            <div className="hidden flex-col lg:flex">
              <span className="text-xl font-semibold tracking-tight">
                Bienvenue, Sofian 👋
              </span>
              <span className="text-sm text-muted-foreground">
                Voici un aperçu de votre activité aujourd'hui.
              </span>
            </div>
          </div>
          <div className="flex min-w-0 items-center gap-2">
            <Badge variant="secondary" className="hidden rounded-full px-3 py-1 sm:inline-flex">
              Organisation
            </Badge>
            <Select defaultValue="default-organization">
              <SelectTrigger
                size="sm"
                className="hidden w-44 rounded-full bg-card sm:flex md:w-56"
                aria-label="Organisation active"
              >
                <SelectValue placeholder="Organisation" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Organisation</SelectLabel>
                  <SelectItem value="default-organization">
                    {organizationName}
                  </SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon" className="rounded-full">
              <BellIcon />
              <span className="sr-only">Notifications</span>
            </Button>
            {userMenu}
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

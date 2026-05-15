import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  SidebarProvider,
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
  SidebarInset,
} from '@/components/ui/sidebar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import {
  Users,
  CheckSquare,
  Target,
  UsersRound,
  Settings,
  LogOut,
  User,
  HeartPulse,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/hooks/use-auth'
import { NotificacoesPanel } from '@/components/NotificacoesPanel'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

const allNavigation = [
  {
    name: 'Cadastros',
    href: '/cadastros',
    icon: Users,
    roles: ['Admin', 'Gestor', 'RH'],
    features: ['setores', 'colaboradores', 'descritivos', 'estrutura'],
  },
  {
    name: 'Avaliações',
    href: '/avaliacoes',
    icon: CheckSquare,
    roles: ['Admin', 'Gestor', 'RH', 'Colaborador'],
    features: ['avaliacoes'],
  },
  {
    name: 'PDI',
    href: '/pdi',
    icon: Target,
    roles: ['Admin', 'Gestor', 'RH', 'Colaborador'],
    features: ['pdi'],
  },
  {
    name: 'PDC',
    href: '/pdc',
    icon: UsersRound,
    roles: ['Admin', 'Gestor', 'RH', 'Colaborador'],
    features: ['pdc'],
  },
  {
    name: 'Configurações',
    href: '/configuracoes',
    icon: Settings,
    roles: ['Admin', 'Gestor', 'RH'],
  },
]

export default function Layout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { profile, permissions, signOut } = useAuth()

  const handleLogout = async () => {
    await signOut()
    navigate('/login')
  }

  const navigation = allNavigation.filter((item) => {
    if (!profile) return false
    const isAdmin = profile.role === 'Admin'

    if (isAdmin) return true

    if (item.roles && !item.roles.includes(profile.role)) return false

    if (item.features && item.features.length > 0) {
      const hasFeature = item.features.some((f) => permissions[f])
      if (!hasFeature) return false
    }

    return true
  })

  const currentRouteName =
    navigation.find((item) => location.pathname.startsWith(item.href))?.name ||
    (location.pathname === '/notificacoes'
      ? 'Notificações'
      : location.pathname.startsWith('/configuracoes')
        ? 'Configurações'
        : 'Dashboard')

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <Sidebar variant="inset">
          <SidebarHeader className="h-16 flex items-center justify-center border-b px-4">
            <Link to="/" className="flex items-center gap-2 font-bold text-sm text-[#ea5543]">
              <HeartPulse className="h-6 w-6 shrink-0" />
              <span className="leading-tight">Plano de Desenvolvimento Individual</span>
            </Link>
          </SidebarHeader>
          <SidebarContent className="px-2 py-4">
            <SidebarMenu>
              {navigation.map((item) => {
                const isActive = location.pathname.startsWith(item.href)
                return (
                  <SidebarMenuItem key={item.name}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      className={cn(
                        'transition-colors duration-200',
                        isActive
                          ? 'bg-[#ea5543]/10 text-[#ea5543] border-l-4 border-[#ea5543] rounded-l-none font-medium'
                          : 'hover:bg-accent/50 text-muted-foreground hover:text-foreground',
                      )}
                    >
                      <Link to={item.href}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.name}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter className="p-6 flex items-center justify-center group-data-[collapsible=icon]:hidden mt-auto">
            <svg
              viewBox="0 0 360 80"
              className="h-8 w-auto fill-current text-foreground"
              xmlns="http://www.w3.org/2000/svg"
              aria-label="Dicorpo Logo"
            >
              <text
                x="0"
                y="60"
                fontFamily="Arial, sans-serif"
                fontWeight="900"
                fontSize="58"
                letterSpacing="1"
              >
                DICORPO
              </text>
              <text x="315" y="24" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="18">
                ®
              </text>
            </svg>
          </SidebarFooter>
        </Sidebar>

        <SidebarInset className="flex-1 flex flex-col w-full overflow-hidden min-h-screen">
          <header className="h-16 flex items-center justify-between border-b bg-background px-4 lg:px-8 shrink-0">
            <div className="flex items-center gap-4">
              <SidebarTrigger />
              <h1 className="text-lg font-semibold text-foreground hidden sm:block">
                {currentRouteName}
              </h1>
            </div>

            <div className="flex items-center gap-3 sm:gap-4">
              <NotificacoesPanel />

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="relative h-8 rounded-full px-2 flex items-center gap-2 ml-1"
                  >
                    <Avatar className="h-7 w-7 border">
                      <AvatarImage
                        src={profile?.avatar_url || ''}
                        alt={profile?.nome || 'Usuário'}
                        className="object-cover"
                      />
                      <AvatarFallback className="bg-muted text-muted-foreground text-xs">
                        {profile?.nome?.charAt(0)?.toUpperCase() || <User className="h-4 w-4" />}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium hidden sm:block">
                      {profile?.nome?.split(' ')[0] || 'Usuário'}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {profile?.nome || 'Usuário'}
                      </p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {profile?.email || 'email@empresa.com'}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild className="cursor-pointer focus:bg-accent">
                    <Link to="/configuracoes?tab=perfil">
                      <User className="mr-2 h-4 w-4 text-muted-foreground" />
                      <span>Meu Perfil</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Sair</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          <main className="flex-1 overflow-auto bg-muted/20">
            <div className="h-full p-4 lg:p-8 animate-fade-in">
              <Outlet />
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}

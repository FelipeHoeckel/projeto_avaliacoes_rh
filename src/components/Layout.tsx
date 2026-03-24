import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  SidebarProvider,
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
  SidebarInset,
  SidebarFooter,
} from '@/components/ui/sidebar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Users,
  CheckSquare,
  Target,
  UsersRound,
  PieChart,
  Settings,
  Search,
  LogOut,
  User,
  HeartPulse,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/hooks/use-auth'
import { NotificacoesPanel } from '@/components/NotificacoesPanel'

const allNavigation = [
  {
    name: 'Cadastros',
    href: '/cadastros',
    icon: Users,
    roles: ['Admin', 'Gestor', 'RH'],
    features: ['setores', 'colaboradores', 'descritivos'],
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
    name: 'Relatórios',
    href: '/relatorios',
    icon: PieChart,
    roles: ['Admin', 'Gestor', 'RH'],
    features: ['relatorios'],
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
    (location.pathname === '/notificacoes' ? 'Notificações' : 'Dashboard')

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <Sidebar variant="inset">
          <SidebarHeader className="h-16 flex items-center justify-center border-b px-4">
            <Link to="/" className="flex items-center gap-2 font-bold text-xl text-[#ea5543]">
              <HeartPulse className="h-6 w-6" />
              <span>HR Pulse</span>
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
          <SidebarFooter className="p-4 border-t">
            <div className="flex items-center gap-3">
              <Avatar className="h-8 w-8 border">
                <AvatarImage
                  src={`https://img.usecurling.com/ppl/thumbnail?seed=${profile?.id || '1'}`}
                  alt={profile?.nome || 'User'}
                />
                <AvatarFallback>
                  {profile?.nome?.substring(0, 2).toUpperCase() || 'US'}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col overflow-hidden">
                <span className="text-sm font-medium truncate">{profile?.nome || 'Usuário'}</span>
                <span className="text-xs text-muted-foreground truncate">
                  {profile?.role || 'Acesso'}
                </span>
              </div>
            </div>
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
              <div className="relative hidden md:block w-64 mr-2">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Buscar no sistema..."
                  className="pl-8 bg-muted/50 focus-visible:ring-[#ea5543]"
                />
              </div>

              <NotificacoesPanel />

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full ml-1">
                    <Avatar className="h-8 w-8">
                      <AvatarImage
                        src={`https://img.usecurling.com/ppl/thumbnail?seed=${profile?.id || '1'}`}
                        alt={profile?.nome || 'User'}
                      />
                      <AvatarFallback>
                        {profile?.nome?.substring(0, 2).toUpperCase() || 'US'}
                      </AvatarFallback>
                    </Avatar>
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
                    <Link to="/configuracoes">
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

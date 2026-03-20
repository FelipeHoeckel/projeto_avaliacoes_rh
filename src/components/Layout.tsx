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

const navigation = [
  { name: 'Cadastros', href: '/cadastros', icon: Users },
  { name: 'Avaliações', href: '/avaliacoes', icon: CheckSquare },
  { name: 'PDI', href: '/pdi', icon: Target },
  { name: 'PDC', href: '/pdc', icon: UsersRound },
  { name: 'Relatórios', href: '/relatorios', icon: PieChart },
  { name: 'Configurações', href: '/configuracoes', icon: Settings },
]

export default function Layout() {
  const location = useLocation()
  const navigate = useNavigate()

  const handleLogout = () => {
    navigate('/')
  }

  const currentRouteName =
    navigation.find((item) => item.href === location.pathname)?.name || 'Dashboard'

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <Sidebar variant="inset">
          <SidebarHeader className="h-16 flex items-center justify-center border-b px-4">
            <Link
              to="/cadastros"
              className="flex items-center gap-2 font-bold text-xl text-primary"
            >
              <HeartPulse className="h-6 w-6" />
              <span>HR Pulse</span>
            </Link>
          </SidebarHeader>
          <SidebarContent className="px-2 py-4">
            <SidebarMenu>
              {navigation.map((item) => {
                const isActive = location.pathname === item.href
                return (
                  <SidebarMenuItem key={item.name}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      className={cn(
                        'transition-colors duration-200',
                        isActive
                          ? 'bg-sidebar-accent text-sidebar-accent-foreground border-l-4 border-primary rounded-l-none'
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
                  src="https://img.usecurling.com/ppl/thumbnail?gender=female&seed=23"
                  alt="Admin"
                />
                <AvatarFallback>AD</AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <span className="text-sm font-medium">Ana Souza</span>
                <span className="text-xs text-muted-foreground">RH Manager</span>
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

            <div className="flex items-center gap-4">
              <div className="relative hidden md:block w-64">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Buscar no sistema..."
                  className="pl-8 bg-muted/50 focus-visible:ring-primary"
                />
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarImage
                        src="https://img.usecurling.com/ppl/thumbnail?gender=female&seed=23"
                        alt="Admin"
                      />
                      <AvatarFallback>AD</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">Ana Souza</p>
                      <p className="text-xs leading-none text-muted-foreground">
                        ana.souza@empresa.com
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link to="/configuracoes">
                      <User className="mr-2 h-4 w-4" />
                      <span>Meu Perfil</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="cursor-pointer text-destructive focus:text-destructive"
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

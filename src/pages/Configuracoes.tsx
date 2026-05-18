import { useEffect, useState } from 'react'
import { Bell, Shield, Layers, CalendarRange, Send, History, Users, User } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import DimensoesTab from '@/pages/configuracoes/DimensoesTab'
import CiclosTab from '@/pages/configuracoes/CiclosTab'
import ComunicacaoTab from '@/pages/configuracoes/ComunicacaoTab'
import AuditoriaTab from '@/pages/configuracoes/AuditoriaTab'
import UsuariosTab from '@/pages/configuracoes/UsuariosTab'
import PermissoesTab from '@/pages/configuracoes/PermissoesTab'
import PerfilTab from '@/pages/configuracoes/PerfilTab'
import { useAuth } from '@/hooks/use-auth'

export default function Configuracoes() {
  const { profile, permissions } = useAuth()
  const role = profile?.role || 'Colaborador'
  const [searchParams, setSearchParams] = useSearchParams()
  const tabFromUrl = searchParams.get('tab')

  const defaultTab =
    role === 'Gestor'
      ? permissions['ciclos']
        ? 'ciclos'
        : 'perfil'
      : role === 'Colaborador'
        ? 'perfil'
        : 'dimensoes'
  const [activeTab, setActiveTab] = useState(tabFromUrl || defaultTab)

  useEffect(() => {
    if (tabFromUrl && tabFromUrl !== activeTab) {
      setActiveTab(tabFromUrl)
    }
  }, [tabFromUrl, activeTab])

  const handleTabChange = (tab: string) => {
    setActiveTab(tab)
    setSearchParams({ tab })
  }

  return (
    <div className="space-y-6 max-w-[1200px] mx-auto animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">Configurações</h2>
        <p className="text-muted-foreground">Gerencie parâmetros e preferências do sistema.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-1 space-y-2">
          <Button
            variant="ghost"
            className={`w-full justify-start transition-colors ${
              activeTab === 'perfil'
                ? 'bg-muted font-medium text-[#ea5543]'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
            }`}
            onClick={() => handleTabChange('perfil')}
          >
            <User className="mr-2 h-4 w-4" /> Meu Perfil
          </Button>

          {role === 'Admin' && (
            <>
              <Button
                variant="ghost"
                className={`w-full justify-start transition-colors ${
                  activeTab === 'usuarios'
                    ? 'bg-muted font-medium text-[#ea5543]'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                }`}
                onClick={() => handleTabChange('usuarios')}
              >
                <Users className="mr-2 h-4 w-4" /> Usuários e Acessos
              </Button>
              <Button
                variant="ghost"
                className={`w-full justify-start transition-colors ${
                  activeTab === 'permissoes'
                    ? 'bg-muted font-medium text-[#ea5543]'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                }`}
                onClick={() => handleTabChange('permissoes')}
              >
                <Shield className="mr-2 h-4 w-4" /> Matriz de Permissões
              </Button>
            </>
          )}

          {['Admin', 'RH'].includes(role) && (
            <Button
              variant="ghost"
              className={`w-full justify-start transition-colors ${
                activeTab === 'dimensoes'
                  ? 'bg-muted font-medium text-[#ea5543]'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              }`}
              onClick={() => handleTabChange('dimensoes')}
            >
              <Layers className="mr-2 h-4 w-4" /> Dimensões de Avaliação
            </Button>
          )}

          {(role === 'Admin' || permissions['ciclos']) && (
            <Button
              variant="ghost"
              className={`w-full justify-start transition-colors ${
                activeTab === 'ciclos'
                  ? 'bg-muted font-medium text-[#ea5543]'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              }`}
              onClick={() => handleTabChange('ciclos')}
            >
              <CalendarRange className="mr-2 h-4 w-4" /> Ciclos de Avaliação
            </Button>
          )}

          {['Admin', 'RH'].includes(role) && (
            <>
              <Button
                variant="ghost"
                className={`w-full justify-start transition-colors ${
                  activeTab === 'email'
                    ? 'bg-muted font-medium text-[#ea5543]'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                }`}
                onClick={() => handleTabChange('email')}
              >
                <Send className="mr-2 h-4 w-4" /> E-mail
              </Button>
              <Button
                variant="ghost"
                className={`w-full justify-start transition-colors ${
                  activeTab === 'auditoria'
                    ? 'bg-muted font-medium text-[#ea5543]'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                }`}
                onClick={() => handleTabChange('auditoria')}
              >
                <History className="mr-2 h-4 w-4" /> Auditoria
              </Button>
            </>
          )}
        </div>

        <div className="md:col-span-3">
          {activeTab === 'perfil' && <PerfilTab />}
          {activeTab === 'usuarios' && <UsuariosTab />}
          {activeTab === 'permissoes' && <PermissoesTab />}
          {activeTab === 'dimensoes' && <DimensoesTab />}
          {activeTab === 'ciclos' && (role === 'Admin' || permissions['ciclos']) && <CiclosTab />}
          {activeTab === 'email' && <ComunicacaoTab />}
          {activeTab === 'auditoria' && <AuditoriaTab />}
        </div>
      </div>
    </div>
  )
}

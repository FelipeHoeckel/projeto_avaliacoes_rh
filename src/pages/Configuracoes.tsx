import { useState } from 'react'
import { Bell, Shield, Layers, CalendarRange, Send, History, Users, Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import DimensoesTab from '@/pages/configuracoes/DimensoesTab'
import CiclosTab from '@/pages/configuracoes/CiclosTab'
import ComunicacaoTab from '@/pages/configuracoes/ComunicacaoTab'
import AuditoriaTab from '@/pages/configuracoes/AuditoriaTab'
import UsuariosTab from '@/pages/configuracoes/UsuariosTab'
import PermissoesTab from '@/pages/configuracoes/PermissoesTab'

export default function Configuracoes() {
  const [activeTab, setActiveTab] = useState('dimensoes')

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
              activeTab === 'usuarios'
                ? 'bg-muted font-medium text-[#ea5543]'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
            }`}
            onClick={() => setActiveTab('usuarios')}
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
            onClick={() => setActiveTab('permissoes')}
          >
            <Lock className="mr-2 h-4 w-4" /> Matriz de Permissões
          </Button>
          <Button
            variant="ghost"
            className={`w-full justify-start transition-colors ${
              activeTab === 'dimensoes'
                ? 'bg-muted font-medium text-[#ea5543]'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
            }`}
            onClick={() => setActiveTab('dimensoes')}
          >
            <Layers className="mr-2 h-4 w-4" /> Dimensões de Avaliação
          </Button>
          <Button
            variant="ghost"
            className={`w-full justify-start transition-colors ${
              activeTab === 'ciclos'
                ? 'bg-muted font-medium text-[#ea5543]'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
            }`}
            onClick={() => setActiveTab('ciclos')}
          >
            <CalendarRange className="mr-2 h-4 w-4" /> Ciclos de Avaliação
          </Button>
          <Button
            variant="ghost"
            className={`w-full justify-start transition-colors ${
              activeTab === 'comunicacao'
                ? 'bg-muted font-medium text-[#ea5543]'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
            }`}
            onClick={() => setActiveTab('comunicacao')}
          >
            <Send className="mr-2 h-4 w-4" /> Comunicação
          </Button>
          <Button
            variant="ghost"
            className={`w-full justify-start transition-colors ${
              activeTab === 'auditoria'
                ? 'bg-muted font-medium text-[#ea5543]'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
            }`}
            onClick={() => setActiveTab('auditoria')}
          >
            <History className="mr-2 h-4 w-4" /> Auditoria
          </Button>
          <Button
            variant="ghost"
            className="w-full justify-start text-muted-foreground hover:text-foreground hover:bg-muted/50"
          >
            <Bell className="mr-2 h-4 w-4" /> Notificações
          </Button>
          <Button
            variant="ghost"
            className="w-full justify-start text-muted-foreground hover:text-foreground hover:bg-muted/50"
          >
            <Shield className="mr-2 h-4 w-4" /> Segurança
          </Button>
        </div>

        <div className="md:col-span-3">
          {activeTab === 'usuarios' && <UsuariosTab />}
          {activeTab === 'permissoes' && <PermissoesTab />}
          {activeTab === 'dimensoes' && <DimensoesTab />}
          {activeTab === 'ciclos' && <CiclosTab />}
          {activeTab === 'comunicacao' && <ComunicacaoTab />}
          {activeTab === 'auditoria' && <AuditoriaTab />}
        </div>
      </div>
    </div>
  )
}

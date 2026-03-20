import { useState } from 'react'
import { Bell, Shield, User, ListChecks, Scale, CalendarRange, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import PerfilTab from '@/pages/configuracoes/PerfilTab'
import CriteriosTab from '@/pages/configuracoes/CriteriosTab'
import PesosTab from '@/pages/configuracoes/PesosTab'
import CiclosTab from '@/pages/configuracoes/CiclosTab'
import ComunicacaoTab from '@/pages/configuracoes/ComunicacaoTab'

export default function Configuracoes() {
  const [activeTab, setActiveTab] = useState('perfil')

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">Configurações</h2>
        <p className="text-muted-foreground">
          Gerencie suas informações de perfil, parâmetros e preferências de sistema.
        </p>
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
            onClick={() => setActiveTab('perfil')}
          >
            <User className="mr-2 h-4 w-4" /> Perfil Público
          </Button>
          <Button
            variant="ghost"
            className={`w-full justify-start transition-colors ${
              activeTab === 'criterios'
                ? 'bg-muted font-medium text-[#ea5543]'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
            }`}
            onClick={() => setActiveTab('criterios')}
          >
            <ListChecks className="mr-2 h-4 w-4" /> Critérios de Avaliação
          </Button>
          <Button
            variant="ghost"
            className={`w-full justify-start transition-colors ${
              activeTab === 'pesos'
                ? 'bg-muted font-medium text-[#ea5543]'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
            }`}
            onClick={() => setActiveTab('pesos')}
          >
            <Scale className="mr-2 h-4 w-4" /> Pesos de Critérios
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
          {activeTab === 'perfil' && <PerfilTab />}
          {activeTab === 'criterios' && <CriteriosTab />}
          {activeTab === 'pesos' && <PesosTab />}
          {activeTab === 'ciclos' && <CiclosTab />}
          {activeTab === 'comunicacao' && <ComunicacaoTab />}
        </div>
      </div>
    </div>
  )
}

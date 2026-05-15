import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Building2, Users, FileText, Network } from 'lucide-react'
import ColaboradoresTab from './cadastros/ColaboradoresTab'
import SetoresTab from './cadastros/SetoresTab'
import DescritivosTab from './cadastros/DescritivosTab'
import EstruturaTab from './cadastros/EstruturaTab'
import { useAuth } from '@/hooks/use-auth'
import { Navigate } from 'react-router-dom'

export default function Cadastros() {
  const { profile, permissions } = useAuth()
  const isAdmin = profile?.role === 'Admin'

  const canSetores = isAdmin || permissions['setores']
  const canDescritivos = isAdmin || permissions['descritivos']
  const canColab = isAdmin || permissions['colaboradores']
  const canEstrutura = isAdmin || permissions['estrutura']

  const defaultTab = canSetores
    ? 'setores'
    : canDescritivos
      ? 'descritivos'
      : canColab
        ? 'colaboradores'
        : canEstrutura
          ? 'estrutura'
          : null

  if (!defaultTab) {
    return <Navigate to="/" replace />
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Cadastros</h2>
          <p className="text-muted-foreground">
            Gerencie o quadro de funcionários, a estrutura departamental e as descrições de função
            da empresa.
          </p>
        </div>
      </div>

      <Tabs defaultValue={defaultTab} className="w-full">
        <TabsList className="mb-4 flex flex-wrap h-auto justify-start w-full sm:w-auto bg-muted/50 p-1">
          {canSetores && (
            <TabsTrigger value="setores" className="data-[state=active]:text-[#ea5543]">
              <Building2 className="w-4 h-4 mr-2" />
              Setores
            </TabsTrigger>
          )}
          {canDescritivos && (
            <TabsTrigger value="descritivos" className="data-[state=active]:text-[#ea5543]">
              <FileText className="w-4 h-4 mr-2" />
              Descritivos de Função
            </TabsTrigger>
          )}
          {canColab && (
            <TabsTrigger value="colaboradores" className="data-[state=active]:text-[#ea5543]">
              <Users className="w-4 h-4 mr-2" />
              Colaboradores
            </TabsTrigger>
          )}
          {canEstrutura && (
            <TabsTrigger value="estrutura" className="data-[state=active]:text-[#ea5543]">
              <Network className="w-4 h-4 mr-2" />
              Estrutura Hierárquica
            </TabsTrigger>
          )}
        </TabsList>
        <div className="mt-4">
          {canSetores && (
            <TabsContent value="setores" className="animate-fade-in mt-0">
              <SetoresTab />
            </TabsContent>
          )}
          {canDescritivos && (
            <TabsContent value="descritivos" className="animate-fade-in mt-0">
              <DescritivosTab />
            </TabsContent>
          )}
          {canColab && (
            <TabsContent value="colaboradores" className="animate-fade-in mt-0">
              <ColaboradoresTab />
            </TabsContent>
          )}
          {canEstrutura && (
            <TabsContent value="estrutura" className="animate-fade-in mt-0">
              <EstruturaTab />
            </TabsContent>
          )}
        </div>
      </Tabs>

      <div className="fixed bottom-4 left-4 z-40 pointer-events-none text-foreground">
        <svg
          viewBox="0 0 360 80"
          className="h-7 sm:h-8 w-auto opacity-50 fill-current"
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
      </div>
    </div>
  )
}

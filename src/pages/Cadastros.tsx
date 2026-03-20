import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Building2, Users, Briefcase, FileText, Network } from 'lucide-react'
import ColaboradoresTab from './cadastros/ColaboradoresTab'
import SetoresTab from './cadastros/SetoresTab'
import CargosTab from './cadastros/CargosTab'
import DescritivosTab from './cadastros/DescritivosTab'
import EstruturaTab from './cadastros/EstruturaTab'

export default function Cadastros() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Cadastros</h2>
          <p className="text-muted-foreground">
            Gerencie o quadro de funcionários, a estrutura departamental e os cargos da empresa.
          </p>
        </div>
      </div>

      <Tabs defaultValue="setores" className="w-full">
        <TabsList className="mb-4 flex flex-wrap h-auto justify-start w-full sm:w-auto bg-muted/50 p-1">
          <TabsTrigger value="setores" className="data-[state=active]:text-[#ea5543]">
            <Building2 className="w-4 h-4 mr-2" />
            Setores
          </TabsTrigger>
          <TabsTrigger value="cargos" className="data-[state=active]:text-[#ea5543]">
            <Briefcase className="w-4 h-4 mr-2" />
            Cargos
          </TabsTrigger>
          <TabsTrigger value="descritivos" className="data-[state=active]:text-[#ea5543]">
            <FileText className="w-4 h-4 mr-2" />
            Descritivos de Função
          </TabsTrigger>
          <TabsTrigger value="colaboradores" className="data-[state=active]:text-[#ea5543]">
            <Users className="w-4 h-4 mr-2" />
            Colaboradores
          </TabsTrigger>
          <TabsTrigger value="estrutura" className="data-[state=active]:text-[#ea5543]">
            <Network className="w-4 h-4 mr-2" />
            Estrutura Hierárquica
          </TabsTrigger>
        </TabsList>
        <div className="mt-4">
          <TabsContent value="setores" className="animate-fade-in mt-0">
            <SetoresTab />
          </TabsContent>
          <TabsContent value="cargos" className="animate-fade-in mt-0">
            <CargosTab />
          </TabsContent>
          <TabsContent value="descritivos" className="animate-fade-in mt-0">
            <DescritivosTab />
          </TabsContent>
          <TabsContent value="colaboradores" className="animate-fade-in mt-0">
            <ColaboradoresTab />
          </TabsContent>
          <TabsContent value="estrutura" className="animate-fade-in mt-0">
            <EstruturaTab />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  )
}

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PieChart, Users } from 'lucide-react'
import DashboardTab from './relatorios/DashboardTab'
import ColaboradoresTab from './relatorios/ColaboradoresTab'

export default function Relatorios() {
  return (
    <div className="space-y-6 animate-fade-in pb-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">Relatórios</h2>
        <p className="text-muted-foreground">
          Acompanhe indicadores estratégicos e extraia relatórios detalhados da organização.
        </p>
      </div>

      <Tabs defaultValue="dashboard" className="w-full">
        <TabsList className="mb-4 flex flex-wrap h-auto justify-start w-full sm:w-auto bg-muted/50 p-1">
          <TabsTrigger value="dashboard" className="data-[state=active]:text-[#ea5543]">
            <PieChart className="w-4 h-4 mr-2" />
            Dashboard
          </TabsTrigger>
          <TabsTrigger value="colaboradores" className="data-[state=active]:text-[#ea5543]">
            <Users className="w-4 h-4 mr-2" />
            Lista de Colaboradores
          </TabsTrigger>
        </TabsList>
        <div className="mt-4">
          <TabsContent value="dashboard" className="mt-0">
            <DashboardTab />
          </TabsContent>
          <TabsContent value="colaboradores" className="mt-0">
            <ColaboradoresTab />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  )
}

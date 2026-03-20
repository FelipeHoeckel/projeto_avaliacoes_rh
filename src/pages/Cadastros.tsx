import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Building2, Users } from 'lucide-react'
import ColaboradoresTab from './cadastros/ColaboradoresTab'
import SetoresTab from './cadastros/SetoresTab'

export default function Cadastros() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Cadastros</h2>
          <p className="text-muted-foreground">
            Gerencie o quadro de funcionários e a estrutura departamental da empresa.
          </p>
        </div>
      </div>

      <Tabs defaultValue="setores" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="setores" className="data-[state=active]:text-[#ea5543]">
            <Building2 className="w-4 h-4 mr-2" />
            Setores
          </TabsTrigger>
          <TabsTrigger value="colaboradores" className="data-[state=active]:text-[#ea5543]">
            <Users className="w-4 h-4 mr-2" />
            Colaboradores
          </TabsTrigger>
        </TabsList>
        <TabsContent value="setores" className="animate-fade-in mt-0">
          <SetoresTab />
        </TabsContent>
        <TabsContent value="colaboradores" className="animate-fade-in mt-0">
          <ColaboradoresTab />
        </TabsContent>
      </Tabs>
    </div>
  )
}

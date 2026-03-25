import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { LayoutGrid, Layers } from 'lucide-react'
import CiclosIndependentes from './ciclos/CiclosIndependentes'
import RegrasCiclos from './ciclos/RegrasCiclos'

export default function CiclosTab() {
  return (
    <div className="space-y-6 animate-fade-in">
      <Tabs defaultValue="independentes" className="w-full">
        <TabsList className="bg-muted/50 border border-border w-full sm:w-auto flex flex-col sm:flex-row h-auto sm:h-10 mb-4">
          <TabsTrigger
            value="independentes"
            className="data-[state=active]:bg-[#ea5543] data-[state=active]:text-white w-full sm:w-auto transition-colors"
          >
            <LayoutGrid className="w-4 h-4 mr-2" />
            Ciclos Independentes
          </TabsTrigger>
          <TabsTrigger
            value="regras"
            className="data-[state=active]:bg-[#ea5543] data-[state=active]:text-white w-full sm:w-auto transition-colors"
          >
            <Layers className="w-4 h-4 mr-2" />
            Regras de Ciclos
          </TabsTrigger>
        </TabsList>

        <TabsContent value="independentes" className="m-0 border-none p-0 outline-none">
          <CiclosIndependentes />
        </TabsContent>

        <TabsContent value="regras" className="m-0 border-none p-0 outline-none">
          <RegrasCiclos />
        </TabsContent>
      </Tabs>
    </div>
  )
}

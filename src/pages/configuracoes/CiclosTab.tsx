import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import RegrasCiclos from './ciclos/RegrasCiclos'
import GerenciarCiclos from './ciclos/GerenciarCiclos'

export default function CiclosTab() {
  return (
    <div className="space-y-6 animate-fade-in">
      <Tabs defaultValue="ciclos" className="space-y-6">
        <div className="flex justify-center sm:justify-start">
          <TabsList className="bg-muted/50 p-1 inline-flex h-12 w-full sm:w-auto">
            <TabsTrigger
              value="ciclos"
              className="data-[state=active]:bg-[#ea5543] data-[state=active]:text-white h-10 px-4 sm:px-6 rounded-md transition-all flex-1 sm:flex-none text-sm"
            >
              Ciclos Independentes
            </TabsTrigger>
            <TabsTrigger
              value="regras"
              className="data-[state=active]:bg-[#ea5543] data-[state=active]:text-white h-10 px-4 sm:px-6 rounded-md transition-all flex-1 sm:flex-none text-sm"
            >
              Regras de Avaliação
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="ciclos" className="m-0 border-none p-0 outline-none">
          <GerenciarCiclos />
        </TabsContent>

        <TabsContent value="regras" className="m-0 border-none p-0 outline-none">
          <RegrasCiclos />
        </TabsContent>
      </Tabs>
    </div>
  )
}

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { supabase } from '@/lib/supabase/client'
import { useToast } from '@/hooks/use-toast'
import { DatabaseBackup, Loader2 } from 'lucide-react'

export function AdminBackfillButton() {
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  const handleBackfill = async () => {
    setIsLoading(true)
    try {
      const { data, error } = await supabase.functions.invoke('backfill-ciclos-avaliacao')
      if (error) throw error

      toast({
        title: 'Sincronização Concluída',
        description: `${data.atualizadas} de ${data.totalProcessado} avaliações antigas foram vinculadas aos seus respectivos ciclos.`,
        className: 'bg-[#ea5543] text-white border-none',
      })

      if (data.avisos && data.avisos.length > 0) {
        console.warn('Avisos gerados durante a sincronização:', data.avisos)
        toast({
          title: 'Avisos de Inconsistência',
          description: `${data.avisos.length} avaliações não encontraram ciclos correspondentes em dias. Verifique o console.`,
          className: 'bg-[#ee725f] text-white border-none',
          duration: 7000,
        })
      }
    } catch (error: any) {
      toast({
        title: 'Erro na Sincronização',
        description: error.message || 'Falha ao executar a correção de dados retroativos.',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Button
      onClick={handleBackfill}
      disabled={isLoading}
      className="bg-[#ea5543] hover:bg-[#ee725f] text-white font-medium transition-all shadow-sm hover:shadow-md"
    >
      {isLoading ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#f9c3ad]" />
      ) : (
        <DatabaseBackup className="mr-2 h-4 w-4 text-[#f9c3ad]" />
      )}
      Corrigir Histórico de Avaliações
    </Button>
  )
}

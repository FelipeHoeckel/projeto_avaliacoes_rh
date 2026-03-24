import { useState, useEffect, useMemo } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Avaliacao } from '@/mocks/avaliacoes'

interface Props {
  avaliacao: Avaliacao | null
  isOpen: boolean
  onClose: () => void
  isViewOnly: boolean
  onSave?: (av: Avaliacao) => void
}

export function AvaliacaoDialog({ avaliacao, isOpen, onClose, isViewOnly, onSave }: Props) {
  const [data, setData] = useState<Avaliacao | null>(null)

  useEffect(() => {
    if (avaliacao && isOpen) {
      setData(JSON.parse(JSON.stringify(avaliacao)))
    } else if (!isOpen) {
      setData(null)
    }
  }, [avaliacao, isOpen])

  const calculateDimensaoScore = (criterios: any[]) => {
    const validNotas = criterios.filter(
      (c) => c.nota !== '' && c.nota !== undefined && c.nota !== null,
    )
    if (validNotas.length === 0) return 0
    const sum = validNotas.reduce((acc, c) => acc + Number(c.nota), 0)
    return sum / validNotas.length
  }

  const finalScore = useMemo(() => {
    if (!data) return '0.0'
    const score = data.dimensoes.reduce((acc, d) => {
      const dScore = calculateDimensaoScore(d.criterios)
      return acc + dScore * (d.peso / 100)
    }, 0)
    return score.toFixed(1)
  }, [data])

  if (!data) return null

  const handleNotaChange = (dId: string, cId: string, value: string) => {
    if (isViewOnly) return
    const num = value === '' ? '' : Math.max(0, Math.min(10, Number(value)))
    setData((prev) => {
      if (!prev) return prev
      const newDimensoes = prev.dimensoes.map((d) => {
        if (d.id === dId) {
          const newCriterios = d.criterios.map((c) => {
            if (c.id === cId) return { ...c, nota: num }
            return c
          })
          return { ...d, criterios: newCriterios }
        }
        return d
      })
      return { ...prev, dimensoes: newDimensoes }
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-[650px] border-[#ea5543]/20 max-h-[90vh] overflow-y-auto custom-scrollbar">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <div className="w-1.5 h-6 bg-[#ea5543] rounded-sm" />
            {isViewOnly ? 'Visualizar Avaliação' : 'Editar Avaliação'}
          </DialogTitle>
          <DialogDescription>
            <strong>{data.colaborador}</strong> • Ciclo: {data.ciclo}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {data.dimensoes.map((dim) => {
            const dScore = calculateDimensaoScore(dim.criterios).toFixed(1)
            return (
              <div
                key={dim.id}
                className="p-4 rounded-xl border border-muted bg-muted/20 space-y-4"
              >
                <div className="flex justify-between items-center border-b pb-3">
                  <div>
                    <h3 className="font-semibold text-foreground">{dim.nome}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">Peso: {dim.peso}%</p>
                  </div>
                  <Badge
                    variant="secondary"
                    className="bg-[#f9c3ad]/30 text-[#ea5543] hover:bg-[#f9c3ad]/50 border-none font-medium text-sm px-3"
                  >
                    Média: {dScore}
                  </Badge>
                </div>
                <div className="space-y-3">
                  {dim.criterios.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between gap-4 bg-background p-3 rounded-lg border border-border/50"
                    >
                      <Label className="text-sm font-medium flex-1 text-muted-foreground leading-snug">
                        {c.titulo}
                      </Label>
                      <Input
                        type="number"
                        min="0"
                        max="10"
                        value={c.nota ?? ''}
                        onChange={(e) => handleNotaChange(dim.id, c.id, e.target.value)}
                        readOnly={isViewOnly}
                        className="w-20 focus-visible:ring-[#ea5543] text-center font-semibold"
                        placeholder="0-10"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>

        <div className="flex items-center justify-between p-5 bg-muted/40 rounded-xl border border-[#f9c3ad]/30 shadow-sm">
          <div className="flex flex-col">
            <span className="font-semibold text-foreground">Pontuação Final Calculada</span>
            <span className="text-sm text-muted-foreground">Média ponderada pelas dimensões</span>
          </div>
          <span className="text-3xl font-bold text-[#ea5543]">{finalScore}</span>
        </div>

        <DialogFooter className="pt-2">
          <Button
            variant="outline"
            onClick={onClose}
            className="hover:text-[#ea5543] hover:bg-[#f9c3ad]/10 border-transparent text-[#6b7280]"
          >
            {isViewOnly ? 'Fechar' : 'Cancelar'}
          </Button>
          {!isViewOnly && (
            <Button
              onClick={() => onSave?.(data)}
              className="bg-[#ea5543] hover:bg-[#ee725f] text-white"
            >
              Salvar Avaliação
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

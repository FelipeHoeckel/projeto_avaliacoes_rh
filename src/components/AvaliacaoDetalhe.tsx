import React, { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { Avaliacao } from '@/mocks/avaliacoes'

interface AvaliacaoDetalheProps {
  avaliacao: Avaliacao
  onClose: () => void
}

const getScoreStyle = (nota: number) => {
  if (nota === 0)
    return 'bg-muted text-muted-foreground border border-border hover:border-[#ea5543]/50'
  if (nota >= 1 && nota <= 3) return 'bg-[#ea5543] text-white border-transparent'
  if (nota >= 4 && nota <= 6) return 'bg-[#ee725f] text-white border-transparent'
  if (nota >= 7 && nota <= 10) return 'bg-[#2ecc71] text-white border-transparent'
  return 'bg-muted text-muted-foreground'
}

export function AvaliacaoDetalhe({ avaliacao, onClose }: AvaliacaoDetalheProps) {
  const [dimensoes, setDimensoes] = useState(avaliacao.dimensoes)

  const handleUpdateNota = (dimId: string, critId: string, nota: number) => {
    setDimensoes((prev) =>
      prev.map((d) =>
        d.id !== dimId
          ? d
          : {
              ...d,
              criterios: d.criterios.map((c) => (c.id === critId ? { ...c, nota } : c)),
            },
      ),
    )
  }

  const handleUpdateObs = (dimId: string, critId: string, observacao: string) => {
    setDimensoes((prev) =>
      prev.map((d) =>
        d.id !== dimId
          ? d
          : {
              ...d,
              criterios: d.criterios.map((c) => (c.id === critId ? { ...c, observacao } : c)),
            },
      ),
    )
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto p-4 md:p-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="icon"
            onClick={onClose}
            className="hover:text-[#ea5543] hover:bg-[#f9c3ad]/10 border-[#f9c3ad]/50 shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Avaliação: {avaliacao.colaborador}
            </h1>
            <p className="text-muted-foreground text-sm">
              Gestor: {avaliacao.gestor} | Ciclo: {avaliacao.ciclo}
            </p>
          </div>
        </div>
        <Badge
          className={cn(
            'px-3 py-1 text-sm shadow-none border-none font-medium self-start md:self-auto',
            avaliacao.status === 'Concluído'
              ? 'bg-emerald-100 text-emerald-700'
              : 'bg-rose-100 text-rose-700',
          )}
        >
          {avaliacao.status}
        </Badge>
      </div>

      <div className="space-y-8">
        {dimensoes.map((dim) => (
          <div
            key={dim.id}
            className="bg-card border border-[#f9c3ad]/30 rounded-xl overflow-hidden shadow-sm"
          >
            <div className="bg-muted/40 p-4 border-b border-[#f9c3ad]/20 flex flex-col md:flex-row justify-between md:items-center gap-3">
              <div>
                <h2 className="font-semibold text-lg flex items-center gap-2 text-foreground">
                  <div className="w-1.5 h-5 bg-[#ea5543] rounded-sm" />
                  {dim.nome}
                </h2>
                {dim.descricao && (
                  <p className="text-sm text-muted-foreground mt-1 ml-3.5 leading-relaxed">
                    {dim.descricao}
                  </p>
                )}
              </div>
              <Badge
                variant="secondary"
                className="text-[#ea5543] bg-[#f9c3ad]/30 border-none shrink-0 self-start md:self-auto"
              >
                Peso: {dim.peso}%
              </Badge>
            </div>

            <div className="divide-y divide-[#f9c3ad]/20">
              {dim.criterios.map((crit) => (
                <div key={crit.id} className="p-6 space-y-4 hover:bg-[#f9c3ad]/5 transition-colors">
                  <div className="flex flex-col md:flex-row justify-between gap-4">
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-medium text-base text-foreground">{crit.titulo}</h3>
                        <Badge variant="outline" className="text-xs text-muted-foreground">
                          Peso: {crit.peso}%
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {crit.descricao}
                      </p>
                    </div>

                    <div className="flex flex-col items-start md:items-center gap-2 shrink-0">
                      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Nota
                      </span>
                      <Popover>
                        <PopoverTrigger asChild>
                          <button
                            className={cn(
                              'w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold transition-transform hover:scale-105 shadow-sm ring-offset-2 focus:outline-none focus:ring-2 focus:ring-[#ea5543]',
                              getScoreStyle(crit.nota),
                            )}
                          >
                            {crit.nota > 0 ? crit.nota : '-'}
                          </button>
                        </PopoverTrigger>
                        <PopoverContent
                          className="w-auto p-3 border-[#ea5543]/20 shadow-lg"
                          align="end"
                        >
                          <div className="flex gap-2 flex-wrap max-w-[280px]">
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                              <button
                                key={n}
                                onClick={() => handleUpdateNota(dim.id, crit.id, n)}
                                className={cn(
                                  'w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-transform hover:scale-110 shadow-sm',
                                  crit.nota === n
                                    ? getScoreStyle(n)
                                    : 'bg-muted text-muted-foreground hover:bg-[#f9c3ad]/50 hover:text-[#ea5543]',
                                )}
                              >
                                {n}
                              </button>
                            ))}
                          </div>
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-2">
                    <label className="text-xs font-medium text-muted-foreground">
                      Observações / Justificativa
                    </label>
                    <Textarea
                      placeholder="Adicione um comentário justificando a nota..."
                      value={crit.observacao}
                      onChange={(e) => handleUpdateObs(dim.id, crit.id, e.target.value)}
                      className="resize-none h-20 focus-visible:ring-[#ea5543] bg-background"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end pt-4 pb-12">
        <Button
          onClick={onClose}
          className="bg-[#ea5543] hover:bg-[#ee725f] text-white px-8 h-11 text-base shadow-sm transition-transform active:scale-[0.98]"
        >
          Salvar Avaliação
        </Button>
      </div>
    </div>
  )
}

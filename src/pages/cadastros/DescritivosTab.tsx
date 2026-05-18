import React, { useState, useEffect, useMemo } from 'react'
import { Search, Edit2, Plus, Trash2, ShieldCheck, User, Loader2, MoreVertical } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { useToast } from '@/hooks/use-toast'
import { RichTextEditor } from '@/components/RichTextEditor'
import { cn } from '@/lib/utils'
import { supabase } from '@/lib/supabase/client'

type Dimension = {
  id: string
  nome: string
}

type Criterion = {
  id?: string
  titulo: string
  descricao?: string
  dimensao_id: string
  dimensoes_avaliacao?: { nome: string }
}

type Descritivo = {
  id?: string
  nome: string
  cbo: string
  tipo: string
  ativo: boolean
  eh_cargo_gestao: boolean
  missao: string
  atividades_especificas: string
  atividades_gerais: string
  competencia_tecnica: string
  habilidades_aptidoes: string
  autonomia: string
  criterios_avaliacao: Criterion[]
}

const defaultDescFields = {
  nome: '',
  cbo: '',
  tipo: '',
  ativo: true,
  eh_cargo_gestao: false,
  missao: '',
  atividades_especificas: '',
  atividades_gerais: '',
  competencia_tecnica: '',
  habilidades_aptidoes: '',
  autonomia: '',
  criterios_avaliacao: [],
}

import { useAuth } from '@/hooks/use-auth'

export default function DescritivosTab() {
  const { toast } = useToast()
  const { profile, permissionDetails } = useAuth()
  const canEdit = profile?.role === 'Admin' || permissionDetails['descritivos']?.editar === true

  const [descriptions, setDescriptions] = useState<Descritivo[]>([])
  const [dimensions, setDimensions] = useState<Dimension[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Filters
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('Todos')
  const [filterGestao, setFilterGestao] = useState('Todos')

  // Main Form Dialog
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [formData, setFormData] = useState<Descritivo>(defaultDescFields)
  const [deletedCriteriaIds, setDeletedCriteriaIds] = useState<string[]>([])

  // Main Delete Dialog
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [descToDelete, setDescToDelete] = useState<Descritivo | null>(null)

  // Criteria Dialog
  const [isCritDialogOpen, setIsCritDialogOpen] = useState(false)
  const [critFormData, setCritFormData] = useState<Criterion>({
    titulo: '',
    descricao: '',
    dimensao_id: '',
  })
  const [critToDelete, setCritToDelete] = useState<string | null>(null)

  const fetchData = async () => {
    setLoading(true)
    const [descRes, dimRes] = await Promise.all([
      supabase
        .from('descritivos_funcao')
        .select(`*, criterios_avaliacao(*, dimensoes_avaliacao(nome))`)
        .order('nome'),
      supabase.from('dimensoes_avaliacao').select('*').order('nome'),
    ])

    if (descRes.error) {
      toast({
        title: 'Erro',
        description: 'Falha ao carregar descritivos.',
        variant: 'destructive',
      })
    } else {
      // Map DB nulls to empty strings for form compatibility
      const mapped = (descRes.data || []).map((d) => ({
        ...d,
        cbo: d.cbo || '',
        tipo: d.tipo || '',
        missao: d.missao || '',
        atividades_especificas: d.atividades_especificas || '',
        atividades_gerais: d.atividades_gerais || '',
        competencia_tecnica: d.competencia_tecnica || '',
        habilidades_aptidoes: d.habilidades_aptidoes || '',
        autonomia: d.autonomia || '',
        criterios_avaliacao: d.criterios_avaliacao || [],
      }))
      setDescriptions(mapped as Descritivo[])
    }

    if (dimRes.data) {
      setDimensions(dimRes.data)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchData()
  }, [])

  const filtered = descriptions.filter((d) => {
    const matchSearch = d.nome.toLowerCase().includes(searchTerm.toLowerCase())
    const matchStatus =
      filterStatus === 'Todos' ? true : filterStatus === 'Ativo' ? d.ativo : !d.ativo
    const matchGestao =
      filterGestao === 'Todos'
        ? true
        : filterGestao === 'Sim'
          ? d.eh_cargo_gestao
          : !d.eh_cargo_gestao
    return matchSearch && matchStatus && matchGestao
  })

  const openDialog = (desc?: Descritivo) => {
    if (desc) {
      setFormData({ ...desc })
    } else {
      setFormData({ ...defaultDescFields })
    }
    setDeletedCriteriaIds([])
    setIsDialogOpen(true)
  }

  const handleSave = async () => {
    if (!formData.nome.trim()) {
      toast({
        title: 'Atenção',
        description: 'O nome do cargo é obrigatório.',
        variant: 'destructive',
      })
      return
    }

    setSaving(true)

    const payload = {
      nome: formData.nome.trim(),
      cbo: formData.cbo.trim() || null,
      tipo: formData.tipo.trim() || null,
      ativo: formData.ativo,
      eh_cargo_gestao: formData.eh_cargo_gestao,
      missao: formData.missao || null,
      atividades_especificas: formData.atividades_especificas || null,
      atividades_gerais: formData.atividades_gerais || null,
      competencia_tecnica: formData.competencia_tecnica || null,
      habilidades_aptidoes: formData.habilidades_aptidoes || null,
      autonomia: formData.autonomia || null,
    }

    let descId = formData.id

    if (descId) {
      const { error } = await supabase.from('descritivos_funcao').update(payload).eq('id', descId)
      if (error) {
        toast({ title: 'Erro', description: 'Falha ao atualizar.', variant: 'destructive' })
        setSaving(false)
        return
      }
    } else {
      const { data, error } = await supabase
        .from('descritivos_funcao')
        .insert([payload])
        .select()
        .single()
      if (error || !data) {
        toast({ title: 'Erro', description: 'Falha ao criar.', variant: 'destructive' })
        setSaving(false)
        return
      }
      descId = data.id
    }

    // Handle Criteria sync
    if (descId) {
      // 1. Delete removed criteria
      if (deletedCriteriaIds.length > 0) {
        await supabase.from('criterios_avaliacao').delete().in('id', deletedCriteriaIds)
      }

      // 2. Upsert current criteria
      const criteriaToInsert = formData.criterios_avaliacao
        .filter((c) => !c.id || c.id.startsWith('new-'))
        .map((c) => ({
          titulo: c.titulo,
          descricao: c.descricao || null,
          dimensao_id: c.dimensao_id,
          descritivo_funcao_id: descId,
        }))

      const criteriaToUpdate = formData.criterios_avaliacao
        .filter((c) => c.id && !c.id.startsWith('new-'))
        .map((c) => ({
          id: c.id,
          titulo: c.titulo,
          descricao: c.descricao || null,
          dimensao_id: c.dimensao_id,
          descritivo_funcao_id: descId,
        }))

      if (criteriaToInsert.length > 0) {
        await supabase.from('criterios_avaliacao').insert(criteriaToInsert)
      }
      if (criteriaToUpdate.length > 0) {
        await supabase.from('criterios_avaliacao').upsert(criteriaToUpdate)
      }
    }

    toast({ title: 'Sucesso', description: 'Descritivo de função salvo com sucesso.' })
    setIsDialogOpen(false)
    fetchData()
    setSaving(false)
  }

  const requestDeleteDesc = (desc: Descritivo) => {
    setDescToDelete(desc)
    setIsDeleteDialogOpen(true)
  }

  const confirmDeleteDesc = async () => {
    if (!descToDelete?.id) return
    setSaving(true)
    const { error } = await supabase.from('descritivos_funcao').delete().eq('id', descToDelete.id)

    if (error) {
      toast({
        title: 'Erro',
        description: 'Não foi possível excluir o cargo.',
        variant: 'destructive',
      })
    } else {
      toast({ title: 'Removido', description: 'Descritivo excluído com sucesso.' })
      fetchData()
    }
    setSaving(false)
    setIsDeleteDialogOpen(false)
    setDescToDelete(null)
  }

  // --- Criteria Management ---
  const groupedCriteria = useMemo(() => {
    return formData.criterios_avaliacao.reduce(
      (acc, curr) => {
        const dimName = curr.dimensoes_avaliacao?.nome || 'Sem Dimensão'
        if (!acc[dimName]) acc[dimName] = []
        acc[dimName].push(curr)
        return acc
      },
      {} as Record<string, Criterion[]>,
    )
  }, [formData.criterios_avaliacao])

  const handleSaveCrit = () => {
    if (!critFormData.titulo || !critFormData.dimensao_id) {
      toast({
        title: 'Atenção',
        description: 'Preencha todos os campos obrigatórios.',
        variant: 'destructive',
      })
      return
    }

    const selectedDim = dimensions.find((d) => d.id === critFormData.dimensao_id)

    const newCrit = {
      ...critFormData,
      id: critFormData.id || `new-${Date.now()}`,
      dimensoes_avaliacao: selectedDim ? { nome: selectedDim.nome } : undefined,
    }

    if (critFormData.id) {
      setFormData((prev) => ({
        ...prev,
        criterios_avaliacao: prev.criterios_avaliacao.map((c) =>
          c.id === critFormData.id ? newCrit : c,
        ),
      }))
    } else {
      setFormData((prev) => ({
        ...prev,
        criterios_avaliacao: [...prev.criterios_avaliacao, newCrit],
      }))
    }
    setIsCritDialogOpen(false)
  }

  const confirmDeleteCrit = () => {
    if (critToDelete) {
      if (!critToDelete.startsWith('new-')) {
        setDeletedCriteriaIds((prev) => [...prev, critToDelete])
      }
      setFormData((prev) => ({
        ...prev,
        criterios_avaliacao: prev.criterios_avaliacao.filter((c) => c.id !== critToDelete),
      }))
    }
    setCritToDelete(null)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col lg:flex-row justify-between gap-4">
        <div className="flex flex-col sm:flex-row flex-1 gap-4">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#6b7280]" />
            <Input
              placeholder="Buscar por cargo..."
              className="pl-9 focus-visible:ring-[#ea5543] border-[#f9c3ad]/50"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-full sm:w-[150px] focus:ring-[#ea5543]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Todos">Todos os Status</SelectItem>
              <SelectItem value="Ativo">Apenas Ativos</SelectItem>
              <SelectItem value="Inativo">Apenas Inativos</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterGestao} onValueChange={setFilterGestao}>
            <SelectTrigger className="w-full sm:w-[180px] focus:ring-[#ea5543]">
              <SelectValue placeholder="É Gestão?" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Todos">Todos os Tipos</SelectItem>
              <SelectItem value="Sim">Apenas Gestão</SelectItem>
              <SelectItem value="Não">Sem Gestão</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {canEdit && (
          <Button
            onClick={() => openDialog()}
            className="bg-[#ea5543] hover:bg-[#ee725f] text-white transition-transform active:scale-[0.98]"
          >
            <Plus className="w-4 h-4 mr-1.5" /> Novo Descritivo
          </Button>
        )}
      </div>

      <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
        <div className="overflow-x-auto min-h-[400px]">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-[#6b7280] min-w-[200px]">Cargo</TableHead>
                <TableHead className="text-[#6b7280]">Status</TableHead>
                <TableHead className="text-[#6b7280]">É Gestor?</TableHead>
                <TableHead className="text-[#6b7280] min-w-[200px]">Tipo / Competências</TableHead>
                <TableHead className="text-right text-[#6b7280]">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-48 text-center">
                    <div className="flex flex-col items-center justify-center text-muted-foreground gap-2">
                      <Loader2 className="h-6 w-6 animate-spin text-[#ea5543]" />
                      <span>Carregando descritivos...</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-[#6b7280]">
                    Nenhum descritivo encontrado com os filtros atuais.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((desc) => (
                  <TableRow key={desc.id} className="hover:bg-muted/50 group transition-colors">
                    <TableCell className="font-medium text-foreground">{desc.nome}</TableCell>
                    <TableCell>
                      {desc.ativo ? (
                        <Badge className="bg-[#f9c3ad] text-[#ea5543] hover:bg-[#f9c3ad] border-none shadow-none">
                          Ativo
                        </Badge>
                      ) : (
                        <Badge
                          variant="secondary"
                          className="text-[#6b7280] border-none shadow-none"
                        >
                          Inativo
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {desc.eh_cargo_gestao ? (
                        <div className="flex items-center text-[#ea5543] gap-1.5 text-sm font-medium">
                          <ShieldCheck className="w-4 h-4" /> Sim
                        </div>
                      ) : (
                        <div className="flex items-center text-[#6b7280] gap-1.5 text-sm">
                          <User className="w-4 h-4" /> Não
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-[#6b7280] text-sm">{desc.tipo || '-'}</TableCell>
                    <TableCell className="text-right">
                      {canEdit && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[#f9c3ad]/20 hover:text-[#ea5543]"
                            >
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              className="cursor-pointer"
                              onClick={() => openDialog(desc)}
                            >
                              <Edit2 className="mr-2 h-4 w-4 text-muted-foreground" /> Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10"
                              onClick={() => requestDeleteDesc(desc)}
                            >
                              <Trash2 className="mr-2 h-4 w-4" /> Excluir
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Main Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[850px] w-[95vw] h-[90vh] flex flex-col p-0 gap-0 overflow-hidden border-[#ea5543]/20 shadow-lg">
          <DialogHeader className="p-6 pb-4 border-b border-[#f9c3ad]/30 shrink-0 bg-background">
            <DialogTitle className="text-xl text-foreground flex items-center gap-2">
              <div className="w-2 h-6 bg-[#ea5543] rounded-sm" />
              {formData.id ? 'Editar Descritivo de Função' : 'Novo Descritivo de Função'}
            </DialogTitle>
          </DialogHeader>

          <Tabs defaultValue="details" className="flex-1 flex flex-col overflow-hidden">
            <div className="px-6 pt-4 shrink-0 bg-background">
              <TabsList className="grid w-full grid-cols-2 bg-muted/40 p-1">
                <TabsTrigger
                  value="details"
                  className="data-[state=active]:text-[#ea5543] data-[state=active]:shadow-sm transition-all"
                >
                  Detalhes do Cargo
                </TabsTrigger>
                <TabsTrigger
                  value="criteria"
                  className="data-[state=active]:text-[#ea5543] data-[state=active]:shadow-sm transition-all"
                >
                  Critérios de Avaliação
                </TabsTrigger>
              </TabsList>
            </div>

            <div className="flex-1 overflow-y-auto p-6 bg-background custom-scrollbar">
              <TabsContent
                value="details"
                className="m-0 space-y-8 animate-fade-in focus-visible:outline-none"
              >
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_200px] gap-4">
                    <div className="space-y-2">
                      <Label className="text-[#6b7280]">
                        Nome do Cargo <span className="text-[#ea5543]">*</span>
                      </Label>
                      <Input
                        value={formData.nome}
                        onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                        placeholder="Ex: Analista de Sistemas"
                        className="focus-visible:ring-[#ea5543]"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[#6b7280]">CBO</Label>
                      <Input
                        value={formData.cbo}
                        onChange={(e) => setFormData({ ...formData, cbo: e.target.value })}
                        placeholder="Ex: 2124-05"
                        className="focus-visible:ring-[#ea5543]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[#6b7280]">Status</Label>
                      <Select
                        value={formData.ativo ? 'ativo' : 'inativo'}
                        onValueChange={(val) =>
                          setFormData({ ...formData, ativo: val === 'ativo' })
                        }
                      >
                        <SelectTrigger className="focus:ring-[#ea5543]">
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ativo">Ativo</SelectItem>
                          <SelectItem value="inativo">Inativo</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[#6b7280]">É Cargo de Gestão?</Label>
                      <Select
                        value={formData.eh_cargo_gestao ? 'sim' : 'nao'}
                        onValueChange={(val) =>
                          setFormData({ ...formData, eh_cargo_gestao: val === 'sim' })
                        }
                      >
                        <SelectTrigger className="focus:ring-[#ea5543]">
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="sim">Sim</SelectItem>
                          <SelectItem value="nao">Não</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[#6b7280]">Tipo / Competências</Label>
                    <Input
                      value={formData.tipo}
                      onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                      placeholder="Ex: Liderança, Comunicação, React..."
                      className="focus-visible:ring-[#ea5543]"
                    />
                  </div>
                </div>

                <div className="space-y-6 pt-8 border-t border-[#f9c3ad]/30">
                  <div>
                    <Label className="text-lg font-semibold text-foreground">
                      Detalhamentos Avançados
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      Preencha as informações ricas sobre a função para documentação profissional.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-8">
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-[#ea5543]">
                        Missão do Cargo
                      </Label>
                      <RichTextEditor
                        value={formData.missao}
                        onChange={(val) => setFormData({ ...formData, missao: val })}
                        placeholder="Descreva a missão principal do cargo..."
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-[#ea5543]">
                        Atividades Específicas
                      </Label>
                      <RichTextEditor
                        value={formData.atividades_especificas}
                        onChange={(val) =>
                          setFormData({ ...formData, atividades_especificas: val })
                        }
                        placeholder="Liste as atividades diárias e específicas do cargo..."
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-[#ea5543]">
                        Atividades Gerais
                      </Label>
                      <RichTextEditor
                        value={formData.atividades_gerais}
                        onChange={(val) => setFormData({ ...formData, atividades_gerais: val })}
                        placeholder="Liste as atividades gerais e transversais..."
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-[#ea5543]">
                        Competência Técnica
                      </Label>
                      <RichTextEditor
                        value={formData.competencia_tecnica}
                        onChange={(val) => setFormData({ ...formData, competencia_tecnica: val })}
                        placeholder="Especifique escolaridade, cursos e vivências..."
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-[#ea5543]">
                        Habilidades/Aptidões/Atitudes
                      </Label>
                      <RichTextEditor
                        value={formData.habilidades_aptidoes}
                        onChange={(val) => setFormData({ ...formData, habilidades_aptidoes: val })}
                        placeholder="Descreva as soft skills esperadas..."
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-[#ea5543]">Autonomia</Label>
                      <RichTextEditor
                        value={formData.autonomia}
                        onChange={(val) => setFormData({ ...formData, autonomia: val })}
                        placeholder="Especifique o nível de autonomia..."
                      />
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent
                value="criteria"
                className="m-0 space-y-6 animate-fade-in focus-visible:outline-none"
              >
                <div className="flex items-center justify-between mt-2">
                  <div>
                    <Label className="text-lg font-semibold text-foreground">
                      Critérios de Avaliação
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      Defina os padrões de desempenho específicos para este cargo.
                    </p>
                  </div>
                  <Button
                    type="button"
                    onClick={() => {
                      setCritFormData({ titulo: '', descricao: '', dimensao_id: '' })
                      setIsCritDialogOpen(true)
                    }}
                    className="bg-[#ea5543] hover:bg-[#ee725f] text-white transition-transform active:scale-[0.98]"
                    size="sm"
                  >
                    <Plus className="w-4 h-4 mr-1.5" /> Adicionar Critério
                  </Button>
                </div>

                <div className="border border-border rounded-md overflow-hidden bg-background">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30">
                        <TableHead className="font-medium">Título</TableHead>
                        <TableHead className="font-medium w-[150px]">Dimensão</TableHead>
                        <TableHead className="font-medium text-right w-[100px]">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {Object.keys(groupedCriteria).length === 0 && (
                        <TableRow>
                          <TableCell colSpan={3} className="text-center text-muted-foreground py-8">
                            Nenhum critério cadastrado.
                          </TableCell>
                        </TableRow>
                      )}
                      {Object.entries(groupedCriteria).flatMap(([dimension, items]) => [
                        <TableRow
                          key={`dim-${dimension}`}
                          className="bg-muted/10 hover:bg-muted/10"
                        >
                          <TableCell
                            colSpan={3}
                            className="font-semibold text-sm text-[#ea5543] py-2 border-y border-[#f9c3ad]/20 bg-[#f9c3ad]/5"
                          >
                            {dimension}
                          </TableCell>
                        </TableRow>,
                        ...items.map((crit) => (
                          <TableRow
                            key={crit.id}
                            className="hover:bg-[#f9c3ad]/10 group transition-colors"
                          >
                            <TableCell className="pl-6 text-sm font-medium">
                              {crit.titulo}
                            </TableCell>
                            <TableCell>
                              <Badge className="bg-[#f9c3ad]/30 text-[#ea5543] hover:bg-[#f9c3ad]/50 border-none font-medium shadow-none">
                                {crit.dimensoes_avaliacao?.nome || '...'}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-muted-foreground hover:text-[#ea5543] hover:bg-[#f9c3ad]/30"
                                  onClick={() => {
                                    setCritFormData({
                                      id: crit.id,
                                      titulo: crit.titulo,
                                      descricao: crit.descricao || '',
                                      dimensao_id: crit.dimensao_id,
                                    })
                                    setIsCritDialogOpen(true)
                                  }}
                                >
                                  <Edit2 className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-destructive hover:bg-destructive/10"
                                  onClick={() => setCritToDelete(crit.id!)}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        )),
                      ])}
                    </TableBody>
                  </Table>
                </div>
              </TabsContent>
            </div>
          </Tabs>

          <DialogFooter className="p-6 pt-4 border-t border-[#f9c3ad]/30 shrink-0 bg-muted/10">
            <Button
              variant="outline"
              onClick={() => setIsDialogOpen(false)}
              disabled={saving}
              className="text-[#6b7280] border-transparent hover:bg-[#f9c3ad]/20 hover:text-[#ea5543]"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving}
              className="bg-[#ea5543] hover:bg-[#ee725f] text-white"
            >
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Salvar Alterações
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Criterion Add/Edit Dialog */}
      <Dialog open={isCritDialogOpen} onOpenChange={setIsCritDialogOpen}>
        <DialogContent className="sm:max-w-[425px] border-[#ea5543]/20">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="w-1.5 h-5 bg-[#ea5543] rounded-sm" />
              {critFormData.id ? 'Editar Critério' : 'Adicionar Critério'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>
                Título do Critério <span className="text-[#ea5543]">*</span>
              </Label>
              <Input
                placeholder="Ex: Qualidade de Entrega"
                value={critFormData.titulo}
                onChange={(e) => setCritFormData({ ...critFormData, titulo: e.target.value })}
                className="focus-visible:ring-[#ea5543]"
              />
            </div>
            <div className="space-y-2">
              <Label>Descrição</Label>
              <Textarea
                placeholder="Descreva o critério em detalhes..."
                value={critFormData.descricao || ''}
                onChange={(e) => setCritFormData({ ...critFormData, descricao: e.target.value })}
                className="focus-visible:ring-[#ea5543] min-h-[100px]"
              />
            </div>
            <div className="space-y-2">
              <Label>
                Dimensão Associada <span className="text-[#ea5543]">*</span>
              </Label>
              <Select
                value={critFormData.dimensao_id}
                onValueChange={(val) => setCritFormData({ ...critFormData, dimensao_id: val })}
              >
                <SelectTrigger className="focus:ring-[#ea5543]">
                  <SelectValue placeholder="Selecione uma dimensão" />
                </SelectTrigger>
                <SelectContent>
                  {dimensions.map((dim) => (
                    <SelectItem key={dim.id} value={dim.id}>
                      {dim.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsCritDialogOpen(false)}
              className="hover:text-[#ea5543] hover:bg-[#f9c3ad]/10"
            >
              Cancelar
            </Button>
            <Button onClick={handleSaveCrit} className="bg-[#ea5543] hover:bg-[#ee725f] text-white">
              {critFormData.id ? 'Salvar Critério' : 'Adicionar Critério'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Alerts */}
      <AlertDialog open={!!critToDelete} onOpenChange={(open) => !open && setCritToDelete(null)}>
        <AlertDialogContent className="border-[#ea5543]/20">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Critério?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação removerá o critério da lista. Você ainda precisará salvar o descritivo de
              função para confirmar esta alteração no banco.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="hover:text-[#ea5543] hover:bg-[#f9c3ad]/10 border-transparent">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteCrit}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Sim, Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="border-[#ea5543]/20">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Descritivo</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o cargo <strong>{descToDelete?.nome}</strong>? Esta
              ação removerá o registro e todos os seus critérios permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="hover:text-[#ea5543] hover:bg-[#f9c3ad]/10 border-transparent">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteDesc}
              disabled={saving}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Sim, excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

// Keeping a dummy export to avoid breaking ColaboradoresTab before it is updated
export const initialDescritivos: any[] = [
  {
    id: 'desc-1',
    cargoName: 'Desenvolvedor Frontend Sênior',
    status: 'Ativo',
    isManager: false,
  },
]

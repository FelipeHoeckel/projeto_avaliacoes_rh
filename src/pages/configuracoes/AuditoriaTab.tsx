import { useState, useMemo, useEffect } from 'react'
import { CalendarIcon, FilterX, Search, History } from 'lucide-react'
import { format, isSameDay } from 'date-fns'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { supabase } from '@/lib/supabase/client'

interface AuditLog {
  id: string
  user_id: string
  user_name: string
  timestamp: string
  entity_type: string
  entity_id: string
  entity_name: string
  field_changed: string
  old_value: string
  new_value: string
  action: 'CREATE' | 'INSERT' | 'UPDATE' | 'DELETE'
}

export default function AuditoriaTab() {
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [search, setSearch] = useState('')
  const [filterUser, setFilterUser] = useState<string>('all')
  const [filterEntity, setFilterEntity] = useState<string>('all')
  const [filterAction, setFilterAction] = useState<string>('all')
  const [filterDate, setFilterDate] = useState<Date | undefined>(undefined)

  useEffect(() => {
    const fetchAuditLogs = async () => {
      try {
        const { data, error } = await supabase
          .from('audit_log' as any)
          .select('*')
          .order('timestamp', { ascending: false })

        if (!error && data) {
          const formattedData: AuditLog[] = data.map((item: any) => ({
            id: item.id,
            user_id: item.user_id || 'Sistema',
            user_name: item.user_id ? `User ${item.user_id.substring(0, 6)}` : 'Sistema Automático',
            timestamp: item.timestamp,
            entity_type: item.entity_type,
            entity_id: item.entity_id,
            entity_name: item.entity_name,
            field_changed: item.field_changed,
            old_value: item.old_value || 'N/A',
            new_value: item.new_value || 'N/A',
            action: item.action as any,
          }))
          setLogs(formattedData)
        }
      } catch (err) {
        console.error('Error fetching audit logs:', err)
      }
    }

    fetchAuditLogs()

    // Realtime subscription for live updates
    const subscription = supabase
      .channel('audit_log_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'audit_log' }, () => {
        fetchAuditLogs()
      })
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const uniqueUsers = useMemo(() => Array.from(new Set(logs.map((l) => l.user_name))), [logs])
  const uniqueEntities = useMemo(() => Array.from(new Set(logs.map((l) => l.entity_type))), [logs])

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      // Text Search
      const searchMatch =
        search === '' ||
        log.entity_name?.toLowerCase().includes(search.toLowerCase()) ||
        log.field_changed?.toLowerCase().includes(search.toLowerCase())

      // User Filter
      const userMatch = filterUser === 'all' || log.user_name === filterUser

      // Entity Filter
      const entityMatch = filterEntity === 'all' || log.entity_type === filterEntity

      // Action Filter
      const actionMatch =
        filterAction === 'all' ||
        log.action === filterAction ||
        (filterAction === 'CREATE' && log.action === 'INSERT')

      // Date Filter
      const dateMatch = !filterDate || isSameDay(new Date(log.timestamp), filterDate)

      return searchMatch && userMatch && entityMatch && actionMatch && dateMatch
    })
  }, [logs, search, filterUser, filterEntity, filterAction, filterDate])

  const clearFilters = () => {
    setSearch('')
    setFilterUser('all')
    setFilterEntity('all')
    setFilterAction('all')
    setFilterDate(undefined)
  }

  const getActionBadge = (action: string) => {
    switch (action) {
      case 'CREATE':
      case 'INSERT':
        return (
          <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border-none">
            Criação
          </Badge>
        )
      case 'UPDATE':
        return (
          <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-200 border-none">Edição</Badge>
        )
      case 'DELETE':
        return (
          <Badge className="bg-destructive/10 text-destructive hover:bg-destructive/20 border-none">
            Remoção
          </Badge>
        )
      default:
        return <Badge variant="secondary">{action}</Badge>
    }
  }

  const formatDateString = (isoString: string) => {
    if (!isoString) return ''
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoString))
  }

  return (
    <Card className="animate-fade-in border-none shadow-none md:border md:shadow-sm">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl text-[#ea5543]">Log de Auditoria</CardTitle>
        <CardDescription>
          Rastreie todas as modificações e interações realizadas nas entidades do sistema.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-0 md:px-6 space-y-4">
        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 px-4 md:px-0">
          <div className="relative lg:col-span-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar entidade..."
              className="pl-8 focus-visible:ring-[#ea5543]"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <Select value={filterDate ? 'custom' : 'all'} onValueChange={() => {}}>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal border-input hover:bg-accent/50 focus:ring-[#ea5543]',
                      !filterDate && 'text-muted-foreground',
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {filterDate ? format(filterDate, 'dd/MM/yyyy') : <span>Data específica</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={filterDate}
                    onSelect={setFilterDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </Select>
          </div>

          <div className="space-y-1">
            <Select value={filterUser} onValueChange={setFilterUser}>
              <SelectTrigger className="focus:ring-[#ea5543]">
                <SelectValue placeholder="Usuário" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos Usuários</SelectItem>
                {uniqueUsers.map((u) => (
                  <SelectItem key={u} value={u}>
                    {u}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Select value={filterEntity} onValueChange={setFilterEntity}>
              <SelectTrigger className="focus:ring-[#ea5543]">
                <SelectValue placeholder="Entidade" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas Entidades</SelectItem>
                {uniqueEntities.map((e) => (
                  <SelectItem key={e} value={e}>
                    {e}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1 flex gap-2">
            <Select value={filterAction} onValueChange={setFilterAction}>
              <SelectTrigger className="focus:ring-[#ea5543] flex-1">
                <SelectValue placeholder="Ação" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas Ações</SelectItem>
                <SelectItem value="CREATE">Criação</SelectItem>
                <SelectItem value="UPDATE">Edição</SelectItem>
                <SelectItem value="DELETE">Remoção</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="icon"
              onClick={clearFilters}
              title="Limpar filtros"
              className="shrink-0 hover:text-[#ea5543] hover:border-[#f9c3ad] hover:bg-[#f9c3ad]/10"
            >
              <FilterX className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Table */}
        <div className="rounded-md border mx-4 md:mx-0 overflow-x-auto">
          <Table className="min-w-[900px]">
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead className="w-[140px]">Data / Hora</TableHead>
                <TableHead>Usuário</TableHead>
                <TableHead>Entidade</TableHead>
                <TableHead>Campo(s)</TableHead>
                <TableHead className="max-w-[200px]">Valor Anterior</TableHead>
                <TableHead className="max-w-[200px]">Valor Novo</TableHead>
                <TableHead className="text-right">Ação</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                    <History className="h-10 w-10 mx-auto mb-3 opacity-20" />
                    Nenhum registro de auditoria encontrado com os filtros atuais.
                  </TableCell>
                </TableRow>
              ) : (
                filteredLogs.map((log) => (
                  <TableRow key={log.id} className="hover:bg-muted/30 transition-colors">
                    <TableCell className="font-mono text-xs text-muted-foreground whitespace-nowrap">
                      {formatDateString(log.timestamp)}
                    </TableCell>
                    <TableCell className="font-medium text-sm">{log.user_name}</TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span
                          className="font-semibold text-sm truncate max-w-[150px]"
                          title={log.entity_name}
                        >
                          {log.entity_name}
                        </span>
                        <span className="text-xs text-muted-foreground">{log.entity_type}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">
                      <Badge
                        variant="outline"
                        className="font-normal bg-background truncate max-w-[120px]"
                      >
                        {log.field_changed}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-[200px]">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="truncate text-sm text-muted-foreground cursor-help">
                            {log.old_value}
                          </div>
                        </TooltipTrigger>
                        <TooltipContent
                          side="bottom"
                          className="max-w-[300px] text-xs max-h-[200px] overflow-auto"
                        >
                          {log.old_value}
                        </TooltipContent>
                      </Tooltip>
                    </TableCell>
                    <TableCell className="max-w-[200px]">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="truncate text-sm font-medium cursor-help">
                            {log.new_value}
                          </div>
                        </TooltipTrigger>
                        <TooltipContent
                          side="bottom"
                          className="max-w-[300px] text-xs font-medium max-h-[200px] overflow-auto"
                        >
                          {log.new_value}
                        </TooltipContent>
                      </Tooltip>
                    </TableCell>
                    <TableCell className="text-right">{getActionBadge(log.action)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}

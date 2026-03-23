import { useState, useEffect } from 'react'
import { Folder, ChevronRight, User, Star, Edit2, Trash2 } from 'lucide-react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { NodeData } from '../utils'

interface TreeItemProps {
  node: NodeData
  level?: number
  expandSignal: number
  collapseSignal: number
  onView: (node: NodeData) => void
  onEdit: (node: NodeData) => void
  onDelete: (node: NodeData) => void
}

export function TreeItem({
  node,
  level = 0,
  expandSignal,
  collapseSignal,
  onView,
  onEdit,
  onDelete,
}: TreeItemProps) {
  const hasChildren = node.children && node.children.length > 0
  const isDept = node.type === 'dept'
  const isManager = node.type === 'manager'
  const isEmployee = node.type === 'employee'

  const [isOpen, setIsOpen] = useState(isDept)

  useEffect(() => {
    if (expandSignal > 0 && hasChildren) setIsOpen(true)
  }, [expandSignal, hasChildren])

  useEffect(() => {
    if (collapseSignal > 0 && hasChildren) setIsOpen(false)
  }, [collapseSignal, hasChildren])

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <div
        className={cn(
          'group flex items-center justify-between w-full sm:w-fit min-w-[340px] max-w-2xl mb-2 bg-card rounded-xl border border-border shadow-sm transition-all hover:border-[#ea5543]/40 hover:bg-[#f9c3ad]/5',
        )}
      >
        <div className="flex items-center flex-1 overflow-hidden h-full">
          <CollapsibleTrigger
            disabled={!hasChildren}
            className="p-3 shrink-0 hover:bg-accent/50 rounded-l-xl transition-colors h-full focus:outline-none"
          >
            {hasChildren ? (
              <ChevronRight className="h-4 w-4 text-[#ea5543] transition-transform duration-200 group-data-[state=open]:rotate-90" />
            ) : (
              <div className="w-1.5 h-1.5 mx-1 rounded-full bg-muted-foreground/30" />
            )}
          </CollapsibleTrigger>

          <div
            className="flex-1 flex items-center p-2.5 pr-4 cursor-pointer"
            onClick={() => onView(node)}
          >
            <div
              className={cn(
                'p-2 rounded-lg shrink-0 flex items-center justify-center mr-3',
                isDept && 'bg-[#ea5543]/10 text-[#ea5543]',
                isManager && 'bg-[#f9c3ad]/40 text-[#ea5543]',
                isEmployee && 'bg-muted text-muted-foreground',
              )}
            >
              {isDept && <Folder className="h-4 w-4" />}
              {isManager && (
                <div className="relative">
                  <User className="h-4 w-4" />
                  <Star className="absolute -bottom-1.5 -right-1.5 h-3 w-3 fill-[#ea5543] text-[#ea5543]" />
                </div>
              )}
              {isEmployee && <User className="h-4 w-4" />}
            </div>

            <div className="flex flex-col flex-1 min-w-[120px] overflow-hidden">
              <span className="font-semibold text-sm text-foreground truncate">{node.name}</span>
              <span className="text-xs text-muted-foreground truncate">
                {node.role || (isDept && 'Setor')}
              </span>
            </div>

            {node.status && (
              <Badge
                className={cn(
                  'ml-3 font-medium shrink-0 text-[10px] h-5 hidden sm:inline-flex',
                  node.status === 'Ativo'
                    ? 'bg-[#ea5543]/10 text-[#ea5543] hover:bg-[#ea5543]/20 border-none shadow-none'
                    : 'bg-muted text-muted-foreground border-none shadow-none',
                )}
              >
                {node.status}
              </Badge>
            )}
          </div>
        </div>

        <div className="opacity-0 group-hover:opacity-100 flex items-center gap-0.5 pr-2 shrink-0 transition-opacity">
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8 text-muted-foreground hover:text-[#ea5543] hover:bg-[#f9c3ad]/20"
            onClick={() => onEdit(node)}
            title="Editar"
          >
            <Edit2 className="h-4 w-4" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8 text-muted-foreground hover:text-red-500 hover:bg-red-50"
            onClick={() => onDelete(node)}
            title="Excluir"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {hasChildren && (
        <CollapsibleContent>
          <div className="pl-6 border-l-2 border-[#f9c3ad]/50 ml-[23px] pt-1 space-y-1 relative">
            {node.children!.map((child) => (
              <div key={child.id} className="relative">
                <div className="absolute top-6 -left-6 w-6 h-[2px] bg-[#f9c3ad]/50" />
                <TreeItem
                  node={child}
                  level={level + 1}
                  expandSignal={expandSignal}
                  collapseSignal={collapseSignal}
                  onView={onView}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              </div>
            ))}
          </div>
        </CollapsibleContent>
      )}
    </Collapsible>
  )
}

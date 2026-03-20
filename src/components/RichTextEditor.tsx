import React, { useRef, useEffect } from 'react'
import {
  Bold,
  Italic,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Palette,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

interface RichTextEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export function RichTextEditor({ value, onChange, placeholder }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null)
  const lastHtml = useRef(value)

  useEffect(() => {
    if (editorRef.current && value !== lastHtml.current) {
      editorRef.current.innerHTML = value || ''
      lastHtml.current = value || ''
    }
  }, [value])

  const handleInput = () => {
    if (editorRef.current) {
      const html = editorRef.current.innerHTML
      lastHtml.current = html
      onChange(html)
    }
  }

  const execCmd = (e: React.MouseEvent | null, command: string, arg?: string) => {
    if (e) e.preventDefault()
    document.execCommand(command, false, arg)
    handleInput()
    editorRef.current?.focus()
  }

  const handleSelectChange = (command: string, val: string) => {
    document.execCommand(command, false, val)
    handleInput()
    editorRef.current?.focus()
  }

  const COLORS = [
    '#ea5543',
    '#ee725f',
    '#f9c3ad',
    '#000000',
    '#4b5563',
    '#9ca3af',
    '#3b82f6',
    '#10b981',
  ]

  return (
    <div className="border border-input rounded-md overflow-hidden bg-background focus-within:ring-2 focus-within:ring-[#ea5543] focus-within:border-transparent transition-all">
      <div className="flex flex-wrap items-center gap-1 p-1 border-b bg-muted/30">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-[#ea5543] hover:bg-[#f9c3ad]/20"
          onPointerDown={(e) => execCmd(e, 'bold')}
          title="Negrito"
        >
          <Bold className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-[#ea5543] hover:bg-[#f9c3ad]/20"
          onPointerDown={(e) => execCmd(e, 'italic')}
          title="Itálico"
        >
          <Italic className="h-4 w-4" />
        </Button>

        <div className="w-px h-4 bg-border mx-1" />

        <select
          className="h-8 px-2 text-xs bg-transparent border border-transparent hover:bg-[#f9c3ad]/20 rounded cursor-pointer outline-none focus:ring-0 text-muted-foreground hover:text-[#ea5543] appearance-none transition-colors"
          onChange={(e) => handleSelectChange('fontName', e.target.value)}
          defaultValue=""
          title="Fonte"
        >
          <option value="" disabled hidden>
            Fonte
          </option>
          <option value="Arial">Arial</option>
          <option value="Georgia">Georgia</option>
          <option value="Impact">Impact</option>
          <option value="Tahoma">Tahoma</option>
          <option value="Times New Roman">Times New Roman</option>
          <option value="Verdana">Verdana</option>
        </select>

        <select
          className="h-8 px-2 text-xs bg-transparent border border-transparent hover:bg-[#f9c3ad]/20 rounded cursor-pointer outline-none focus:ring-0 text-muted-foreground hover:text-[#ea5543] appearance-none transition-colors"
          onChange={(e) => handleSelectChange('fontSize', e.target.value)}
          defaultValue=""
          title="Tamanho"
        >
          <option value="" disabled hidden>
            Tamanho
          </option>
          <option value="1">10px</option>
          <option value="2">13px</option>
          <option value="3">16px</option>
          <option value="4">18px</option>
          <option value="5">24px</option>
          <option value="6">32px</option>
          <option value="7">48px</option>
        </select>

        <div className="w-px h-4 bg-border mx-1" />

        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-[#ea5543] hover:bg-[#f9c3ad]/20"
              title="Cor do Texto"
            >
              <Palette className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-40 p-2 border-[#f9c3ad] shadow-md" align="start">
            <div className="grid grid-cols-4 gap-2">
              {COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  className="w-6 h-6 rounded border border-border/50 cursor-pointer hover:scale-110 hover:ring-2 hover:ring-[#ea5543] hover:ring-offset-1 transition-all shadow-sm"
                  style={{ backgroundColor: color }}
                  onPointerDown={(e) => execCmd(e, 'foreColor', color)}
                />
              ))}
            </div>
          </PopoverContent>
        </Popover>

        <div className="w-px h-4 bg-border mx-1" />

        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-[#ea5543] hover:bg-[#f9c3ad]/20"
          onPointerDown={(e) => execCmd(e, 'justifyLeft')}
          title="Alinhar à Esquerda"
        >
          <AlignLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-[#ea5543] hover:bg-[#f9c3ad]/20"
          onPointerDown={(e) => execCmd(e, 'justifyCenter')}
          title="Centralizar"
        >
          <AlignCenter className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-[#ea5543] hover:bg-[#f9c3ad]/20"
          onPointerDown={(e) => execCmd(e, 'justifyRight')}
          title="Alinhar à Direita"
        >
          <AlignRight className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-[#ea5543] hover:bg-[#f9c3ad]/20"
          onPointerDown={(e) => execCmd(e, 'justifyFull')}
          title="Justificar"
        >
          <AlignJustify className="h-4 w-4" />
        </Button>
      </div>

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        className="min-h-[140px] max-h-[400px] overflow-y-auto p-4 text-sm focus:outline-none prose prose-sm max-w-none empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground cursor-text prose-p:my-1"
        onInput={handleInput}
        data-placeholder={placeholder}
      />
    </div>
  )
}

import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import PdfPrinterModule from 'npm:pdfmake@0.2.15'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, x-supabase-client-platform, apikey, content-type',
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const PdfPrinter =
      typeof PdfPrinterModule === 'function'
        ? PdfPrinterModule
        : (PdfPrinterModule as any).default || (PdfPrinterModule as any).PdfPrinter

    if (typeof PdfPrinter !== 'function') {
      throw new Error(
        `PDF library initialization failed: PdfPrinter is not a constructor. Type found: ${typeof PdfPrinter}`,
      )
    }

    const { title, info, avatar, tables } = await req.json()

    const fonts = {
      Helvetica: {
        normal: 'Helvetica',
        bold: 'Helvetica-Bold',
        italics: 'Helvetica-Oblique',
        bolditalics: 'Helvetica-BoldOblique',
      },
    }
    const printer = new PdfPrinter(fonts)

    const content: any[] = []

    // Decorative top line
    content.push({
      canvas: [
        {
          type: 'rect',
          x: 0,
          y: 0,
          w: 515,
          h: 4,
          color: '#ea5543',
          r: 2,
        },
      ],
      margin: [0, 0, 0, 20],
    })

    if (title) {
      content.push({ text: title, style: 'header' })
      content.push({
        text: 'Gerado em ' + new Date().toLocaleDateString('pt-BR'),
        style: 'subtitle',
        margin: [0, 0, 0, 25],
      })
    }

    if (info && info.length > 0) {
      const infoBody = []
      for (let i = 0; i < info.length; i += 2) {
        const buildCell = (cellData: any) => {
          if (!cellData) return { text: '' }
          if (typeof cellData === 'object' && cellData.svg) {
            return {
              columns: [
                { svg: cellData.svg, width: 14, margin: [0, 3, 8, 0] },
                {
                  text: [
                    { text: cellData.label + '\n', style: 'infoLabel' },
                    { text: cellData.value, style: 'infoValue' },
                  ],
                  margin: [0, 0, 0, 0],
                },
              ],
              margin: [0, 0, 0, 10],
            }
          }
          if (Array.isArray(cellData)) {
            return {
              text: [
                { text: cellData[0] + '\n', style: 'infoLabel' },
                { text: cellData[1], style: 'infoValue' },
              ],
              margin: [0, 0, 0, 10],
            }
          }
          return { text: '' }
        }

        const row = [buildCell(info[i]), buildCell(info[i + 1])]
        infoBody.push(row)
      }

      const infoTable = {
        table: {
          widths: ['*', '*'],
          body: infoBody,
        },
        layout: {
          defaultBorder: false,
          paddingLeft: function (i: number) {
            return i === 0 ? 0 : 15
          },
          paddingRight: function () {
            return 0
          },
          paddingTop: function () {
            return 0
          },
          paddingBottom: function () {
            return 0
          },
        },
      }

      const headerBoxTable = {
        table: {
          widths: ['*'],
          body: [
            [
              {
                columns:
                  avatar && avatar.svg
                    ? [
                        { svg: avatar.svg, width: avatar.width || 60, margin: [0, 0, 20, 0] },
                        { ...infoTable, width: '*' },
                      ]
                    : [{ ...infoTable, width: '*' }],
                margin: [15, 15, 15, 5],
              },
            ],
          ],
        },
        layout: {
          hLineWidth: function () {
            return 1
          },
          vLineWidth: function () {
            return 1
          },
          hLineColor: function () {
            return '#e5e7eb'
          },
          vLineColor: function () {
            return '#e5e7eb'
          },
          fillColor: '#f9fafb',
          paddingLeft: function () {
            return 0
          },
          paddingRight: function () {
            return 0
          },
          paddingTop: function () {
            return 0
          },
          paddingBottom: function () {
            return 0
          },
        },
        margin: [0, 0, 0, 30],
      }

      content.push(headerBoxTable)
    }

    if (tables && tables.length > 0) {
      for (const t of tables) {
        if (t.title) {
          content.push({ text: t.title, style: 'subheader', margin: [0, 10, 0, 10] })
        }

        const tableBody = []

        if (t.headers) {
          tableBody.push(t.headers.map((h: string) => ({ text: h, style: 'tableHeader' })))
        }

        if (t.rows) {
          for (const row of t.rows) {
            tableBody.push(
              row.map((cell: any) => {
                if (typeof cell === 'object' && cell !== null) {
                  return {
                    text: String(cell.text || ''),
                    color: cell.color || '#374151',
                    bold: cell.bold || false,
                    alignment: cell.alignment || 'left',
                    italics: cell.italics || false,
                    fontSize: 10,
                  }
                }
                return { text: String(cell || ''), fontSize: 10, color: '#374151' }
              }),
            )
          }
        }

        content.push({
          table: {
            headerRows: 1,
            widths: t.widths || t.headers.map(() => '*'),
            body: tableBody,
          },
          layout: {
            hLineWidth: function (i: number, node: any) {
              return i === 0 || i === node.table.body.length ? 1 : 1
            },
            vLineWidth: function () {
              return 0
            },
            hLineColor: function (i: number) {
              return i === 1 ? '#d1d5db' : '#f3f4f6'
            },
            paddingLeft: function () {
              return 12
            },
            paddingRight: function () {
              return 12
            },
            paddingTop: function () {
              return 10
            },
            paddingBottom: function () {
              return 10
            },
            fillColor: function (rowIndex: number) {
              if (rowIndex === 0) return '#f9fafb'
              return rowIndex % 2 === 0 ? '#ffffff' : '#fcfcfc'
            },
          },
          margin: [0, 0, 0, 30],
        })
      }
    }

    const docDefinition = {
      pageSize: 'A4',
      pageMargins: [40, 60, 40, 60],
      defaultStyle: {
        font: 'Helvetica',
        fontSize: 10,
        color: '#374151',
      },
      styles: {
        header: {
          fontSize: 20,
          bold: true,
          color: '#111827',
          marginBottom: 4,
        },
        subtitle: {
          fontSize: 10,
          color: '#6b7280',
        },
        subheader: {
          fontSize: 14,
          bold: true,
          color: '#111827',
        },
        tableHeader: {
          bold: true,
          fontSize: 10,
          color: '#4b5563',
          alignment: 'left',
        },
        infoLabel: {
          fontSize: 9,
          color: '#6b7280',
          bold: true,
        },
        infoValue: {
          fontSize: 11,
          color: '#111827',
          bold: true,
        },
      },
      footer: function (currentPage: number, pageCount: number) {
        return {
          columns: [
            { text: 'RH - Avaliações', style: { color: '#9ca3af', fontSize: 9 } },
            {
              text: `Página ${currentPage} de ${pageCount}`,
              alignment: 'right',
              style: { color: '#9ca3af', fontSize: 9 },
            },
          ],
          margin: [40, 20, 40, 0],
        }
      },
      content,
    }

    const pdfDoc = printer.createPdfKitDocument(docDefinition)

    const chunks: Uint8Array[] = []
    pdfDoc.on('data', (chunk: any) => chunks.push(new Uint8Array(chunk)))

    const pdfBytes = await new Promise<Uint8Array>((resolve, reject) => {
      pdfDoc.on('end', () => {
        const totalLength = chunks.reduce((acc, c) => acc + c.length, 0)
        const result = new Uint8Array(totalLength)
        let offset = 0
        for (const c of chunks) {
          result.set(c, offset)
          offset += c.length
        }
        resolve(result)
      })
      pdfDoc.on('error', reject)
      pdfDoc.end()
    })

    return new Response(pdfBytes, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="relatorio.pdf"',
      },
    })
  } catch (error: any) {
    console.error('PDF Generation Error:', error)
    return new Response(JSON.stringify({ error: error.message || 'Falha ao gerar relatório.' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})

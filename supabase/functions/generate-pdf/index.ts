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

    // Using standard PDF fonts supported natively by PDFKit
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

    if (title) {
      content.push({ text: title, style: 'header', margin: [0, 0, 0, 20] })
    }

    if (info && info.length > 0) {
      const infoBody = []
      for (let i = 0; i < info.length; i += 2) {
        const buildCell = (cellData: any) => {
          if (!cellData) return { text: '' }
          if (typeof cellData === 'object' && cellData.svg) {
            return {
              columns: [
                { svg: cellData.svg, width: 14, margin: [0, 0, 6, 0] },
                {
                  text: [{ text: cellData.label + ' ', bold: true }, cellData.value],
                  margin: [0, 1, 0, 0],
                },
              ],
            }
          }
          if (Array.isArray(cellData)) {
            return { text: [{ text: cellData[0] + ' ', bold: true }, cellData[1]] }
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
        layout: 'noBorders',
      }

      if (avatar && avatar.svg) {
        content.push({
          columns: [
            {
              svg: avatar.svg,
              width: avatar.width || 60,
              margin: [0, 0, 15, 0],
            },
            {
              ...infoTable,
              width: '*',
            },
          ],
          margin: [0, 0, 0, 20],
          columnGap: 10,
        })
      } else {
        content.push({
          ...infoTable,
          margin: [0, 0, 0, 20],
        })
      }
    }

    if (tables && tables.length > 0) {
      for (const t of tables) {
        if (t.title) {
          content.push({ text: t.title, style: 'subheader', margin: [0, 15, 0, 5] })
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
                    color: cell.color || '#000000',
                    bold: cell.bold || false,
                    alignment: cell.alignment || 'left',
                    italics: cell.italics || false,
                  }
                }
                return { text: String(cell || '') }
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
          layout: 'lightHorizontalLines',
          margin: [0, 0, 0, 20],
        })
      }
    }

    const docDefinition = {
      defaultStyle: {
        font: 'Helvetica',
        fontSize: 10,
        color: '#333333',
      },
      styles: {
        header: {
          fontSize: 16,
          bold: true,
          color: '#111111',
        },
        subheader: {
          fontSize: 12,
          bold: true,
          color: '#444444',
        },
        tableHeader: {
          bold: true,
          fontSize: 10,
          color: '#111111',
          fillColor: '#f3f4f6',
        },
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

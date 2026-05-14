import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import * as PdfPrinterModule from 'npm:pdfmake@0.2.12'

// Safely extract the constructor, handling different Module Export formats (ESM/CJS)
let PdfPrinter: any = PdfPrinterModule
if (typeof PdfPrinter !== 'function') {
  if (PdfPrinter?.default && typeof PdfPrinter.default === 'function') {
    PdfPrinter = PdfPrinter.default
  } else if (PdfPrinter?.PdfPrinter && typeof PdfPrinter.PdfPrinter === 'function') {
    PdfPrinter = PdfPrinter.PdfPrinter
  } else if (
    PdfPrinter?.default?.PdfPrinter &&
    typeof PdfPrinter.default.PdfPrinter === 'function'
  ) {
    PdfPrinter = PdfPrinter.default.PdfPrinter
  } else if (PdfPrinter?.default?.default && typeof PdfPrinter.default.default === 'function') {
    PdfPrinter = PdfPrinter.default.default
  } else {
    // Fallback: try to find any exported function that might act as the constructor
    const fn = Object.values(PdfPrinter).find((v) => typeof v === 'function')
    if (fn) PdfPrinter = fn
  }
}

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
    if (typeof PdfPrinter !== 'function') {
      throw new Error(
        `PDF library initialization failed: PdfPrinter is not a constructor. Module type: ${typeof PdfPrinterModule}`,
      )
    }

    const { title, info, tables } = await req.json()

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
        const row = []

        row.push({ text: [{ text: info[i][0] + ' ', bold: true }, info[i][1]] })

        if (info[i + 1]) {
          row.push({ text: [{ text: info[i + 1][0] + ' ', bold: true }, info[i + 1][1]] })
        } else {
          row.push({ text: '' })
        }
        infoBody.push(row)
      }

      content.push({
        table: {
          widths: ['*', '*'],
          body: infoBody,
        },
        layout: 'noBorders',
        margin: [0, 0, 0, 20],
      })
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

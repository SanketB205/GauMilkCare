// Render via the browser's text shaper so conjuncts and vowel marks survive PDF export.
export async function pdfReport({ title, subtitle, headers, rows, name }) {
  const { jsPDF } = await import('jspdf')
  await document.fonts.ready
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4', compress: true })
  const width = pdf.internal.pageSize.getWidth(),
    height = pdf.internal.pageSize.getHeight()
  const canvas = document.createElement('canvas')
  canvas.width = width * 2
  canvas.height = height * 2
  const ctx = canvas.getContext('2d')
  ctx.scale(2, 2)
  const cell = (width - 56) / headers.length,
    font = '"Inter Variable","Noto Sans Devanagari Variable",sans-serif'
  const line = (data, y, bg, color) => {
    ctx.fillStyle = bg
    ctx.fillRect(28, y, width - 56, 28)
    ctx.fillStyle = color
    data.forEach((str, i) => ctx.fillText(String(str ?? '—'), 36 + i * cell, y + 18, cell - 14))
  }
  const pageSize = 16
  for (let i = 0; i < rows.length; i += pageSize) {
    if (i) pdf.addPage()
    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, width, height)
    ctx.fillStyle = '#166534'
    ctx.font = 'bold 17px ' + font
    ctx.fillText(title, 28, 32, width - 56)
    ctx.font = '12px ' + font
    ctx.fillText(subtitle, 28, 55, width - 56)
    ctx.font = 'bold 11px ' + font
    line(headers, 75, '#15803d', 'white')
    ctx.font = '11px ' + font
    rows
      .slice(i, i + pageSize)
      .forEach((row, j) => line(row, 103 + j * 28, j % 2 ? '#f2f8f4' : 'white', '#1f2937'))
    ctx.fillText(String(i / pageSize + 1), width - 45, height - 18)
    pdf.addImage(canvas, 'PNG', 0, 0, width, height)
  }
  pdf.save(name + '.pdf')
}
export async function excelReport({ title, subtitle, headers, rows, name }) {
  const { default: write } = await import('write-excel-file')
  const bold = (value) => ({ value, type: String, fontWeight: 'bold', color: '#166534' })
  const sheet = [
    [bold(title)],
    [bold(subtitle)],
    headers.map(bold),
    ...rows.map((row) =>
      row.map((value) =>
        value == null ? null : { value, type: typeof value === 'number' ? Number : String },
      ),
    ),
  ]
  await write(sheet, { columns: headers.map(() => ({ width: 26 })), fileName: name + '.xlsx' })
}

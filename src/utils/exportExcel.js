import * as XLSX from 'xlsx'

/**
 * Exporta dados para arquivo Excel (.xlsx).
 *
 * @param {Array<Object>} data - Array de objetos com os dados
 * @param {Array<{key: string, label: string}>} columns - Mapeamento campo → header
 * @param {string} filename - Nome base do arquivo (sem extensão)
 */
export function exportToExcel(data, columns, filename = 'export') {
  const rows = data.map((item) => {
    const row = {}
    columns.forEach((col) => {
      row[col.label] = item[col.key] ?? ''
    })
    return row
  })

  const worksheet = XLSX.utils.json_to_sheet(rows)

  // Ajustar largura das colunas automaticamente
  const colWidths = columns.map((col) => {
    const maxLen = Math.max(
      col.label.length,
      ...data.map((item) => String(item[col.key] ?? '').length),
    )
    return { wch: Math.min(maxLen + 2, 50) }
  })
  worksheet['!cols'] = colWidths

  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Dados')

  const today = new Date().toISOString().slice(0, 10)
  XLSX.writeFile(workbook, `${filename}_${today}.xlsx`)
}

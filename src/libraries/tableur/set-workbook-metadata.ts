import type { Workbook } from 'exceljs'

export const setWorkbookMetadata =
  (workbook: Workbook) =>
  ({
    worksheetGenerationDate,
    titre = 'Export de La Coop de la médiation numérique',
  }: {
    worksheetGenerationDate: Date
    titre?: string
  }) => {
    workbook.title = titre
    workbook.creator = 'La Coop de la médiation numérique'
    workbook.lastModifiedBy = 'La Coop de la médiation numérique'
    workbook.created = worksheetGenerationDate
    workbook.modified = worksheetGenerationDate
    workbook.lastPrinted = worksheetGenerationDate
  }

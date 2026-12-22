import type { Worksheet } from 'exceljs'
import { onlyDefinedAndNotNull } from '@/libraries/collections'

export type AutosizeColumnsOptions = {
  fixedColumns?: Record<number, number>
  extraPadding?: number
  minWidth?: number // Defaults to 10
}

const defaultCellLength = 10
const getMaxStringLength = (strings: (string | null | undefined)[]) =>
  Math.max(
    ...strings
      .filter(onlyDefinedAndNotNull)
      .map((value) => value?.length ?? defaultCellLength),
  ) || defaultCellLength

const textesDeLaColonne = (worksheet: Worksheet, numero: number): string[] =>
  (worksheet.getRows(1, worksheet.rowCount) ?? [])
    .map((row) => row.findCell(numero))
    .filter(onlyDefinedAndNotNull)
    .filter((cell) => cell.value !== null)
    .map((cell) => cell.text)

const largeurDuContenu = (
  worksheet: Worksheet,
  numero: number,
  largeurMinimale: number,
): number =>
  textesDeLaColonne(worksheet, numero)
    .map((texte) => getMaxStringLength(texte.split('\n')))
    .reduce(
      (plusLarge, largeur) => Math.max(plusLarge, largeur),
      largeurMinimale,
    )

export const autosizeColumns = (
  worksheet: Worksheet,
  options?: AutosizeColumnsOptions,
) =>
  worksheet.columns.map((column) => {
    if (!column.number) {
      return column
    }
    column.width =
      options?.fixedColumns?.[column.number] ||
      largeurDuContenu(worksheet, column.number, options?.minWidth ?? 10) +
        (options?.extraPadding ?? 0)
    return column
  })

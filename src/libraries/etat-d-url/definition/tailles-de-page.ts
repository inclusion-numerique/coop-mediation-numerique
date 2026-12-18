export const TAILLES_DE_PAGE_COURANTES = [10, 20, 50, 100] as const

export const TAILLES_DE_PAGE_D_ADMINISTRATION = [
  ...TAILLES_DE_PAGE_COURANTES,
  250,
  500,
  1000,
] as const

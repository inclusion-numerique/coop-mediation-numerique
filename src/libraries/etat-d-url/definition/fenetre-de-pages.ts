export type PaginationSpacer = { spacer: string }
export type PaginationPageItem = { number: number; isCurrent: boolean }

const clamp =
  (lower: number, upper: number) =>
  (value: number): number =>
    Math.min(Math.max(value, lower), upper)

const spacer = (name: string): PaginationSpacer => ({
  spacer: `spacer-${name}`,
})

const toPage =
  (currentPageNumber: number) =>
  (pageNumber: number): PaginationPageItem => ({
    number: pageNumber,
    isCurrent: pageNumber === currentPageNumber,
  })

const range =
  (start: number) =>
  (length: number): number[] =>
    Array.from({ length }, (_, index) => index + start)

const PAGE_COURANTE_ET_SES_DEUX_ELLIPSES = 3

const debutDeLaFenetreApresLeDebut = ({
  isInEndBoundary,
  lastPage,
  boundaryCount,
  windowSize,
  currentPageNumber,
  siblingCount,
}: {
  isInEndBoundary: boolean
  lastPage: number
  boundaryCount: number
  windowSize: number
  currentPageNumber: number
  siblingCount: number
}): number =>
  isInEndBoundary
    ? lastPage - boundaryCount - windowSize
    : currentPageNumber - siblingCount

const pagesDesBornes = ({
  isInStartBoundary,
  isInEndBoundary,
  lastPage,
  boundaryCount,
  currentPageNumber,
}: {
  isInStartBoundary: boolean
  isInEndBoundary: boolean
  lastPage: number
  boundaryCount: number
  currentPageNumber: number
}): { debut: PaginationPageItem[]; fin: PaginationPageItem[] } => ({
  debut: isInStartBoundary
    ? []
    : range(1)(boundaryCount).map(toPage(currentPageNumber)),
  fin: isInEndBoundary
    ? []
    : range(lastPage - boundaryCount + 1)(boundaryCount).map(
        toPage(currentPageNumber),
      ),
})

const pagesAvecEllipses = ({
  lastPage,
  currentPageNumber,
  siblingCount,
  boundaryCount,
}: {
  lastPage: number
  currentPageNumber: number
  siblingCount: number
  boundaryCount: number
}): (PaginationPageItem | PaginationSpacer)[] => {
  const isInStartBoundary =
    currentPageNumber <= boundaryCount + siblingCount + 2
  const isInEndBoundary =
    currentPageNumber >= lastPage - boundaryCount - siblingCount - 1

  const windowSize = siblingCount * 2 + 1

  const startIndex = isInStartBoundary
    ? 1
    : debutDeLaFenetreApresLeDebut({
        isInEndBoundary,
        lastPage,
        boundaryCount,
        windowSize,
        currentPageNumber,
        siblingCount,
      })

  const windowPages = range(startIndex)(
    windowSize + (isInStartBoundary || isInEndBoundary ? boundaryCount + 1 : 0),
  ).map(toPage(currentPageNumber))

  const { debut, fin } = pagesDesBornes({
    isInStartBoundary,
    isInEndBoundary,
    lastPage,
    boundaryCount,
    currentPageNumber,
  })

  return [
    ...(debut.length > 0 ? [...debut, spacer('start')] : []),
    ...windowPages,
    ...(fin.length > 0 ? [spacer('end'), ...fin] : []),
  ]
}

export const paginate = ({
  itemsCount,
  pageSize,
  currentPage = 1,
  siblingCount = 2,
  boundaryCount = 0,
}: {
  itemsCount: number
  pageSize: number
  currentPage?: number
  siblingCount?: number
  boundaryCount?: number
}): {
  pages: (PaginationPageItem | PaginationSpacer)[]
  lastPage: number
  previousPage: number
  nextPage: number
} => {
  if (itemsCount <= 0 || pageSize <= 0) {
    return {
      pages: [{ number: 1, isCurrent: true }],
      lastPage: 1,
      previousPage: 1,
      nextPage: 1,
    }
  }

  const lastPage = Math.ceil(itemsCount / pageSize)
  const currentPageNumber = clamp(1, lastPage)(currentPage)
  const previousPage = Math.max(1, currentPageNumber - 1)
  const nextPage = Math.min(lastPage, currentPageNumber + 1)

  if (
    lastPage <=
    (boundaryCount + siblingCount) * 2 + PAGE_COURANTE_ET_SES_DEUX_ELLIPSES
  ) {
    return {
      pages: range(1)(lastPage).map(toPage(currentPageNumber)),
      lastPage,
      previousPage,
      nextPage,
    }
  }

  return {
    pages: pagesAvecEllipses({
      lastPage,
      currentPageNumber,
      siblingCount,
      boundaryCount,
    }),
    lastPage,
    previousPage,
    nextPage,
  }
}

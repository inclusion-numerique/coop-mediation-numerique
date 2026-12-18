type Cadre = Pick<DOMRect, 'top' | 'right' | 'bottom' | 'left'>

type Contour = { readonly cadre: Cadre; readonly porteur: Element }

const PSEUDO_ELEMENTS = [undefined, '::before', '::after'] as const
const EPAISSEUR_MINIMALE = 1
const TOLERANCE = 0.5

const blocPositionne = (element: Element): Element =>
  getComputedStyle(element).position !== 'static' ||
  element.parentElement === null
    ? element
    : blocPositionne(element.parentElement)

const cadreDuPseudoElement = (element: Element, position: string): DOMRect =>
  (position === 'absolute'
    ? blocPositionne(element)
    : element
  ).getBoundingClientRect()

const contourDe =
  (element: Element) =>
  (pseudoElement: (typeof PSEUDO_ELEMENTS)[number]): readonly Contour[] => {
    const { outlineStyle, outlineWidth, outlineOffset, position } =
      getComputedStyle(element, pseudoElement)
    const epaisseur = Number.parseFloat(outlineWidth)
    if (outlineStyle === 'none' || epaisseur < EPAISSEUR_MINIMALE) {
      return []
    }

    const cadre =
      pseudoElement === undefined
        ? element.getBoundingClientRect()
        : cadreDuPseudoElement(element, position)
    const marge = epaisseur + Number.parseFloat(outlineOffset)
    return [
      {
        porteur: element,
        cadre: {
          top: cadre.top - marge,
          right: cadre.right + marge,
          bottom: cadre.bottom + marge,
          left: cadre.left - marge,
        },
      },
    ]
  }

const etiquettes = (element: Element): readonly Element[] =>
  'labels' in element && element.labels instanceof NodeList
    ? [...element.labels].filter((noeud) => noeud instanceof Element)
    : []

const contoursDe = (element: Element): readonly Contour[] =>
  [element, ...etiquettes(element), element.parentElement]
    .filter((candidat) => candidat !== null)
    .flatMap((candidat) => PSEUDO_ELEMENTS.flatMap(contourDe(candidat)))

const ancetres = (element: Element): readonly Element[] =>
  element.parentElement === null || element.parentElement === document.body
    ? []
    : [element.parentElement, ...ancetres(element.parentElement)]

export const defile = (element: Element): boolean =>
  /auto|scroll/.test(getComputedStyle(element).overflow) &&
  (element.scrollWidth > element.clientWidth ||
    element.scrollHeight > element.clientHeight)

const jusquAuDefilement = (parents: readonly Element[]): readonly Element[] => {
  const rang = parents.findIndex(defile)
  return rang === -1 ? parents : parents.slice(0, rang + 1)
}

const rogne =
  ({ top, right, bottom, left }: Cadre) =>
  (ancetre: Element): boolean => {
    const { overflowX, overflowY } = getComputedStyle(ancetre)
    const cadre = ancetre.getBoundingClientRect()
    const debutX = cadre.left + ancetre.clientLeft - ancetre.scrollLeft
    const debutY = cadre.top + ancetre.clientTop - ancetre.scrollTop
    return (
      (overflowX !== 'visible' &&
        (left < debutX - TOLERANCE ||
          right > debutX + ancetre.scrollWidth + TOLERANCE)) ||
      (overflowY !== 'visible' &&
        (top < debutY - TOLERANCE ||
          bottom > debutY + ancetre.scrollHeight + TOLERANCE))
    )
  }

export const defautDuContour = (element: Element): string | undefined => {
  const contours = contoursDe(element)
  if (contours.length === 0) {
    return 'sans contour de focus'
  }
  return contours.every(({ cadre, porteur }) =>
    jusquAuDefilement(ancetres(porteur)).some(rogne(cadre)),
  )
    ? 'avec un contour de focus coupé'
    : undefined
}

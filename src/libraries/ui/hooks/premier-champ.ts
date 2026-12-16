'use client'

const CHAMPS = [
  'input:not([type="hidden"]):not(:disabled)',
  'select:not(:disabled)',
  'textarea:not(:disabled)',
  '[contenteditable="true"]',
].join(', ')

export const premierChamp = (
  conteneur: ParentNode | null,
): HTMLElement | null => conteneur?.querySelector<HTMLElement>(CHAMPS) ?? null

export const champLePlusProche = (
  element: Element | null,
): HTMLElement | null =>
  element === null
    ? null
    : (premierChamp(element) ??
      (element.matches('form')
        ? null
        : champLePlusProche(element.parentElement)))

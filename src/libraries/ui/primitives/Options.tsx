'use client'

import classNames from 'classnames'
import type { UseComboboxReturnValue } from 'downshift'
import {
  type ReactNode,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { statutDesOptions } from './statut-des-options'

const fenetreDe = (champ: HTMLElement | null | undefined) =>
  champ?.closest<HTMLElement>('[role="dialog"]')

const origineDe = (champ: HTMLElement | null) =>
  fenetreDe(champ)?.parentElement?.getBoundingClientRect() ?? {
    top: 0,
    left: 0,
  }

export type OptionsData<T> = {
  itemToKey: (item: T) => string
  renderItem: ({
    item,
    index,
    isSelected,
    isHighlighted,
  }: {
    item: T
    index: number
    isSelected: boolean
    isHighlighted: boolean
  }) => ReactNode
}

export const Options = <T,>({
  items,
  isOpen = false,
  fermer,
  showEmpty = false,
  selectedItem,
  highlightedItem,
  getMenuProps,
  getItemProps,
  itemToKey,
  renderItem,
  children,
  footer,
  precision,
  anchorRef,
  className,
}: {
  items: T[]
  isOpen?: boolean
  fermer?: (() => void) | undefined
  showEmpty?: boolean
  selectedItem: T | null
  highlightedItem: T | null
  getMenuProps?: UseComboboxReturnValue<T>['getMenuProps']
  getItemProps?: ({ item, index }: { item: T; index: number }) => object
  children?: ReactNode
  /**
   * Rendu SOUS les résultats, et quels qu'ils soient — là où `children` ne
   * paraît qu'en leur absence. De quoi offrir une issue à qui ne trouve pas son
   * bonheur dans la liste sans lui retirer la liste.
   */
  footer?: ReactNode
  precision?: string | undefined
  anchorRef?: RefObject<HTMLElement | null>
  className?: string
} & OptionsData<T>) => {
  const [position, setPosition] = useState<{
    top: number
    left: number
    width: number
  } | null>(null)
  const [conteneur, setConteneur] = useState<HTMLElement | null>(null)
  const propositions = useRef<HTMLDivElement>(null)
  const messageVide = useRef<HTMLDivElement>(null)
  const [annonceVide, setAnnonceVide] = useState('')

  useEffect(() => setAnnonceVide(messageVide.current?.textContent ?? ''))

  useEffect(
    () => setConteneur(fenetreDe(anchorRef?.current) ?? document.body),
    [anchorRef],
  )

  useEffect(() => {
    if (!(anchorRef?.current && isOpen)) {
      setPosition(null)
      return
    }

    const updatePosition = () => {
      const rect = anchorRef.current?.getBoundingClientRect()
      if (rect) {
        const origine = origineDe(anchorRef.current)
        setPosition({
          top: rect.bottom - origine.top,
          left: rect.left - origine.left,
          width: rect.width,
        })
      }
    }

    updatePosition()
    window.addEventListener('scroll', updatePosition, true)
    window.addEventListener('resize', updatePosition)

    return () => {
      window.removeEventListener('scroll', updatePosition, true)
      window.removeEventListener('resize', updatePosition)
    }
  }, [anchorRef, isOpen])

  const isHighlighted = (item: T) =>
    highlightedItem != null && itemToKey(item) === itemToKey(highlightedItem)

  const isSelected = (item: T) =>
    selectedItem != null && itemToKey(item) === itemToKey(selectedItem)

  const proprietesDeLaListe = getMenuProps?.()
  const { ref, ...listeProps } = proprietesDeLaListe ?? {}

  const listeId = proprietesDeLaListe?.id

  useEffect(() => {
    const groupe = propositions.current
    if (groupe === null || !isOpen) {
      return
    }

    const fermerEnSortant = ({ relatedTarget }: FocusEvent) => {
      if (relatedTarget instanceof Node && groupe.contains(relatedTarget)) {
        return
      }
      fermer?.()
    }
    const revenirAuChamp = ({ key }: KeyboardEvent) => {
      if (key !== 'Escape') {
        return
      }
      document
        .querySelector<HTMLInputElement>(`[aria-controls="${listeId}"]`)
        ?.focus()
      fermer?.()
    }

    groupe.addEventListener('focusout', fermerEnSortant)
    groupe.addEventListener('keydown', revenirAuChamp)
    return () => {
      groupe.removeEventListener('focusout', fermerEnSortant)
      groupe.removeEventListener('keydown', revenirAuChamp)
    }
  }, [isOpen, fermer, listeId])

  const menuContent = (
    <div
      ref={propositions}
      className={classNames(
        'fr-menu-options',
        className,
        !(isOpen && (items.length > 0 || showEmpty || footer != null)) &&
          'hidden',
      )}
      style={
        anchorRef && position
          ? {
              position: 'fixed',
              top: position.top,
              left: position.left,
              width: position.width,
            }
          : undefined
      }
    >
      <div ref={ref} className="fr-menu-options__list">
        <ul {...listeProps} className="fr-p-0 fr-m-0">
          {isOpen &&
            items.map(
              (item: T, index: number): ReactNode => (
                <li
                  {...getItemProps?.({ item, index })}
                  key={itemToKey(item)}
                  className={classNames(
                    'fr-menu-options__item',
                    isHighlighted(item) &&
                      'fr-menu-options__item--active fr-background-alt--grey',
                    isSelected(item) && 'fr-text-label--blue-france',
                  )}
                >
                  {renderItem({
                    item,
                    index,
                    isHighlighted: isHighlighted(item),
                    isSelected: isSelected(item),
                  })}
                </li>
              ),
            )}
        </ul>
        {isOpen && items.length === 0 && children && (
          <div ref={messageVide} className="fr-menu-options__item">
            {children}
          </div>
        )}
        {isOpen && footer && (
          <div className="fr-menu-options__item">{footer}</div>
        )}
      </div>
    </div>
  )

  const statut = statutDesOptions({
    ouverte: isOpen,
    nombre: items.length,
    messageSiVide: children != null,
    precision,
  })

  return (
    <>
      <p role="status" className="fr-sr-only">
        {statut === '' ? annonceVide : statut}
      </p>
      {anchorRef && conteneur
        ? createPortal(menuContent, conteneur)
        : menuContent}
    </>
  )
}

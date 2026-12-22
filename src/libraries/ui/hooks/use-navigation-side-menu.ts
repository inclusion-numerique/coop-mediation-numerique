'use client'

import type { SideMenuProps } from '@codegouvfr/react-dsfr/SideMenu'
import { useEffect, useMemo, useState } from 'react'
import { onlyDefinedAndNotNull } from '@/libraries/collections'
import { isBrowser } from '@/libraries/navigateur'

const getIdFromItem = (item: SideMenuProps.Item): string | null =>
  'linkProps' in item
    ? (item.linkProps?.href?.toString().slice(1) ?? null)
    : null

const getIdsFromItem = (item: SideMenuProps.Item): string[] => {
  const rootId = getIdFromItem(item)

  if (!('items' in item)) {
    return rootId ? [rootId] : []
  }

  return rootId
    ? [rootId, ...item.items.flatMap(getIdsFromItem)]
    : item.items.flatMap(getIdsFromItem)
}

const observerLaNavigation = (
  navigableItemIds: readonly string[],
  intersectionThreshold: number,
  setActiveId: (id: string) => void,
): (() => void) | undefined => {
  const hasIOSupport = Boolean(window.IntersectionObserver)

  if (!hasIOSupport) {
    return undefined
  }

  const elements = navigableItemIds
    .map((id) => (id === '' ? document.body : document.getElementById(id)))
    .filter(onlyDefinedAndNotNull)

  if (elements.length === 0) {
    return undefined
  }

  const visibilites = {
    courantes: new Map(navigableItemIds.map((id) => [id, false])),
  }

  const observer = new IntersectionObserver(
    (entries) => {
      visibilites.courantes = new Map([
        ...visibilites.courantes,
        ...entries.map((entry): [string, boolean] => [
          entry.target.id,
          entry.isIntersecting,
        ]),
      ])

      const premierVisible = [...visibilites.courantes].find(
        ([, isVisible]) => isVisible,
      )
      if (premierVisible) {
        setActiveId(premierVisible[0])
      }
    },
    {
      threshold: intersectionThreshold,
    },
  )
  elements.map((element) => observer.observe(element))
  return () => observer.disconnect()
}

/**
 * This will use all the link items with an href starting with # to compute the active item
 */
export const useNavigationSideMenu = ({
  contentId,
  items,
  intersectionThreshold = 0.1,
}: {
  contentId: string
  items: SideMenuProps.Item[]
  intersectionThreshold?: number
}) => {
  const [contentElement, setContentElement] = useState<HTMLElement | null>(
    isBrowser ? document.getElementById(contentId) : null,
  )

  // Need a use effect to get the element after first render
  useEffect(() => {
    setContentElement(document.getElementById(contentId))
  }, [contentId])

  const navigableItemIds = useMemo(
    () => items.flatMap(getIdsFromItem).filter(onlyDefinedAndNotNull),
    [items],
  )

  // Used to not retrigger the observer with same id list
  const navigableItemsMemoKey = useMemo(
    () => navigableItemIds.join('-'),
    [navigableItemIds],
  )

  const [activeId, setActiveId] = useState<string | null>(
    navigableItemIds[0] ?? null,
  )

  // biome-ignore lint/correctness/useExhaustiveDependencies: we want the effect to run when contentEllement or navigaleItemsMemoKey change
  useEffect(() => {
    return observerLaNavigation(
      navigableItemIds,
      intersectionThreshold,
      setActiveId,
    )
  }, [contentElement, navigableItemsMemoKey, intersectionThreshold])

  return { activeId, activeHref: `#${activeId}` }
}

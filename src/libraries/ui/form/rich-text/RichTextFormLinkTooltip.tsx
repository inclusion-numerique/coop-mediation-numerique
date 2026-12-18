'use client'

import { useState } from 'react'
import { useOnDiff } from '@/libraries/ui/hooks'

const tooltipTopOffset = 40

type Infobulle = {
  url: string
  top: number
  left: number
  right: number
}

const positionDeLInfobulle = (element: HTMLAnchorElement): Infobulle | null => {
  const parent = element.offsetParent
  if (!parent) {
    return null
  }
  const parentRect = parent.getBoundingClientRect()
  const elementRect = element.getBoundingClientRect()

  return {
    url: element.getAttribute('href') ?? '',
    top:
      tooltipTopOffset + elementRect.height + elementRect.top - parentRect.top,
    left: elementRect.left - parentRect.left,
    right: parentRect.right - elementRect.right,
  }
}

const RichTextFormLinkTooltip = ({
  element,
}: {
  element: HTMLAnchorElement | null
}) => {
  const [tooltipInfo, setTooltipInfo] = useState<Infobulle | null>(null)
  const [isHover, setIsHover] = useState(false)

  useOnDiff(element, () => {
    const position = element ? positionDeLInfobulle(element) : null
    if (position) {
      setTooltipInfo(position)
    }
  })

  if (!(tooltipInfo && (element || isHover))) {
    return null
  }
  const { url, top, left, right } = tooltipInfo

  return (
    <div
      className="texte-riche__infobulle-de-lien"
      style={
        left > right
          ? { top, right }
          : {
              top,
              left,
            }
      }
    >
      <a
        href={url}
        target="_blank"
        className="fr-text--xs texte-riche__url"
        rel="noreferrer"
        onMouseEnter={() => setIsHover(true)}
        onMouseLeave={() => setIsHover(false)}
      >
        {url}
      </a>
    </div>
  )
}

export default RichTextFormLinkTooltip

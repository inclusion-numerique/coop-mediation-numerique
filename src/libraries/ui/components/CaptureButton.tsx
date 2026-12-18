'use client'

import Button, { type ButtonProps } from '@codegouvfr/react-dsfr/Button'
import { snapdom } from '@zumer/snapdom'
import type { MouseEvent, RefObject } from 'react'

const downloadName = (captureName: string, includeDate: boolean) =>
  `${[captureName, includeDate && Date.now()].filter(Boolean).join('-')}.png`

const filter = (node: Element) =>
  node instanceof HTMLElement ? !node.classList.contains('fr-no-print') : true

const downloadCapture =
  (captureName: string, includeDate: boolean) => (blob: Blob | null) => {
    if (!blob) {
      return
    }
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = downloadName(captureName, includeDate)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

const sansLesElementsExclus = async (zone: HTMLElement) => {
  zone.classList.add('capture-en-cours')
  try {
    return await snapdom.toCanvas(zone, { filter })
  } finally {
    zone.classList.remove('capture-en-cours')
  }
}

type CaptureButtonProps = ButtonProps.Common &
  ButtonProps.IconOnly & {
    captureRef: RefObject<HTMLDivElement | null>
    captureName: string
    includeDate?: boolean
  }

export const CaptureButton = ({
  captureRef,
  captureName,
  includeDate = true,
  title,
  iconId,
  ...commonProps
}: CaptureButtonProps) => {
  const telecharger = async (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    if (!captureRef.current) {
      return
    }
    const canvas = await sansLesElementsExclus(captureRef.current)
    canvas.toBlob(downloadCapture(captureName, includeDate), 'image/png', 1.0)
  }

  const nom = `${title} (PNG)`

  return (
    <Button
      {...commonProps}
      title={nom}
      iconId={iconId}
      linkProps={{
        href: `#${captureName}`,
        download: downloadName(captureName, false),
        prefetch: false,
        onClick: telecharger,
      }}
    />
  )
}

'use client'

import { type ReactNode, useRef } from 'react'
import { CaptureButton } from '@/libraries/ui/components'

export const BlocCapturable = ({
  className,
  nomDeLaCapture,
  titreDeLaCapture,
  children,
}: {
  className: string
  nomDeLaCapture: string
  titreDeLaCapture: string
  children: ReactNode
}) => {
  const capture = useRef<HTMLDivElement | null>(null)

  return (
    <div ref={capture} className={className}>
      <span className="fr-no-print fr-position-absolute fr-top-0 fr-right-0 fr-p-4v">
        <CaptureButton
          captureRef={capture}
          captureName={nomDeLaCapture}
          title={titreDeLaCapture}
          iconId="fr-icon-download-line"
          size="small"
          priority="tertiary no outline"
        />
      </span>
      {children}
    </div>
  )
}

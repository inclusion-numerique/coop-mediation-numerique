'use client'

import { useEffect } from 'react'
import { signaler } from '@/configuration/telemetry'
import { ErreurGenerale } from '@/features/navigation/ui/slots/ErreurGenerale.slot'

const GlobalError = ({ error }: { error: Error & { digest?: string } }) => {
  useEffect(() => {
    signaler(error)
  }, [error])

  return (
    <html lang="fr">
      <body>
        <ErreurGenerale />
      </body>
    </html>
  )
}

export default GlobalError

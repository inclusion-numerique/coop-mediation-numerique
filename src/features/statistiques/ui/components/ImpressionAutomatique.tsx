'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect } from 'react'

const DELAI_AVANT_L_IMPRESSION_EN_MS = 1000

export const ImpressionAutomatique = () => {
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    const shouldPrint = searchParams.get('print') === 'true'
    if (!shouldPrint) {
      return
    }

    const timer = setTimeout(() => {
      window.print()
      router.back()
    }, DELAI_AVANT_L_IMPRESSION_EN_MS)

    return () => clearTimeout(timer)
  }, [searchParams, router])

  return null
}

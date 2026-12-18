'use client'

import type { AnyFormApi } from '@tanstack/react-form'
import type { FormEvent } from 'react'
import { scrollToError } from '@/libraries/ui/hooks'

const rendreLeFocusPerdu = (element: Element | null) => {
  if (document.activeElement !== document.body) {
    return
  }
  if (element instanceof HTMLElement) {
    element.focus({ preventScroll: true })
  }
}

export const handleSubmit =
  (form: AnyFormApi) => async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    event.stopPropagation()
    const elementActif = document.activeElement
    await form.handleSubmit()
    scrollToError()
    rendreLeFocusPerdu(elementActif)
  }

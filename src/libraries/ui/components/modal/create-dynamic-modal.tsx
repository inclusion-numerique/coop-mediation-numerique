'use client'

import { createModal } from '@codegouvfr/react-dsfr/Modal'
import { create } from 'zustand'

const TENTATIVES_D_OUVERTURE_AVANT_ECHEC = 25
const DELAI_ENTRE_DEUX_TENTATIVES_D_OUVERTURE_EN_MS = 200

type DynamicModalState<T> = {
  state: T
  setState: (state: T) => void
}

export const createDynamicModal = <T,>({
  id,
  isOpenedByDefault,
  initialState,
}: {
  id: string
  isOpenedByDefault: boolean
  initialState: T
}) => {
  const createModalReturn = createModal({
    id,
    isOpenedByDefault,
  })

  const useModalStore = create<DynamicModalState<T>>((set) => ({
    state: initialState,
    setState: (state: T) => set({ state }),
  }))

  const useState = () => useModalStore((state) => state.state)

  const useOpen = () => {
    const setState = useModalStore((state) => state.setState)
    return (openState: T) => {
      setState(openState)
      const openIfBound = (retries: number) => {
        try {
          createModalReturn.open()
        } catch (error) {
          if (retries > 0) {
            setTimeout(
              () => openIfBound(retries - 1),
              DELAI_ENTRE_DEUX_TENTATIVES_D_OUVERTURE_EN_MS,
            )
            return
          }
          throw error
        }
      }
      openIfBound(TENTATIVES_D_OUVERTURE_AVANT_ECHEC)
    }
  }

  return { ...createModalReturn, useOpen, useState }
}

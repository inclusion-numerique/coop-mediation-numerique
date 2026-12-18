'use client'

import { useFieldContext } from '../form-context'

export const useChamp = <T>() => {
  const { name, state, setMeta, handleBlur, handleChange } =
    useFieldContext<T>()

  const garderLErreurDEnvoi = () => {
    const { errorMap, errorSourceMap } = state.meta
    if (errorMap.onSubmit === undefined) {
      return
    }

    setMeta((meta) => ({
      ...meta,
      errorMap: { ...meta.errorMap, onSubmit: errorMap.onSubmit },
      errorSourceMap: {
        ...meta.errorSourceMap,
        ...(errorSourceMap.onSubmit === undefined
          ? {}
          : { onSubmit: errorSourceMap.onSubmit }),
      },
    }))
  }

  return {
    name,
    state,
    handleChange,
    handleBlur: () => {
      handleBlur()
      garderLErreurDEnvoi()
    },
  }
}

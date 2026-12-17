import type { ComponentProps } from 'react'
import { contentId } from '@/libraries/liens-d-evitement'

const ContenuPrincipal = (proprietes: Omit<ComponentProps<'main'>, 'id'>) => (
  <main {...proprietes} id={contentId} role="main" />
)

export default ContenuPrincipal

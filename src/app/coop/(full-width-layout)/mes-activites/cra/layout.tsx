import type { PropsWithChildren } from 'react'
import { LierLaDeconnexion } from '@/features/authentification/abilities/se-deconnecter/ui/slots/LierLaDeconnexion.slot'

const Layout = ({ children }: PropsWithChildren) => (
  <LierLaDeconnexion>{children}</LierLaDeconnexion>
)

export default Layout

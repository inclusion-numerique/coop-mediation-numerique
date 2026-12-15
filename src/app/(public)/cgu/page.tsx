import type { Metadata } from 'next'
import { metadataTitle } from '@/configuration/projet'
import { CguPage } from '@/features/legal/ui/pages/CguPage'

export const metadata: Metadata = {
  title: metadataTitle('Conditions générales d’utilisation'),
}

const Page = () => <CguPage />

export default Page

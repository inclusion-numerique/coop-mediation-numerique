import type { Metadata } from 'next'
import { metadataTitle } from '@/configuration/projet'
import { NotFoundError } from '@/features/navigation/ui/slots/ServerError.slot'

export const metadata: Metadata = {
  title: metadataTitle('Page non trouvée'),
}

const PageNonTrouvee = () => <NotFoundError />

export default PageNonTrouvee

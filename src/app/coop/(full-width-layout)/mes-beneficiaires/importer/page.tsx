import type { Metadata } from 'next'
import { metadataTitle } from '@/configuration/projet'
import { ImporterBeneficiairesPage } from '@/features/beneficiaire/abilities/importer-beneficiaires/ui/pages/ImporterBeneficiairesPage'

export const metadata: Metadata = {
  title: metadataTitle('Importer des bénéficiaires'),
}

const ImporterPage = () => <ImporterBeneficiairesPage />

export default ImporterPage

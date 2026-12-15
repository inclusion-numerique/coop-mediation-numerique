import type { Metadata } from 'next'
import { metadataTitle } from '@/configuration/projet'
import { ImporterBeneficiairesErreurPage } from '@/features/beneficiaire/abilities/importer-beneficiaires/ui/pages/ImporterBeneficiairesErreurPage'

export const metadata: Metadata = {
  title: metadataTitle('Erreur d’import de bénéficiaires'),
}

export const dynamic = 'force-dynamic'
export const revalidate = 0

const ImportErreurPage = () => <ImporterBeneficiairesErreurPage />

export default ImportErreurPage

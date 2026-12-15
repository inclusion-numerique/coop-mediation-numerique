import type { Metadata } from 'next'
import { importerBeneficiairesAction } from '@/app/_actions/beneficiaire/importer-beneficiaires.action'
import { metadataTitle } from '@/configuration/projet'
import { ImporterBeneficiairesAnalysePage } from '@/features/beneficiaire/abilities/importer-beneficiaires/ui/pages/ImporterBeneficiairesAnalysePage'

export const metadata: Metadata = {
  title: metadataTitle('Vérifier l’import de bénéficiaires'),
}

export const dynamic = 'force-dynamic'
export const revalidate = 0

const AnalysePage = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params

  return (
    <ImporterBeneficiairesAnalysePage
      analysisId={id}
      importer={importerBeneficiairesAction}
    />
  )
}

export default AnalysePage

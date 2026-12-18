'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import classNames from 'classnames'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { useAnalyseDeLImport } from '@/features/beneficiaire/abilities/importer-beneficiaires/ui/hooks/use-analyse-de-l-import'
import { pluriel } from '@/libraries/pluriel'
import { buttonLoadingClassname } from '@/libraries/ui/utils'
import {
  type ImporterBeneficiaires,
  useConfirmationDeLImport,
} from '../hooks/use-confirmation-de-l-import'
import { BilanDeLAnalyse } from './BilanDeLAnalyse'
import { TableauDeLAnalyse } from './TableauDeLAnalyse'

const ImportBeneficiairesAnalyseContent = ({
  analysisId,
  importer,
}: {
  analysisId: string
  importer: ImporterBeneficiaires
}) => {
  const analysisResponse = useAnalyseDeLImport(analysisId)

  const router = useRouter()

  useEffect(() => {
    if (!analysisResponse) {
      router.push(`/coop/mes-beneficiaires/importer/erreur`)
      return
    }

    if (analysisResponse.analysis.rows.length === 0) {
      router.push(
        `/coop/mes-beneficiaires/importer/erreur?message=Aucun bénéficiaire détecté`,
      )
    }
  }, [analysisResponse, router.push])

  const { pending, onConfirm } = useConfirmationDeLImport(
    importer,
    analysisResponse,
  )

  if (!analysisResponse || analysisResponse.analysis.rows.length === 0) {
    return null
  }

  const {
    analysis: { rows, status },
  } = analysisResponse

  return (
    <>
      <p className="fr-text--lg fr-text--bold fr-mb-6v">
        Nous avons détecté{' '}
        <span className="fr-text-title--blue-france">
          {rows.length} {pluriel(rows.length, 'bénéficiaire', 'bénéficiaires')}
        </span>
      </p>
      <BilanDeLAnalyse rows={rows} status={status} />
      <TableauDeLAnalyse rows={rows} />
      <div className="fr-btns-group fr-mt-12v">
        <Button
          type="button"
          priority="primary"
          {...buttonLoadingClassname(pending)}
          onClick={onConfirm}
        >
          Valider l’import
        </Button>
        <Button
          priority="secondary"
          linkProps={{ href: '/coop/mes-beneficiaires/importer' }}
          className={classNames(pending && 'fr-btn--disabled')}
        >
          Retour au choix du fichier
        </Button>
      </div>
    </>
  )
}

export default ImportBeneficiairesAnalyseContent

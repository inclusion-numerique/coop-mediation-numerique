import Notice from '@codegouvfr/react-dsfr/Notice'
import type { AnalyseResponse } from '@/features/beneficiaire/abilities/importer-beneficiaires/domain/analyse-de-l-import'
import { pluriel } from '@/libraries/pluriel'

export const BilanDeLAnalyse = ({
  rows,
  status,
}: Pick<AnalyseResponse['analysis'], 'rows' | 'status'>) => {
  const errorsCount = rows.filter((row) => row.errors).length

  return status === 'ok' ? (
    <Notice className="fr-notice--success" title="Aucune erreur détectée" />
  ) : (
    <div className="fr-notice fr-notice--error">
      <div className="fr-container">
        <div className="fr-notice__body ">
          <p className="fr-notice__title fr-text--lg fr-text--bold fr-mb-1v ">
            {errorsCount}{' '}
            {pluriel(
              errorsCount,
              'bénéficiaire contient',
              'bénéficiaires contiennent',
            )}{' '}
            des erreurs
          </p>
          <p className="fr-text--sm fr-mb-0 ">
            Nous vous conseillons d’annuler l’import, de les corriger dans votre
            fichier Excel puis de ré-importer le fichier.
          </p>
        </div>
      </div>
    </div>
  )
}

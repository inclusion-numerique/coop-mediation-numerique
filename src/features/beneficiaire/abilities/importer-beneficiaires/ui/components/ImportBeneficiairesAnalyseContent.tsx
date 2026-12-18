'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import Notice from '@codegouvfr/react-dsfr/Notice'
import classNames from 'classnames'
import { useRouter } from 'next/navigation'
import { type PropsWithChildren, useEffect, useState } from 'react'
import type { AnalyseResponse } from '@/features/beneficiaire/abilities/importer-beneficiaires/domain/analyse-de-l-import'
import { useAnalyseDeLImport } from '@/features/beneficiaire/abilities/importer-beneficiaires/ui/hooks/use-analyse-de-l-import'
import {
  type MesureDesBeneficiaires,
  mesuresDeLImport,
} from '@/features/beneficiaire/ui/presenters/mesures-des-beneficiaires.presenter'
import {
  avecRepliReseau,
  ECHECS_TRANSVERSES,
  type ServerActionResult,
} from '@/libraries/nextjs'
import { type Mesurer, mesurer } from '@/libraries/nextjs/mesure'
import { pluriel } from '@/libraries/pluriel'
import { createToast } from '@/libraries/ui/toast'
import { buttonLoadingClassname } from '@/libraries/ui/utils'

export type ImporterBeneficiaires = (
  analysis: AnalyseResponse['analysis'],
) => Promise<ServerActionResult<{ importes: number }>>

const analysisTableHeaders = [
  'Statut',
  'Nom',
  'Prénom',
  'Année de naissance',
  'Commune de résidence',
  'E-mail',
  'Genre',
  'Notes supplémentaires',
]

const communeHeaderIndex = 4
const COLONNES_DE_LA_COMMUNE = 3

const AnalysisTableCell = ({
  error,
  children,
}: PropsWithChildren<{ error?: string | null | undefined }>) => (
  <td
    className={classNames(
      Boolean(error) && 'fr-beneficiaire-import-cell-error',
    )}
  >
    {children}
    {Boolean(error) && (
      <span className="fr-display-block fr-text--xs fr-text--regular fr-mb-0">
        {error}
      </span>
    )}
  </td>
)

const StatutDeLaLigne = ({ enErreur }: { enErreur: boolean }) => (
  <span
    className={classNames(
      'fr-badge',
      enErreur ? 'fr-badge--error' : 'fr-badge--success',
    )}
    style={{ width: 28 }}
  >
    <span className="fr-sr-only">{enErreur ? 'Erreur' : 'Valide'}</span>
  </span>
)

const mesurerLesBeneficiaires: Mesurer<MesureDesBeneficiaires> = mesurer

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

  const [pending, setPending] = useState(false)

  if (!analysisResponse || analysisResponse.analysis.rows.length === 0) {
    return null
  }

  const {
    analysis: { rows, status },
  } = analysisResponse

  const onConfirm = async () => {
    setPending(true)
    const result = await avecRepliReseau(importer)(analysisResponse.analysis)

    if (!result.success) {
      setPending(false)
      createToast({
        priority: 'error',
        message: ECHECS_TRANSVERSES[result.error.code],
      })
      return
    }

    mesuresDeLImport({
      lignes: rows.length,
      refusees: rows.filter((row) => row.errors).length,
    }).forEach(mesurerLesBeneficiaires)
    createToast({
      priority: 'success',
      message: `${result.data.importes} ${pluriel(
        result.data.importes,
        'bénéficiaire importé',
        'bénéficiaires importés',
      )}`,
    })
    router.push(`/coop/mes-beneficiaires`)
  }

  const loading = pending

  const errorsCount = rows.reduce(
    (count, row) => (row.errors ? count + 1 : count),
    0,
  )

  return (
    <>
      <p className="fr-text--lg fr-text--bold fr-mb-6v">
        Nous avons détecté{' '}
        <span className="fr-text-title--blue-france">
          {rows.length} {pluriel(rows.length, 'bénéficiaire', 'bénéficiaires')}
        </span>
      </p>
      {status === 'ok' ? (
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
                Nous vous conseillons d’annuler l’import, de les corriger dans
                votre fichier Excel puis de ré-importer le fichier.
              </p>
            </div>
          </div>
        </div>
      )}
      <section
        aria-label="Bénéficiaires du fichier"
        tabIndex={0}
        className={classNames('fr-beneficiaire-import-table', 'fr-mt-6v')}
      >
        <div className={classNames('fr-table')} data-fr-js-table="true">
          <div className={classNames('fr-table__wrapper')}>
            <div className={classNames('fr-table__container')}>
              <div className={classNames('fr-table__content')}>
                <table
                  aria-label="Bénéficiaires à importer"
                  data-fr-js-table-element="true"
                >
                  <thead>
                    <tr>
                      {analysisTableHeaders.map((header, index) => (
                        <th
                          scope="col"
                          key={header}
                          colSpan={
                            communeHeaderIndex === index
                              ? COLONNES_DE_LA_COMMUNE
                              : undefined
                          }
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, index) => (
                      <tr key={index}>
                        <td>
                          <StatutDeLaLigne enErreur={Boolean(row.errors)} />
                        </td>
                        <AnalysisTableCell error={row.errors?.nom}>
                          {row.values.nom}
                        </AnalysisTableCell>
                        <AnalysisTableCell error={row.errors?.prenom}>
                          {row.values.prenom}
                        </AnalysisTableCell>
                        <AnalysisTableCell error={row.errors?.anneeNaissance}>
                          {row.values.anneeNaissance}
                        </AnalysisTableCell>
                        <AnalysisTableCell error={row.errors?.communeCodeInsee}>
                          {row.values.communeCodeInsee}
                        </AnalysisTableCell>
                        <AnalysisTableCell error={row.errors?.communeNom}>
                          {row.values.communeNom}
                        </AnalysisTableCell>
                        <AnalysisTableCell
                          error={row.errors?.communeCodePostal}
                        >
                          {row.values.communeCodePostal}
                        </AnalysisTableCell>
                        <AnalysisTableCell error={row.errors?.email}>
                          {row.values.email}
                        </AnalysisTableCell>
                        <AnalysisTableCell error={row.errors?.genre}>
                          {row.values.genre}
                        </AnalysisTableCell>
                        <AnalysisTableCell
                          error={row.errors?.notesSupplementaires}
                        >
                          {row.values.notesSupplementaires}
                        </AnalysisTableCell>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>
      <div className="fr-btns-group fr-mt-12v">
        <Button
          type="button"
          priority="primary"
          {...buttonLoadingClassname(loading)}
          onClick={onConfirm}
        >
          Valider l’import
        </Button>
        <Button
          priority="secondary"
          linkProps={{ href: '/coop/mes-beneficiaires/importer' }}
          className={classNames(loading && 'fr-btn--disabled')}
        >
          Retour au choix du fichier
        </Button>
      </div>
    </>
  )
}

export default ImportBeneficiairesAnalyseContent

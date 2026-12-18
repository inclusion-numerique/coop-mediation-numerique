'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import { createModal } from '@codegouvfr/react-dsfr/Modal'
import Tag from '@codegouvfr/react-dsfr/Tag'
import { use } from 'react'
import {
  hrefDeLExportDesAccompagnements,
  hrefDeLExportDesStatistiques,
} from '@/features/statistiques/ui/presenters/liens.presenter'
import { routeConstruite } from '@/libraries/nextjs'
import { type Mesurer, mesurer } from '@/libraries/nextjs/mesure'
import { numberToString } from '@/libraries/nombre'
import { createToast } from '@/libraries/ui/toast'
import { useImpressionPrete } from '../hooks/use-impression-prete'
import {
  type ExportDesStatistiques,
  type MesureDesStatistiques,
  mesureDeLExport,
} from '../presenters/mesures-des-statistiques.presenter'

const mesurerLesStatistiques: Mesurer<MesureDesStatistiques> = mesurer

const ExportStatistiquesModal = createModal({
  id: 'export-statistiques',
  isOpenedByDefault: false,
})

export const ExportStatistiques = ({
  libelles,
  requete,
  accompagnementsCount,
  exportListAccompagnements = true,
  exportStatistiques = true,
  publicExportId,
  title = 'Exports des accompagnements',
  emptyFilterMessage = 'Vous n’avez pas appliqué de filtre, tous les accompagnements seront exportés.',
}: {
  libelles: readonly string[]
  requete: string
  accompagnementsCount: Promise<number>
  exportListAccompagnements?: boolean
  exportStatistiques?: boolean
  publicExportId?: string
  title?: string
  emptyFilterMessage?: string
}) => {
  const nombreDAccompagnements = use(accompagnementsCount)
  const impressionPrete = useImpressionPrete()
  const lienDeTelechargement = (
    exportPath: string,
    message: string,
    format: ExportDesStatistiques,
  ) => ({
    href: routeConstruite(
      requete === '' ? exportPath : `${exportPath}?${requete}`,
    ),
    download: true,
    prefetch: false,
    onClick: () => {
      mesurerLesStatistiques(mesureDeLExport(format))
      ExportStatistiquesModal.close()
      createToast({ priority: 'success', message })
    },
  })

  const exportDesAccompagnements = lienDeTelechargement(
    hrefDeLExportDesAccompagnements(publicExportId),
    `Le téléchargement de vos ${numberToString(nombreDAccompagnements)} accompagnements est en cours.`,
    'activities',
  )

  const exportDesStatistiques = lienDeTelechargement(
    hrefDeLExportDesStatistiques(publicExportId),
    'Le téléchargement de vos statistiques est en cours.',
    'statistics',
  )

  const onExportStatistiquesPdf = () => {
    mesurerLesStatistiques(mesureDeLExport('pdf'))
    ExportStatistiquesModal.close()
    window.print()
    createToast({
      priority: 'success',
      message: 'Le téléchargement de vos statistiques est en cours.',
    })
  }

  return (
    <>
      <Button
        {...ExportStatistiquesModal.buttonProps}
        priority="secondary"
        iconId="fr-icon-download-line"
        iconPosition="right"
        disabled={nombreDAccompagnements === 0 || !impressionPrete}
      >
        Exporter
      </Button>
      <ExportStatistiquesModal.Component title={title}>
        {libelles.length > 0 ? (
          <div className="fr-my-6v">
            <p className="fr-mb-2v">
              Vous avez appliqué les filtres suivants&nbsp;:
            </p>
            <ul className="fr-tags-group">
              {libelles.map((libelle) => (
                <li className="fr-line-height-1" key={libelle}>
                  <Tag small>{libelle}</Tag>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="fr-my-6v">{emptyFilterMessage}</p>
        )}
        {exportListAccompagnements && (
          <>
            <p className="fr-text-label--blue-france fr-text--sm">
              <strong>{nombreDAccompagnements}</strong> accompagnements prêts à
              être exportés
            </p>
            <div className="fr-border fr-py-4v fr-px-6v fr-flex fr-flex-wrap fr-align-items-center fr-flex-gap-4v fr-flex-grow-1 fr-mt-4v fr-border-radius--8">
              <div
                className="fr-background-alt--blue-france fr-p-3v fr-border-radius--8 fr-flex"
                aria-hidden="true"
              >
                <div className="fr-icon-table-line fr-line-height-1 fr-text-label--blue-france"></div>
              </div>
              <p className="fr-flex fr-align-items-center fr-justify-content-start fr-text--medium fr-mb-0 fr-flex-grow-1">
                Liste des accompagnements
              </p>
              <Button
                priority="tertiary no outline"
                iconId="fr-icon-download-line"
                iconPosition="right"
                linkProps={exportDesAccompagnements}
              >
                Tableur (xlsx)
                <span className="fr-sr-only">
                  &nbsp;: liste des accompagnements
                </span>
              </Button>
            </div>
          </>
        )}
        {exportStatistiques && (
          <div className="fr-border fr-py-4v fr-px-6v fr-flex fr-flex-wrap fr-align-items-center fr-flex-gap-4v fr-flex-grow-1 fr-mt-4v fr-border-radius--8">
            <div
              className="fr-background-alt--blue-france fr-p-3v fr-border-radius--8 fr-flex"
              aria-hidden="true"
            >
              <div className="fr-icon-chat-poll-fill fr-line-height-1 fr-text-label--blue-france"></div>
            </div>
            <p className="fr-flex fr-align-items-center fr-justify-content-start fr-text--medium fr-mb-0 fr-flex-grow-1">
              Statistiques
            </p>
            <Button
              priority="tertiary no outline"
              iconId="fr-icon-download-line"
              iconPosition="right"
              onClick={onExportStatistiquesPdf}
            >
              PDF<span className="fr-sr-only">&nbsp;: statistiques</span>
            </Button>
            <Button
              priority="tertiary no outline"
              iconId="fr-icon-download-line"
              iconPosition="right"
              linkProps={exportDesStatistiques}
            >
              Tableur (xlsx)
              <span className="fr-sr-only">&nbsp;: statistiques</span>
            </Button>
          </div>
        )}
      </ExportStatistiquesModal.Component>
    </>
  )
}

export const ExportStatistiquesEnAttente = ({
  title = 'Exports des accompagnements',
}: {
  title?: string
}) => (
  <Button
    title={title}
    priority="secondary"
    iconId="fr-icon-download-line"
    iconPosition="right"
    disabled
  >
    Exporter
  </Button>
)

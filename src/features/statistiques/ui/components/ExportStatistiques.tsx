'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import { createModal } from '@codegouvfr/react-dsfr/Modal'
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
import { FiltresDeLExport } from './FiltresDeLExport'
import { FormatDExportDesStatistiques } from './FormatDExportDesStatistiques'

const mesurerLesStatistiques: Mesurer<MesureDesStatistiques> = mesurer

const ExportStatistiquesModal = createModal({
  id: 'export-statistiques',
  isOpenedByDefault: false,
})

const lienDeTelechargement = (
  requete: string,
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

const liensDeTelechargement = ({
  requete,
  publicExportId,
  nombreDAccompagnements,
}: {
  requete: string
  publicExportId: string | undefined
  nombreDAccompagnements: number
}) => ({
  exportDesAccompagnements: lienDeTelechargement(
    requete,
    hrefDeLExportDesAccompagnements(publicExportId),
    `Le téléchargement de vos ${numberToString(nombreDAccompagnements)} accompagnements est en cours.`,
    'activities',
  ),
  exportDesStatistiques: lienDeTelechargement(
    requete,
    hrefDeLExportDesStatistiques(publicExportId),
    'Le téléchargement de vos statistiques est en cours.',
    'statistics',
  ),
})

const onExportStatistiquesPdf = () => {
  mesurerLesStatistiques(mesureDeLExport('pdf'))
  ExportStatistiquesModal.close()
  window.print()
  createToast({
    priority: 'success',
    message: 'Le téléchargement de vos statistiques est en cours.',
  })
}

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
  const { exportDesAccompagnements, exportDesStatistiques } =
    liensDeTelechargement({ requete, publicExportId, nombreDAccompagnements })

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
        <FiltresDeLExport
          libelles={libelles}
          messageSansFiltre={emptyFilterMessage}
        />
        {exportListAccompagnements && (
          <>
            <p className="fr-text-label--blue-france fr-text--sm">
              <strong>{nombreDAccompagnements}</strong> accompagnements prêts à
              être exportés
            </p>
            <FormatDExportDesStatistiques
              icone="fr-icon-table-line"
              titre="Liste des accompagnements"
            >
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
            </FormatDExportDesStatistiques>
          </>
        )}
        {exportStatistiques && (
          <FormatDExportDesStatistiques
            icone="fr-icon-chat-poll-fill"
            titre="Statistiques"
          >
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
          </FormatDExportDesStatistiques>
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

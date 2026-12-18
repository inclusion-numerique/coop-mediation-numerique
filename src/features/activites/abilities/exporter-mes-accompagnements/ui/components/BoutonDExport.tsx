'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import { createModal } from '@codegouvfr/react-dsfr/Modal'
import { numberToString } from '@/libraries/nombre'
import { pluriel } from '@/libraries/pluriel'
import { createToast } from '@/libraries/ui/toast'
import { cheminDImpressionDesStatistiques } from '../presenters/export.presenter'
import { cheminAvecRequete } from '../search-params/requete-de-l-export.search-params'
import { FiltresAppliques } from './FiltresAppliques'
import { FormatDExport } from './FormatDExport'

const ModaleDExport = createModal({
  id: 'export-des-accompagnements',
  isOpenedByDefault: false,
})

const lienDeTelechargement = (href: string, message: string) => ({
  href,
  download: true,
  prefetch: false,
  onClick: () => {
    ModaleDExport.close()
    createToast({ priority: 'success', message })
  },
})

const messageDeLExport = (nombreDAccompagnements: number): string =>
  pluriel(
    nombreDAccompagnements,
    'Le téléchargement de votre accompagnement est en cours.',
    `Le téléchargement de vos ${numberToString(nombreDAccompagnements)} accompagnements est en cours.`,
  )

export const BoutonDExport = ({
  libelles,
  requete,
  nombreDAccompagnements,
}: {
  libelles: readonly string[]
  requete: string
  nombreDAccompagnements: number
}) => {
  const exportDesAccompagnements = lienDeTelechargement(
    cheminAvecRequete('/coop/mes-activites/export', requete),
    messageDeLExport(nombreDAccompagnements),
  )
  const exportDesStatistiques = lienDeTelechargement(
    cheminAvecRequete('/coop/mes-statistiques/export', requete),
    'Le téléchargement de vos statistiques est en cours.',
  )

  return (
    <>
      <Button
        {...ModaleDExport.buttonProps}
        priority="secondary"
        iconId="fr-icon-download-line"
        iconPosition="right"
      >
        Exporter
      </Button>
      <ModaleDExport.Component title="Exports de mes accompagnements">
        <FiltresAppliques libelles={libelles} />
        <p className="fr-text-label--blue-france fr-text--sm">
          <strong>{nombreDAccompagnements}</strong>{' '}
          {pluriel(
            nombreDAccompagnements,
            'accompagnement prêt à être exporté',
            'accompagnements prêts à être exportés',
          )}
        </p>
        <FormatDExport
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
        </FormatDExport>
        <FormatDExport icone="fr-icon-chat-poll-fill" titre="Statistiques">
          <Button
            priority="tertiary no outline"
            iconId="fr-icon-download-line"
            iconPosition="right"
            linkProps={{
              href: cheminDImpressionDesStatistiques(requete),
              prefetch: false,
              onClick: ModaleDExport.close,
            }}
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
        </FormatDExport>
      </ModaleDExport.Component>
    </>
  )
}

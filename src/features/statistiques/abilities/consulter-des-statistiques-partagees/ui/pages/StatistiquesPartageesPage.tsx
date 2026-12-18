import Notice from '@codegouvfr/react-dsfr/Notice'
import Link from 'next/link'
import { Fragment, type ReactNode } from 'react'
import {
  ContenuPrincipal,
  SkipLinksPortal,
} from '@/libraries/liens-d-evitement/composants'
import {
  ExportStatistiques,
  ExportStatistiquesEnAttente,
} from '../../../../ui/components/ExportStatistiques'
import { ImpressionPreteProvider } from '../../../../ui/components/ImpressionPrete'
import { MesureDeLaConsultationPartagee } from '../../../../ui/components/MesureDeLaConsultationPartagee'
import { BlocEnAttente } from '../../../../ui/components/sections/BlocEnAttente'

export const StatistiquesPartageesPage = ({
  shareId,
  username,
  barreDeFiltres,
  filtres,
  hasCrasV1,
  accompagnementsCount,
  impression,
  generale,
  activites,
  beneficiaires,
}: {
  barreDeFiltres: (actions: ReactNode) => ReactNode
  filtres: { readonly libelles: readonly string[]; readonly requete: string }
  shareId: string
  username: string
  hasCrasV1: boolean
  accompagnementsCount: Promise<number>
  impression: ReactNode
  generale: ReactNode
  activites: ReactNode
  beneficiaires: ReactNode
}) => {
  return (
    <ImpressionPreteProvider requete={filtres.requete}>
      <MesureDeLaConsultationPartagee />
      <SkipLinksPortal />
      <Fragment key={filtres.requete}>{impression}</Fragment>
      <ContenuPrincipal className="fr-container fr-no-print fr-container--800 fr-mt-12v fr-mb-32v">
        <h1 className="fr-text-title--blue-france fr-h3 fr-mb-5v">
          Statistiques d’activités de médiation numérique de {username}
        </h1>
        <Notice
          className="fr-notice--flex fr-align-items-center fr-my-6v"
          title={
            <span className="fr-text--sm fr-text--regular fr-text-default--grey">
              Consultez sur cette page les statistiques de <b>{username}</b>{' '}
              pour mieux comprendre et suivre l’évolution de son activité. Vous
              pouvez utiliser les filtres ci-dessous afin d’affiner les
              statistiques et exporter.{' '}
              <Link
                target="_blank"
                rel="noreferrer"
                href="https://docs.numerique.gouv.fr/docs/ef6cbecf-1091-467d-8039-73dfec1d3acf/"
                className="fr-link fr-text--xs"
              >
                En savoir plus sur les statistiques
              </Link>
            </span>
          }
        />
        {barreDeFiltres(
          <div className="fr-flex fr-flex-wrap fr-justify-content-end fr-flex-gap-2v">
            <BlocEnAttente
              key={filtres.requete}
              attente={
                <ExportStatistiquesEnAttente title="Export des statistiques" />
              }
            >
              <ExportStatistiques
                libelles={filtres.libelles}
                requete={filtres.requete}
                accompagnementsCount={accompagnementsCount}
                exportListAccompagnements={false}
                publicExportId={shareId}
                title="Export des statistiques"
                emptyFilterMessage="Vous n’avez pas appliqué de filtre, l’intégralité des statistiques sera exportée."
              />
            </BlocEnAttente>
          </div>,
        )}
        {hasCrasV1 && (
          <Notice
            className="fr-notice--flex fr-align-items-center fr-mt-6v"
            title={
              <span className="fr-text--xs fr-text--regular fr-text-default--grey">
                Les activités renseignées dans l’Espace Coop (V1) sont
                maintenant visibles sur cette page statistique.{' '}
                <Link
                  target="_blank"
                  rel="noreferrer"
                  href="https://docs.numerique.gouv.fr/docs/e2e794bb-30b3-41ea-a24f-4ef5c8ec074c"
                  className="fr-link fr-text--xs"
                >
                  En savoir plus sur les activités de la V1
                </Link>
              </span>
            }
          />
        )}
        <Fragment key={filtres.requete}>
          <section className="fr-mb-6w fr-mt-6v">{generale}</section>
          <section className="fr-mb-6w">{activites}</section>
          <section className="fr-mb-6w">{beneficiaires}</section>
        </Fragment>
      </ContenuPrincipal>
    </ImpressionPreteProvider>
  )
}

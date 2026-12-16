import Notice from '@codegouvfr/react-dsfr/Notice'
import type { DetecterDoublons } from '@/features/beneficiaire/abilities/detecter-doublons/domain/ports'
import { contentId } from '@/libraries/liens-d-evitement'
import { SkipLinksPortal } from '@/libraries/liens-d-evitement/composants'
import { numberToString } from '@/libraries/nombre'
import { pluriel } from '@/libraries/pluriel'
import { BackButton, CoopBreadcrumbs } from '@/libraries/ui/components'
import BeneficiaireFusionDoublons from '../components/BeneficiaireFusionDoublons'

type BeneficiairesDoublonsPageData = Awaited<ReturnType<DetecterDoublons>>

const BeneficiairesDoublonsPage = ({
  data,
}: {
  data: BeneficiairesDoublonsPageData
}) => {
  const { count } = data

  return (
    <div className="fr-container fr-container--medium fr-mb-32v">
      <SkipLinksPortal />
      <CoopBreadcrumbs
        parents={[
          {
            label: `Mes bénéficiaires`,
            linkProps: { href: '/coop/mes-beneficiaires' },
          },
        ]}
        currentPage="Gérer les doublons"
        className="fr-mb-12v"
      />
      <main id={contentId}>
        <BackButton />
        <h1 className="fr-h3 fr-text-title--blue-france fr-mb-2v">
          Gérer les doublons de bénéficiaires
        </h1>
        <p className="fr-text-mention--grey">
          Retrouvez sur cette page vos doublons de bénéficiaires. En fusionnant
          2 bénéficiaires, leurs informations et leur historique
          d’accompagnement seront fusionnés en une seule fiche.{' '}
          <a
            href="https://docs.numerique.gouv.fr/docs/be9e9d70-17a4-42b4-a07e-7b3e95e2574e/"
            className="fr-link fr-link--sm"
            target="_blank"
            rel="noreferrer"
          >
            En savoir plus sur la fusion des doublons
          </a>
        </p>

        <div className="fr-p-4v fr-p-md-12v fr-mt-12v fr-border fr-border-radius--8">
          {count === 0 ? (
            <Notice
              className="fr-notice--success"
              title={<>Aucun doublon de bénéficiaires n’a été détecté</>}
            ></Notice>
          ) : (
            <>
              <Notice
                className="fr-notice--info"
                title={
                  <>
                    <strong>{numberToString(count)}</strong>{' '}
                    {pluriel(
                      count,
                      'doublon de bénéficiaire détecté',
                      'doublons de bénéficiaires détectés',
                    )}
                  </>
                }
              ></Notice>
              <p className="fr-mt-6v">
                Sélectionnez les bénéficiaires que vous souhaitez fusionner
                ainsi que les informations à conserver sur la fiche bénéficiaire
                fusionnée.
              </p>
              <BeneficiaireFusionDoublons data={data} />
            </>
          )}
        </div>
      </main>
    </div>
  )
}

export default BeneficiairesDoublonsPage

import Notice from '@codegouvfr/react-dsfr/Notice'
import Link from 'next/link'
import BeneficiaireForm from '@/features/beneficiaire/ui/forms/BeneficiaireForm'
import type {
  EnregistrerBeneficiaire,
  SaisieEnCours,
} from '@/features/beneficiaire/ui/hooks/use-formulaire-du-beneficiaire'
import type { EncodedState } from '@/libraries/etat-encode'
import {
  ContenuPrincipal,
  SkipLinksPortal,
} from '@/libraries/liens-d-evitement/composants'
import { ECHECS_TRANSVERSES } from '@/libraries/nextjs'
import {
  BackButton,
  CoopBreadcrumbs,
  IconInSquare,
} from '@/libraries/ui/components'

export type SaisieDuCraEncodee = EncodedState<SaisieEnCours>

export const CreerBeneficiairePage = ({
  mediateurId,
  save,
  retour,
  cra,
}: {
  mediateurId: string
  save: EnregistrerBeneficiaire
  retour?: string | undefined
  cra?: SaisieEnCours | undefined
}) => (
  <div className="fr-container fr-container--medium">
    <SkipLinksPortal />
    <CoopBreadcrumbs
      currentPage="Nouveau bénéficiaire"
      parents={[
        {
          label: 'Mes bénéficiaires',
          linkProps: {
            href: '/coop/mes-beneficiaires',
          },
        },
      ]}
    />
    <ContenuPrincipal>
      <BackButton />
      <div className="fr-flex fr-direction-column fr-direction-sm-row fr-flex-gap-6v fr-align-items-start fr-mb-12v">
        <IconInSquare iconId="fr-icon-user-add-line" size="large" />
        <div className="fr-flex-grow-1">
          <h1 className="fr-text-title--blue-france fr-mb-2v">
            Nouveau bénéficiaire
          </h1>
          <Link
            className="fr-link"
            target="_blank"
            rel="noreferrer"
            href="https://docs.numerique.gouv.fr/docs/3d5bad76-8e02-4abc-b83a-c2f2965ae5d9/"
          >
            En savoir plus sur l’usage et la protection des données de mes
            bénéficiaires.
          </Link>
        </div>
      </div>
      <Notice
        className="fr-notice--hint fr-notice--no-icon fr-notice--flex fr-border-radius--16 fr-mb-8v"
        title={
          <span className="fr-flex fr-align-items-center fr-flex-gap-8v fr-py-1w">
            <span
              className="ri-admin-line fr-mx-1w fr-text--regular"
              aria-hidden
            />

            <span>
              <span className="fr-notice__title fr-text--md fr-text-title--blue-france fr-mb-1w fr-display-block">
                N’oubliez pas d’informer vos bénéficiaires sur leurs droits
                lorsque vous collectez leurs données personnelles.
              </span>
              <span className="fr-mb-1w fr-text--regular fr-text--sm fr-text-default--grey fr-display-block">
                Un modèle de mention d’information à destination des
                bénéficiaires que vous accompagnez est à votre disposition dans
                notre centre d’aide.{' '}
                <Link
                  className="fr-link fr-text--sm"
                  href="https://docs.numerique.gouv.fr/docs/640b3331-bd9f-43a7-a6e5-95757f63d532/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Consulter via ce lien
                </Link>
              </span>
            </span>
          </span>
        }
      />
      <BeneficiaireForm
        defaultValues={{
          mediateurId,
        }}
        save={save}
        echecs={ECHECS_TRANSVERSES}
        retour={retour}
        cra={cra}
      />
    </ContenuPrincipal>
  </div>
)

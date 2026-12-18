import Badge from '@codegouvfr/react-dsfr/Badge'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { Card } from '@/libraries/ui/components'
import { ReferentStructure } from '../components/ReferentStructure'
import type { EmploiEmployeuseAffichage } from '../presenters/employeuse-emploi.presenter'

type ActeurEmploi = { structure: EmploiEmployeuseAffichage }

type ActeurStructureEmployeuseProps = {
  emploi: ActeurEmploi
  showIsLieuActiviteNotice: boolean
  showReferentStructure: boolean
  showReferentStructureConseillerNumeriqueSupportNotice: boolean
  title?: ReactNode
}

const ActeurStructureEmployeuse = ({
  emploi: {
    structure: {
      nom,
      adresseComplete,
      siret,
      rna,
      aUnReferent,
      nomReferent,
      courrielReferent,
      telephoneReferent,
    },
  },
  showIsLieuActiviteNotice,
  showReferentStructure,
  showReferentStructureConseillerNumeriqueSupportNotice,
  title,
}: ActeurStructureEmployeuseProps) => (
  <Card noBorder className="fr-border fr-border-radius--8" titleAs="div">
    {title}
    <p className="fr-text--lg fr-text--bold fr-mb-1v">{nom}</p>
    <div className="fr-text--sm fr-mb-1v fr-text-mention--grey fr-flex fr-direction-column fr-flex-gap-1v">
      {adresseComplete && (
        <p className="fr-text--sm fr-mb-0">
          <span className="ri-map-pin-2-line fr-mr-1v" aria-hidden />{' '}
          {adresseComplete}
        </p>
      )}
      {(siret || rna) && (
        <>
          {siret && (
            <p className="fr-text--sm fr-mb-0">
              <span className="fr-text--medium">SIRET</span> : {siret}
            </p>
          )}
          {rna && (
            <p className="fr-text--sm fr-mb-0">
              <span className="fr-text--medium">RNA</span> : {rna}
            </p>
          )}
        </>
      )}
    </div>
    {showIsLieuActiviteNotice && (
      <Badge className="fr-mt-6v fr-text--uppercase" noIcon severity="info">
        <span className="ri-home-office-line fr-mr-1v" aria-hidden />
        Référencé dans vos Lieux d’activité
      </Badge>
    )}
    {showReferentStructure && aUnReferent && (
      <>
        <ReferentStructure
          nomReferent={nomReferent}
          courrielReferent={courrielReferent}
          telephoneReferent={telephoneReferent}
        />
        {showReferentStructureConseillerNumeriqueSupportNotice && (
          <p className="fr-text--xs fr-text-mention--grey fr-mb-0 fr-mt-6v">
            <em>
              Si vous constatez une erreur sur les informations concernant cette
              structure, veuillez contacter le support du dispositif conseiller
              numérique&nbsp;:&nbsp;
              <Link href="mailto:conseiller-numerique@anct.gouv.fr">
                conseiller-numerique@anct.gouv.fr
              </Link>
            </em>
          </p>
        )}
      </>
    )}
  </Card>
)

export default ActeurStructureEmployeuse

'use client'

import type { ReactNode } from 'react'
import InscriptionInvalidInformationContactSupportLink from '@/features/inscription/abilities/valider/ui/components/InscriptionInvalidInformationContactSupportLink'
import ValiderInscriptionForm from '@/features/inscription/abilities/valider/ui/forms/ValiderInscriptionForm'
import InscriptionCard from '@/features/inscription/ui/components/InscriptionCard'
import ConseillerNumeriqueRoleNotice from '../components/ConseillerNumeriqueRoleNotice'
import { MaStructureEmployeuse } from '../components/MaStructureEmployeuse'
import { MesInformations } from '../components/MesInformations'
import { MesLieuxDActivite } from '../components/MesLieuxDActivite'
import { MonEquipeAuRecapitulatif } from '../components/MonEquipeAuRecapitulatif'
import type { RecapitulatifPageData } from '../presenters/recapitulatif.presenter'

const RecapitulatifPage = ({
  data: {
    user,
    mediateursCoordonnesCount,
    backHref,
    mustAcceptCgu = false,
    conseillerNumeriqueRole,
    showConseillerNumeriqueSupportLink,
    canCancelInscription,
    showInscriptionSteps,
  },
  carteEmployeuse,
  cartesDesLieux,
}: {
  data: RecapitulatifPageData
  carteEmployeuse: ReactNode
  cartesDesLieux: readonly ReactNode[]
}) => (
  <InscriptionCard
    title="Récapitulatif de vos informations"
    backHref={backHref ?? undefined}
    stepNumber={showInscriptionSteps ?? undefined}
    totalSteps={showInscriptionSteps ?? undefined}
    subtitle="Vérifiez que les informations sont exactes avant de valider votre inscription."
  >
    {conseillerNumeriqueRole ? (
      <ConseillerNumeriqueRoleNotice
        conseillerNumeriqueRole={conseillerNumeriqueRole}
      />
    ) : null}
    <MesInformations user={user} />
    {Boolean(conseillerNumeriqueRole) &&
      mediateursCoordonnesCount != null &&
      user.isConseillerNumerique && (
        <MonEquipeAuRecapitulatif nombre={mediateursCoordonnesCount} />
      )}
    {Boolean(carteEmployeuse) && (
      <MaStructureEmployeuse carte={carteEmployeuse} />
    )}
    <MesLieuxDActivite cartes={cartesDesLieux} />
    <hr className="fr-separator-12v" />
    <ValiderInscriptionForm
      mustAcceptCgu={mustAcceptCgu}
      canCancel={canCancelInscription}
    />
    {showConseillerNumeriqueSupportLink && (
      <InscriptionInvalidInformationContactSupportLink />
    )}
  </InscriptionCard>
)

export default RecapitulatifPage

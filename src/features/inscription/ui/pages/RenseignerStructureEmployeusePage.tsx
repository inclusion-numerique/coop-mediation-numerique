import type { ReactNode } from 'react'
import InscriptionCard from '@/features/inscription/ui/components/InscriptionCard'
import { IconInSquare } from '@/libraries/ui/components'

const RenseignerStructureEmployeusePage = ({
  renseignement,
}: {
  renseignement: ReactNode
}) => (
  <InscriptionCard
    title="Renseignez votre structure employeuse"
    backHref="/inscription/verifier-informations"
    stepNumber={2}
    totalSteps={3}
    nextStepTitle="Renseignez vos lieux d'activité"
  >
    <div className="fr-flex fr-align-items-center fr-flex-gap-3v fr-mb-6v">
      <IconInSquare iconId="fr-icon-building-line" size="small" />
      <h2 className="fr-h6 fr-mb-0 fr-text-title--blue-france">
        Ma structure employeuse
      </h2>
    </div>
    <p className="fr-text--sm fr-text-mention--grey fr-mb-6v">
      Votre structure employeuse est l’organisation qui vous emploie en tant que
      médiateur numérique : c’est l’organisation de votre compte ProConnect.
    </p>
    {renseignement}
  </InscriptionCard>
)

export default RenseignerStructureEmployeusePage

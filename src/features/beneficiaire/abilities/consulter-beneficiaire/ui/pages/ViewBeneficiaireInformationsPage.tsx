import type { ReactNode } from 'react'
import type { BeneficiaireInformations } from '@/features/beneficiaire/abilities/consulter-beneficiaire/domain/beneficiaire-informations'
import BeneficiaireCoordonnees from '@/features/beneficiaire/abilities/consulter-beneficiaire/ui/components/BeneficiaireCoordonnees'
import BeneficiaireInformationsComplementaires from '@/features/beneficiaire/abilities/consulter-beneficiaire/ui/components/BeneficiaireInformationsComplementaires'
import BeneficiaireNotes from '@/features/beneficiaire/abilities/consulter-beneficiaire/ui/components/BeneficiaireNotes'
import BeneficiairePageNavigationBar from '@/features/beneficiaire/abilities/consulter-beneficiaire/ui/components/BeneficiairePageNavigationBar'
import BeneficiaireThematiques, {
  type ThematiqueAbordee,
} from '@/features/beneficiaire/abilities/consulter-beneficiaire/ui/components/BeneficiaireThematiques'
import { dateAsDay } from '@/libraries/date'

export type BeneficiaireInformationsPageData = {
  beneficiaire: BeneficiaireInformations
  thematiquesAbordees: readonly ThematiqueAbordee[]
  totalActivitesCount: number
  trancheAgeAffichee: string
}

const ViewBeneficiaireInformationsPage = ({
  data: {
    beneficiaire,
    thematiquesAbordees,
    totalActivitesCount,
    trancheAgeAffichee,
  },
  actions,
}: {
  data: BeneficiaireInformationsPageData
  actions?: ReactNode
}) => (
  <>
    <BeneficiairePageNavigationBar
      beneficiaireId={beneficiaire.id}
      accompagnementsCount={totalActivitesCount}
      current="informations"
    />
    <div className="fr-border-radius--8 fr-border fr-mt-6v fr-mb-10v">
      <div className="fr-border--bottom fr-py-6v fr-px-8v fr-flex fr-flex-wrap fr-flex-nowrap-sm fr-flex-gap-6v fr-align-items-center fr-justify-content-space-between">
        <div>
          <h2 className="fr-h6 fr-mb-0">Informations bénéficiaire</h2>
          <p className="fr-text--sm fr-text-mention--grey fr-mb-0">
            Créé le {dateAsDay(beneficiaire.creation)}
          </p>
        </div>
        <div>{actions}</div>
      </div>
      <BeneficiaireThematiques thematiques={thematiquesAbordees} />
      <BeneficiaireCoordonnees beneficiaire={beneficiaire} />
      <BeneficiaireInformationsComplementaires
        beneficiaire={beneficiaire}
        trancheAgeAffichee={trancheAgeAffichee}
      />
      <BeneficiaireNotes notes={beneficiaire.notes} />
    </div>
  </>
)

export default ViewBeneficiaireInformationsPage

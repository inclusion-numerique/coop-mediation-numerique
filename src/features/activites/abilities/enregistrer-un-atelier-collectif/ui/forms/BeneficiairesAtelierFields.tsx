import { formOptions, useSelector } from '@tanstack/react-form'
import type { CraCollectifData } from '@/features/activites/abilities/enregistrer-un-atelier-collectif/ui/forms/cra-collectif.validation'
import type { BeneficiaireDuCra } from '@/features/activites/ui/presenters/saisie/beneficiaire-du-cra.presenter'
import type { DefaultValues } from '@/libraries/formulaire'
import { withForm } from '@/libraries/formulaire/hooks'
import { TotalDesParticipants } from '../components/TotalDesParticipants'
import { BeneficiairesSuivisFields } from './BeneficiairesSuivisFields'
import { ParticipantsAnonymesFields } from './ParticipantsAnonymesFields'

const valeursDuFormulaire: DefaultValues<CraCollectifData> = {}

const options = formOptions({
  defaultValues: valeursDuFormulaire,
})

export const BeneficiairesAtelierFields = withForm({
  ...options,
  props: {} as {
    isPending: boolean
    creerBeneficiaireRetourUrl: string
    beneficiairesProposes: readonly BeneficiaireDuCra[]
  },
  render: ({
    form,
    isPending,
    creerBeneficiaireRetourUrl,
    beneficiairesProposes,
  }) => {
    const participants =
      useSelector(form.store, (state) => state.values.participants) ?? []

    const participantsAnonymes = useSelector(
      form.store,
      (state) => state.values.participantsAnonymes,
    ) ?? { total: 0 }

    return (
      <div className="fr-my-12v fr-border fr-border-radius--8 fr-width-full">
        <BeneficiairesSuivisFields
          form={form}
          isPending={isPending}
          creerBeneficiaireRetourUrl={creerBeneficiaireRetourUrl}
          beneficiairesProposes={beneficiairesProposes}
        />
        <ParticipantsAnonymesFields form={form} isPending={isPending} />
        <hr className="fr-separator-1px" />
        <TotalDesParticipants
          suivis={participants.length}
          anonymes={participantsAnonymes.total ?? 0}
        />
      </div>
    )
  },
})

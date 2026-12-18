import type { CraAnimationData } from '@/features/activites/abilities/enregistrer-une-activite-de-coordination/ui/forms/cra-animation.validation'
import { DateDeLActiviteField } from '@/features/activites/ui/forms/saisie/DateDeLActiviteField'
import { DureeFields } from '@/features/activites/ui/forms/saisie/DureeFields'
import type { DefaultValues } from '@/libraries/formulaire'
import { withFieldGroup } from '@/libraries/formulaire/hooks'
import type { SelectOption } from '@/libraries/ui'

const valeursDuGroupe: Pick<
  DefaultValues<CraAnimationData>,
  'date' | 'duree'
> = {}

export const DateEtDureeFields = withFieldGroup({
  defaultValues: valeursDuGroupe,
  props: {} as { isPending: boolean; dureeOptions: SelectOption[] },
  render: ({ group, isPending, dureeOptions }) => (
    <div className="fr-flex fr-direction-column fr-direction-md-row fr-flex-gap-0 fr-flex-gap-md-4v">
      <DateDeLActiviteField
        form={group}
        fields={{ date: 'date' }}
        isPending={isPending}
        libelle="Date de l’intervention"
      />
      <DureeFields
        form={group}
        fields={{ duree: 'duree' }}
        isPending={isPending}
        dureeOptions={dureeOptions}
        libelle="Durée de l’intervention"
        zeroParDefaut
      />
    </div>
  ),
})

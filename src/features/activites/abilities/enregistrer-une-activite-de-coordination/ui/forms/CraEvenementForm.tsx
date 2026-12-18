'use client'

import {
  type CraEvenementData,
  CraEvenementValidation,
} from '@/features/activites/abilities/enregistrer-une-activite-de-coordination/ui/forms/cra-evenement.validation'
import { saisieDeLEvenement } from '@/features/activites/abilities/enregistrer-une-activite-de-coordination/ui/presenters/saisie-du-formulaire.presenter'
import { ActionsDeLaSaisie } from '@/features/activites/ui/components/saisie/ActionsDeLaSaisie'
import { DateDeLActiviteField } from '@/features/activites/ui/forms/saisie/DateDeLActiviteField'
import { NotesDeLActiviteField } from '@/features/activites/ui/forms/saisie/NotesDeLActiviteField'
import { TagsFields } from '@/features/activites/ui/forms/saisie/TagsFields'
import type { Tag } from '@/features/activites/ui/presenters/saisie/tag-du-cra.presenter'
import type { DefaultValues } from '@/libraries/formulaire'
import { handleSubmit } from '@/libraries/formulaire/hooks'
import { useFormulaireDeCoordination } from '../hooks/use-formulaire-de-coordination'
import { AIDE_DES_NOTES_DE_COORDINATION } from '../labels/aide-des-notes.labels'
import { DescriptionDeLEvenementFields } from './DescriptionDeLEvenementFields'
import { ParticipantsField } from './ParticipantsField'

type CraEvenementFormProps = {
  defaultValues: DefaultValues<CraEvenementData> & { coordinateurId: string }
  initialTagsOptions: Tag[]
  retour?: string | undefined
}

const CraEvenementForm = ({
  defaultValues,
  initialTagsOptions,
  retour,
}: CraEvenementFormProps) => {
  const { form, isPending } = useFormulaireDeCoordination({
    validation: CraEvenementValidation,
    defaultValues,
    type: 'evenement',
    saisie: saisieDeLEvenement,
    confirmation: 'L’événement a bien été enregistré.',
    retour,
  })

  return (
    <form.AppForm>
      <form noValidate onSubmit={handleSubmit(form)}>
        <DateDeLActiviteField
          form={form}
          fields={{ date: 'date' }}
          isPending={isPending}
          libelle="Date de l’évènement"
          aide="Si l'événement se déroule sur plusieurs jours, renseigner la date de début de l'événement."
        />
        <ParticipantsField
          form={form}
          fields={{ participants: 'participants' }}
          isPending={isPending}
        />
        <hr className="fr-separator-12v" />
        <DescriptionDeLEvenementFields
          form={form}
          fields={{
            nom: 'nom',
            typeEvenement: 'typeEvenement',
            typeEvenementAutre: 'typeEvenementAutre',
            organisateurs: 'organisateurs',
            organisateurAutre: 'organisateurAutre',
            echelonTerritorial: 'echelonTerritorial',
          }}
          isPending={isPending}
        />
        <hr className="fr-separator-12v" />
        <TagsFields
          form={form}
          fields={{ tags: 'tags' }}
          isPending={isPending}
          initialTagsOptions={initialTagsOptions}
        />
        <NotesDeLActiviteField
          form={form}
          fields={{ notes: 'notes' }}
          isPending={isPending}
          libelle="Notes sur l’évènement"
          aide={AIDE_DES_NOTES_DE_COORDINATION}
        />
        <ActionsDeLaSaisie isPending={isPending} retour={retour} />
      </form>
    </form.AppForm>
  )
}

export default CraEvenementForm

'use client'

import {
  type CraAnimationData,
  CraAnimationValidation,
} from '@/features/activites/abilities/enregistrer-une-activite-de-coordination/ui/forms/cra-animation.validation'
import { saisieDeLAnimation } from '@/features/activites/abilities/enregistrer-une-activite-de-coordination/ui/presenters/saisie-du-formulaire.presenter'
import { ActionsDeLaSaisie } from '@/features/activites/ui/components/saisie/ActionsDeLaSaisie'
import { NotesDeLActiviteField } from '@/features/activites/ui/forms/saisie/NotesDeLActiviteField'
import { TagsFields } from '@/features/activites/ui/forms/saisie/TagsFields'
import type { Tag } from '@/features/activites/ui/presenters/saisie/tag-du-cra.presenter'
import type { DefaultValues } from '@/libraries/formulaire'
import { handleSubmit } from '@/libraries/formulaire/hooks'
import type { SelectOption } from '@/libraries/ui'
import { useFormulaireDeCoordination } from '../hooks/use-formulaire-de-coordination'
import { AIDE_DES_NOTES_DE_COORDINATION } from '../labels/aide-des-notes.labels'
import { DateEtDureeFields } from './DateEtDureeFields'
import { InitiativeField } from './InitiativeField'
import { IntervenantsFields } from './IntervenantsFields'
import { ThematiquesDAnimationFields } from './ThematiquesDAnimationFields'
import { TypeDAnimationFields } from './TypeDAnimationFields'

type CraAnimationFormProps = {
  defaultValues: DefaultValues<CraAnimationData> & { coordinateurId: string }
  dureeOptions: SelectOption[]
  initialTagsOptions: Tag[]
  retour?: string | undefined
}

const CraAnimationForm = ({
  defaultValues,
  dureeOptions,
  initialTagsOptions,
  retour,
}: CraAnimationFormProps) => {
  const { form, isPending } = useFormulaireDeCoordination({
    validation: CraAnimationValidation,
    defaultValues,
    type: 'animation',
    saisie: saisieDeLAnimation,
    confirmation: 'L’animation a bien été enregistrée.',
    retour,
  })

  return (
    <form.AppForm>
      <form noValidate onSubmit={handleSubmit(form)}>
        <DateEtDureeFields
          form={form}
          fields={{ date: 'date', duree: 'duree' }}
          isPending={isPending}
          dureeOptions={dureeOptions}
        />
        <IntervenantsFields
          form={form}
          fields={{
            mediateurs: 'mediateurs',
            structures: 'structures',
            autresActeurs: 'autresActeurs',
          }}
          isPending={isPending}
        />
        <hr className="fr-separator-12v fr-mb-8v" />
        <TypeDAnimationFields
          form={form}
          fields={{
            typeAnimation: 'typeAnimation',
            typeAnimationAutre: 'typeAnimationAutre',
          }}
          isPending={isPending}
        />
        <InitiativeField
          form={form}
          fields={{ initiative: 'initiative' }}
          isPending={isPending}
        />
        <ThematiquesDAnimationFields
          form={form}
          fields={{
            thematiquesAnimation: 'thematiquesAnimation',
            thematiqueAnimationAutre: 'thematiqueAnimationAutre',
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
          libelle="Notes sur l’animation"
          aide={AIDE_DES_NOTES_DE_COORDINATION}
        />
        <ActionsDeLaSaisie isPending={isPending} retour={retour} />
      </form>
    </form.AppForm>
  )
}

export default CraAnimationForm

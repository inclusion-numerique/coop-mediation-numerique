'use client'

import {
  type CraPartenariatData,
  CraPartenariatValidation,
} from '@/features/activites/abilities/enregistrer-une-activite-de-coordination/ui/forms/cra-partenariat.validation'
import { saisieDuPartenariat } from '@/features/activites/abilities/enregistrer-une-activite-de-coordination/ui/presenters/saisie-du-formulaire.presenter'
import { ActionsDeLaSaisie } from '@/features/activites/ui/components/saisie/ActionsDeLaSaisie'
import { DateDeLActiviteField } from '@/features/activites/ui/forms/saisie/DateDeLActiviteField'
import { NotesDeLActiviteField } from '@/features/activites/ui/forms/saisie/NotesDeLActiviteField'
import { TagsFields } from '@/features/activites/ui/forms/saisie/TagsFields'
import type { Tag } from '@/features/activites/ui/presenters/saisie/tag-du-cra.presenter'
import type { DefaultValues } from '@/libraries/formulaire'
import { handleSubmit } from '@/libraries/formulaire/hooks'
import { useFormulaireDeCoordination } from '../hooks/use-formulaire-de-coordination'
import { AIDE_DES_NOTES_DE_COORDINATION } from '../labels/aide-des-notes.labels'
import { DescriptionDuPartenariatFields } from './DescriptionDuPartenariatFields'
import { StructuresPartenairesFields } from './StructuresPartenairesFields'

type CraPartenariatFormProps = {
  defaultValues: DefaultValues<CraPartenariatData> & { coordinateurId: string }
  initialTagsOptions: Tag[]
  retour?: string | undefined
}

const CraPartenariatForm = ({
  defaultValues,
  initialTagsOptions,
  retour,
}: CraPartenariatFormProps) => {
  const { form, isPending } = useFormulaireDeCoordination({
    validation: CraPartenariatValidation,
    defaultValues,
    type: 'partenariat',
    saisie: saisieDuPartenariat,
    confirmation: 'Le partenariat a bien été enregistré.',
    retour,
  })

  return (
    <form.AppForm>
      <form noValidate onSubmit={handleSubmit(form)}>
        <DateDeLActiviteField
          form={form}
          fields={{ date: 'date' }}
          isPending={isPending}
          libelle="Date de lancement du partenariat"
          aide="Renseignez la date à laquelle le partenariat avec la ou les structure·s partenaire·s a commencé."
        />
        <DescriptionDuPartenariatFields
          form={form}
          fields={{
            nom: 'nom',
            naturePartenariat: 'naturePartenariat',
            naturePartenariatAutre: 'naturePartenariatAutre',
            echelonTerritorial: 'echelonTerritorial',
          }}
          isPending={isPending}
        />
        <hr className="fr-separator-12v" />
        <StructuresPartenairesFields
          form={form}
          fields={{ structuresPartenaires: 'structuresPartenaires' }}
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
          libelle="Notes sur le partenariat"
          aide={AIDE_DES_NOTES_DE_COORDINATION}
        />
        <ActionsDeLaSaisie isPending={isPending} retour={retour} />
      </form>
    </form.AppForm>
  )
}

export default CraPartenariatForm

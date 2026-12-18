import { formOptions } from '@tanstack/react-form'
import type { CraIndividuelData } from '@/features/activites/abilities/enregistrer-un-accompagnement-individuel/ui/forms/cra-individuel.validation'
import { MaterielField } from '@/features/activites/ui/forms/saisie/MaterielField'
import { TagsFields } from '@/features/activites/ui/forms/saisie/TagsFields'
import { ThematiquesFields } from '@/features/activites/ui/forms/saisie/ThematiquesFields'
import { materielOptions } from '@/features/activites/ui/labels/libelles/materiel.labels'
import {
  thematiqueAdministrativesOptionsWithExtras,
  thematiqueNonAdministrativesOptionsWithExtras,
} from '@/features/activites/ui/labels/libelles/thematique.labels'
import type { Tag } from '@/features/activites/ui/presenters/saisie/tag-du-cra.presenter'
import type { DefaultValues } from '@/libraries/formulaire'
import { withForm } from '@/libraries/formulaire/hooks'

const valeursDuFormulaire: DefaultValues<CraIndividuelData> & {
  mediateurId: string
} = { mediateurId: '' }

const options = formOptions({
  defaultValues: valeursDuFormulaire,
})

export const ActiviteDeLAccompagnementFields = withForm({
  ...options,
  props: {} as { isPending: boolean; initialTagsOptions: Tag[] },
  render: ({ form, isPending, initialTagsOptions }) => (
    <>
      <MaterielField
        form={form}
        fields={{ materiel: 'materiel' }}
        isPending={isPending}
        materielOptions={materielOptions}
      />
      <ThematiquesFields
        form={form}
        fields={{
          thematiques: 'thematiques',
          precisionsDemarche: 'precisionsDemarche',
        }}
        isPending={isPending}
        thematiqueAdministrativesOptionsWithExtras={
          thematiqueAdministrativesOptionsWithExtras
        }
        thematiqueNonAdministrativesOptionsWithExtras={
          thematiqueNonAdministrativesOptionsWithExtras
        }
      />
      <TagsFields
        form={form}
        fields={{ tags: 'tags' }}
        isPending={isPending}
        initialTagsOptions={initialTagsOptions}
      />
    </>
  ),
})

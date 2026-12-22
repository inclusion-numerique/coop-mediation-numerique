import { ChoixAvecAutreFields } from '@/features/activites/ui/forms/saisie/ChoixAvecAutreFields'
import { TYPE_DE_STRUCTURE_PARTENAIRE_OPTIONS } from '@/features/activites/ui/labels/libelles/partenariat.labels'
import { withFieldGroup } from '@/libraries/formulaire/hooks'
import { RedAsterisk } from '@/libraries/ui/form'

const valeursDuGroupe: {
  nom?: string | null | undefined
  type?: string | null | undefined
  typeAutre?: string | null | undefined
} = {}

export const StructurePartenaireFields = withFieldGroup({
  defaultValues: valeursDuGroupe,
  props: {} as { isPending: boolean },
  render: ({ group, isPending }) => (
    <>
      <group.AppField name="nom">
        {(field) => (
          <field.Input
            label={
              <>
                Nom de la structure partenaire <RedAsterisk />
              </>
            }
            className="fr-mb-2v"
            size="x-large"
            nativeInputProps={{
              placeholder: 'Renseignez le nom de la structure partenaire',
            }}
            isPending={isPending}
          />
        )}
      </group.AppField>
      <ChoixAvecAutreFields
        form={group}
        fields={{ choix: 'type', autre: 'typeAutre' }}
        isPending={isPending}
        options={TYPE_DE_STRUCTURE_PARTENAIRE_OPTIONS}
        libelle="Type de la structure partenaire"
        placeholder="Choisir"
      />
    </>
  ),
})

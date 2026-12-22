import { formOptions, useSelector } from '@tanstack/react-form'
import { useId } from 'react'
import type { CraCollectifData } from '@/features/activites/abilities/enregistrer-un-atelier-collectif/ui/forms/cra-collectif.validation'
import type { DefaultValues } from '@/libraries/formulaire'
import { withForm } from '@/libraries/formulaire/hooks'
import { ErreurDeDepassement } from '../components/ErreurDeDepassement'

const valeursDuFormulaire: DefaultValues<CraCollectifData> = {}

const options = formOptions({
  defaultValues: valeursDuFormulaire,
})

export const DejaAccompagnesField = withForm({
  ...options,
  props: {} as { isPending: boolean },
  render: ({ form, isPending }) => {
    const erreurDejaAccompagnesId = useId()

    const participantsAnonymes = useSelector(
      form.store,
      (state) => state.values.participantsAnonymes,
    ) ?? { total: 0 }

    return (
      <form.AppField name="participantsAnonymes.dejaAccompagne">
        {(field) => (
          <>
            <field.StepperStacked
              classes={
                (field.state?.value ?? 0) > (participantsAnonymes.total ?? 0)
                  ? { label: 'fr-text-default--error' }
                  : {}
              }
              label="Bénéficiaires déjà accompagnés"
              nativeInputProps={{
                'aria-describedby': erreurDejaAccompagnesId,
              }}
              addTitle="Ajouter un bénéficiaire déjà accompagné"
              removeTitle="Retirer un bénéficiaire déjà accompagné"
              max={participantsAnonymes.total ?? 0}
              isPending={isPending}
            />
            <ErreurDeDepassement
              id={erreurDejaAccompagnesId}
              visible={
                (field.state?.value ?? 0) > (participantsAnonymes.total ?? 0)
              }
            >
              Le nombre de bénéficiaires déjà accompagnés renseigné dépasse le
              nombre de bénéficiaires anonymes
            </ErreurDeDepassement>
          </>
        )}
      </form.AppField>
    )
  },
})

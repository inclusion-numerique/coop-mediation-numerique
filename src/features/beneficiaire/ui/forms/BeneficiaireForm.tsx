'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import type { BeneficiaireData } from '@/features/beneficiaire/ui/forms/beneficiaire.validation'
import { hrefDuBeneficiaire } from '@/features/beneficiaire/ui/presenters/liens.presenter'
import { cheminInterne } from '@/libraries/chemin-interne'
import type { DefaultValues } from '@/libraries/formulaire'
import { handleSubmit } from '@/libraries/formulaire/hooks'
import type { MessagesDEchec } from '@/libraries/nextjs'
import {
  type EnregistrerBeneficiaire,
  type SaisieEnCours,
  useFormulaireDuBeneficiaire,
} from '../hooks/use-formulaire-du-beneficiaire'
import { CoordonneesDuBeneficiaireFields } from './CoordonneesDuBeneficiaireFields'
import { IdentiteDuBeneficiaireFields } from './IdentiteDuBeneficiaireFields'
import { NotesDuBeneficiaireField } from './NotesDuBeneficiaireField'
import { ProfilDuBeneficiaireFields } from './ProfilDuBeneficiaireFields'

const BeneficiaireForm = <TCode extends string = never>({
  defaultValues,
  save,
  echecs,
  cra,
  retour,
  edit = false,
}: {
  defaultValues: DefaultValues<BeneficiaireData> & { mediateurId: string }
  save: EnregistrerBeneficiaire<TCode>
  echecs: MessagesDEchec<TCode>
  cra?: SaisieEnCours | undefined
  retour?: string | undefined
  edit?: boolean | undefined
}) => {
  const { form, isPending } = useFormulaireDuBeneficiaire({
    defaultValues,
    save,
    echecs,
    cra,
    retour,
    edit,
  })
  const backUrl = cheminInterne(
    retour,
    defaultValues.id
      ? hrefDuBeneficiaire(defaultValues.id)
      : '/coop/mes-beneficiaires',
  )

  return (
    <form.AppForm>
      <form noValidate onSubmit={handleSubmit(form)}>
        <IdentiteDuBeneficiaireFields form={form} isPending={isPending} />

        <CoordonneesDuBeneficiaireFields form={form} isPending={isPending} />
        <ProfilDuBeneficiaireFields form={form} isPending={isPending} />
        <NotesDuBeneficiaireField form={form} isPending={isPending} />

        <div className="fr-btns-group fr-mt-12v fr-mb-30v">
          <form.Submit isPending={isPending}>
            {edit ? 'Modifier le bénéficiaire' : 'Enregistrer le bénéficiaire'}
          </form.Submit>
          <Button
            priority="secondary"
            linkProps={{
              href: backUrl,
            }}
          >
            Annuler
          </Button>
        </div>
      </form>
    </form.AppForm>
  )
}

export default BeneficiaireForm

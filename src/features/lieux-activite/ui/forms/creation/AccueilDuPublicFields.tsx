'use client'

import { LieuAccueillantPublicTitle } from '@/features/lieux-activite/ui/components/LieuAccueillantPublicTitle'
import { withForm } from '@/libraries/formulaire/hooks'
import { CompleteFields } from '@/libraries/ui/form'
import { creerLieuActiviteFormOptions } from '../creer-lieu-activite.form-options'
import { DescriptionFields } from './DescriptionFields'
import { InformationsPratiquesFields } from './InformationsPratiquesFields'

const proprietes: { isPending: boolean; lienDePriseDeRendezVous: string } = {
  isPending: false,
  lienDePriseDeRendezVous: '',
}

export const AccueilDuPublicFields = withForm({
  ...creerLieuActiviteFormOptions,
  props: proprietes,
  render: ({ form, isPending, lienDePriseDeRendezVous }) => (
    <>
      <LieuAccueillantPublicTitle />
      <hr className="fr-separator-1px" />
      <div className="fr-px-4w">
        <CompleteFields
          id="description"
          title="Description du lieu"
          description="Décrivez ici le lieu et les activités qu’il propose."
        >
          <DescriptionFields form={form} isPending={isPending} />
        </CompleteFields>
        <hr className="fr-separator-1px" />
        <CompleteFields
          id="informations-pratiques"
          title="Informations pratiques"
          description="Horaires, accès et site internet du lieu."
        >
          <InformationsPratiquesFields
            form={form}
            isPending={isPending}
            lienDePriseDeRendezVous={lienDePriseDeRendezVous}
          />
        </CompleteFields>
      </div>
      <hr className="fr-separator-1px" />
    </>
  ),
})

'use client'

import type { CraIndividuelData } from '@/features/activites/abilities/enregistrer-un-accompagnement-individuel/ui/forms/cra-individuel.validation'
import { BeneficiaireFields } from '@/features/activites/abilities/enregistrer-un-accompagnement-individuel/ui/forms/fields/BeneficiaireFields'
import { useFormulaireDeLAccompagnementIndividuel } from '@/features/activites/abilities/enregistrer-un-accompagnement-individuel/ui/hooks/use-formulaire-de-l-accompagnement-individuel'
import { useSynchronisationDesCommunes } from '@/features/activites/abilities/enregistrer-un-accompagnement-individuel/ui/hooks/use-synchronisation-des-communes'
import { ActionsDeLaSaisie } from '@/features/activites/ui/components/saisie/ActionsDeLaSaisie'
import { NotesDeLActiviteField } from '@/features/activites/ui/forms/saisie/NotesDeLActiviteField'
import { RendezVousFields } from '@/features/activites/ui/forms/saisie/RendezVousFields'
import type { BeneficiaireDuCra } from '@/features/activites/ui/presenters/saisie/beneficiaire-du-cra.presenter'
import type { LieuDuCra } from '@/features/activites/ui/presenters/saisie/lieu-du-cra.presenter'
import type { Tag } from '@/features/activites/ui/presenters/saisie/tag-du-cra.presenter'
import type { DefaultValues } from '@/libraries/formulaire'
import { handleSubmit } from '@/libraries/formulaire/hooks'
import { adresseAvec } from '@/libraries/nextjs'
import type { SelectOption } from '@/libraries/ui'
import { ActiviteDeLAccompagnementFields } from './fields/ActiviteDeLAccompagnementFields'
import { SuiteDeLAccompagnementFields } from './fields/SuiteDeLAccompagnementFields'

const AIDE_DES_NOTES = (
  <>
    Il est interdit de stocker des informations sensibles (données de santé,
    mots de passe, etc).
    <br />
    Vous retrouverez ces notes dans votre historique d’activités ainsi que dans
    l’historique du bénéficiaire.
  </>
)

const CraIndividuelForm = ({
  defaultValues,
  lieuxProposes,
  beneficiairesProposes,
  initialTagsOptions,
  retour,
  dureeOptions,
}: {
  defaultValues: DefaultValues<CraIndividuelData> & { mediateurId: string }
  lieuxProposes: readonly LieuDuCra[]
  beneficiairesProposes: readonly BeneficiaireDuCra[]
  initialTagsOptions: Tag[]
  retour?: string | undefined
  dureeOptions: SelectOption[]
}) => {
  const { form, isPending } = useFormulaireDeLAccompagnementIndividuel(
    defaultValues,
    retour,
  )
  const {
    syncWithCommuneResidenceBeneficiaire,
    syncLieuCommuneDataWithBeneficiaire,
    onSelectBeneficiaire,
  } = useSynchronisationDesCommunes(form)

  return (
    <form.AppForm>
      <form noValidate onSubmit={handleSubmit(form)}>
        <BeneficiaireFields
          form={form}
          isPending={isPending}
          creerBeneficiaireRetourUrl={adresseAvec(
            '/coop/mes-activites/cra/individuel',
            {
              retour,
            },
          )}
          beneficiairesProposes={beneficiairesProposes}
          onSelectBeneficiaire={onSelectBeneficiaire}
        />
        <RendezVousFields
          form={form}
          fields={{
            date: 'date',
            duree: 'duree',
            typeLieu: 'typeLieu',
            structure: 'structure',
            lieuCommuneData: 'lieuCommuneData',
          }}
          isPending={isPending}
          dureeOptions={dureeOptions}
          lieuxProposes={lieuxProposes}
          onSelectLieuCommuneData={syncWithCommuneResidenceBeneficiaire}
          onSelectTypeLieuDomicile={syncLieuCommuneDataWithBeneficiaire}
        />
        <hr className="fr-separator-12v" />
        <ActiviteDeLAccompagnementFields
          form={form}
          isPending={isPending}
          initialTagsOptions={initialTagsOptions}
        />
        <hr className="fr-separator-12v" />
        <SuiteDeLAccompagnementFields form={form} isPending={isPending} />
        <NotesDeLActiviteField
          form={form}
          fields={{ notes: 'notes' }}
          isPending={isPending}
          libelle="Notes sur l’accompagnement"
          aide={AIDE_DES_NOTES}
        />
        <ActionsDeLaSaisie isPending={isPending} retour={retour} />
      </form>
    </form.AppForm>
  )
}

export default CraIndividuelForm

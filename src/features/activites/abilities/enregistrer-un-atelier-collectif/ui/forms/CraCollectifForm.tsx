'use client'

import { BeneficiairesAtelierFields } from '@/features/activites/abilities/enregistrer-un-atelier-collectif/ui/forms/BeneficiairesAtelierFields'
import type { CraCollectifData } from '@/features/activites/abilities/enregistrer-un-atelier-collectif/ui/forms/cra-collectif.validation'
import { NiveauAtelierField } from '@/features/activites/abilities/enregistrer-un-atelier-collectif/ui/forms/NiveauAtelierField'
import { useFormulaireDeLAtelierCollectif } from '@/features/activites/abilities/enregistrer-un-atelier-collectif/ui/hooks/use-formulaire-de-l-atelier-collectif'
import { ActionsDeLaSaisie } from '@/features/activites/ui/components/saisie/ActionsDeLaSaisie'
import { NotesDeLActiviteField } from '@/features/activites/ui/forms/saisie/NotesDeLActiviteField'
import { RendezVousFields } from '@/features/activites/ui/forms/saisie/RendezVousFields'
import { niveauAtelierOptionsWithExtras } from '@/features/activites/ui/labels/libelles/niveau-atelier.labels'
import type { BeneficiaireDuCra } from '@/features/activites/ui/presenters/saisie/beneficiaire-du-cra.presenter'
import type { LieuDuCra } from '@/features/activites/ui/presenters/saisie/lieu-du-cra.presenter'
import type { Tag } from '@/features/activites/ui/presenters/saisie/tag-du-cra.presenter'
import type { DefaultValues } from '@/libraries/formulaire'
import { handleSubmit } from '@/libraries/formulaire/hooks'
import { adresseAvec } from '@/libraries/nextjs'
import type { SelectOption } from '@/libraries/ui'
import { ActiviteDeLAtelierFields } from './ActiviteDeLAtelierFields'

const AIDE_DES_NOTES = (
  <>
    Il est interdit de stocker des informations sensibles (données de santé,
    mots de passe, etc).
    <br />
    Vous retrouverez ces notes dans votre historique d’activités ainsi que dans
    l’historique des bénéficiaires qui ont participé.
  </>
)

const CraCollectifForm = ({
  defaultValues,
  lieuxProposes,
  beneficiairesProposes,
  initialTagsOptions,
  dureeOptions,
  retour,
}: {
  defaultValues: DefaultValues<CraCollectifData>
  lieuxProposes: readonly LieuDuCra[]
  beneficiairesProposes: readonly BeneficiaireDuCra[]
  initialTagsOptions: Tag[]
  dureeOptions: SelectOption[]
  retour?: string | undefined
}) => {
  const { form, isPending } = useFormulaireDeLAtelierCollectif(
    defaultValues,
    retour,
  )

  return (
    <form.AppForm>
      <form noValidate onSubmit={handleSubmit(form)}>
        <form.AppField name="titreAtelier">
          {(field) => (
            <field.Input
              label="Titre de l’atelier"
              hintText="Renseignez le titre de votre atelier (sujet, thématique) afin de le retrouver plus facilement dans vos activités."
              isPending={isPending}
            />
          )}
        </form.AppField>
        <BeneficiairesAtelierFields
          form={form}
          isPending={isPending}
          creerBeneficiaireRetourUrl={adresseAvec(
            '/coop/mes-activites/cra/collectif',
            {
              retour,
            },
          )}
          beneficiairesProposes={beneficiairesProposes}
        />
        <hr className="fr-separator-12v" />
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
        />
        <hr className="fr-separator-12v" />
        <ActiviteDeLAtelierFields
          form={form}
          isPending={isPending}
          initialTagsOptions={initialTagsOptions}
        />
        <hr className="fr-separator-12v" />
        <NiveauAtelierField
          form={form}
          isPending={isPending}
          niveauAtelierOptionsWithExtras={niveauAtelierOptionsWithExtras}
        />
        <NotesDeLActiviteField
          form={form}
          fields={{ notes: 'notes' }}
          isPending={isPending}
          libelle="Notes sur l’atelier"
          aide={AIDE_DES_NOTES}
        />
        <ActionsDeLaSaisie isPending={isPending} retour={retour} />
      </form>
    </form.AppForm>
  )
}

export default CraCollectifForm

import Button from '@codegouvfr/react-dsfr/Button'
import { formOptions, useSelector } from '@tanstack/react-form'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import type { CraIndividuelData } from '@/features/activites/abilities/enregistrer-un-accompagnement-individuel/ui/forms/cra-individuel.validation'
import { hrefDeCreationDuBeneficiaire } from '@/features/activites/ui/presenters/liens.presenter'
import type { BeneficiaireDuCra } from '@/features/activites/ui/presenters/saisie/beneficiaire-du-cra.presenter'
import type { DefaultValues } from '@/libraries/formulaire'
import { withForm } from '@/libraries/formulaire/hooks'
import { IconInSquare } from '@/libraries/ui/components'
import { useFocusALaFermeture } from '@/libraries/ui/hooks'
import { AnnulerLeLien } from '../../components/AnnulerLeLien'
import { RechercheDuBeneficiaireField } from './RechercheDuBeneficiaireField'

const valeursDuFormulaire: DefaultValues<CraIndividuelData> & {
  mediateurId: string
} = { mediateurId: '' }

const options = formOptions({
  defaultValues: valeursDuFormulaire,
})

const isBeneficiaire = (field: {
  state: {
    value?:
      | { prenom?: string | null | undefined; nom?: string | null | undefined }
      | null
      | undefined
  }
}): field is { state: { value: { prenom: string; nom: string } } } =>
  field.state.value?.prenom != null && field.state.value?.nom != null

export const estAnonyme = (field: {
  state: {
    value?:
      | { prenom?: string | null | undefined; nom?: string | null | undefined }
      | null
      | undefined
  }
}) => !isBeneficiaire(field)

const ICONE_DU_BENEFICIAIRE = (
  <IconInSquare
    iconId="fr-icon-user-heart-line"
    size="large"
    background="fr-background-default--grey"
  />
)

const TITRE_DU_BENEFICIAIRE = (
  <p className="fr-text--sm fr-text--bold fr-mb-1v">
    BÉNÉFICIAIRE DE L’ACCOMPAGNEMENT
  </p>
)

const INVITATION_A_LIER = (
  <>
    <p className="fr-text--bold fr-mb-1v">Lier à un bénéficiaire</p>
    <p className="fr-text--sm fr-mb-0">
      Si vous ne liez pas cette activité à un bénéficiaire, alors il restera
      anonyme.
    </p>
  </>
)

export const BeneficiaireFields = withForm({
  ...options,
  props: {} as {
    isPending: boolean
    creerBeneficiaireRetourUrl: string
    beneficiairesProposes: readonly BeneficiaireDuCra[]
    onSelectBeneficiaire?: (beneficiaire: BeneficiaireDuCra) => void
  },
  render: ({
    form,
    isPending,
    creerBeneficiaireRetourUrl,
    beneficiairesProposes,
    onSelectBeneficiaire,
  }) => {
    const router = useRouter()

    const [isSearching, setIsSearching] = useState<boolean>(false)

    const lie = useSelector(form.store, (state) =>
      isBeneficiaire({ state: { value: state.values.beneficiaire } }),
    )
    const boutonLier = useFocusALaFermeture<HTMLButtonElement>(
      isSearching || lie,
    )

    const onCreer = () =>
      router.push(
        hrefDeCreationDuBeneficiaire(
          creerBeneficiaireRetourUrl,
          form.state.values,
        ),
      )

    return (
      <form.AppField name="beneficiaire">
        {(field) => (
          <div className="fr-background-alt--blue-france fr-px-8v fr-py-6v fr-border-radius--8 fr-my-12v fr-flex fr-flex-gap-8v fr-align-items-center fr-direction-sm-row fr-direction-column">
            {ICONE_DU_BENEFICIAIRE}
            <div className="fr-width-full">
              {isBeneficiaire(field) && TITRE_DU_BENEFICIAIRE}
              {estAnonyme(field) && !isSearching && INVITATION_A_LIER}
              {estAnonyme(field) && isSearching && (
                <RechercheDuBeneficiaireField
                  form={form}
                  fields={{ beneficiaire: 'beneficiaire' }}
                  isPending={isPending}
                  beneficiairesProposes={beneficiairesProposes}
                  onSelectBeneficiaire={onSelectBeneficiaire}
                  onCreer={onCreer}
                />
              )}
              {isBeneficiaire(field) && (
                <p className="fr-text--lg fr-text-title--blue-france fr-text--bold fr-mb-0">
                  {field.state.value.prenom} {field.state.value.nom}
                </p>
              )}
            </div>
            {estAnonyme(field) && !isSearching && (
              <Button
                ref={boutonLier}
                type="button"
                priority="secondary"
                iconId="fr-icon-add-line"
                onClick={() => setIsSearching(true)}
              >
                Lier&nbsp;à&nbsp;un&nbsp;bénéficiaire
              </Button>
            )}
            {(isBeneficiaire(field) || isSearching) && (
              <AnnulerLeLien
                onAnnuler={() => {
                  setIsSearching(false)
                  if (isBeneficiaire(field)) {
                    field.setValue({})
                  }
                }}
              />
            )}
          </div>
        )}
      </form.AppField>
    )
  },
})

'use client'

import { useStore } from '@tanstack/react-form'
import { EditCardTanStack } from '@/libraries/formulaire/form-components'
import { useAppForm } from '@/libraries/formulaire/hooks'
import {
  TypesDePublicsAccueillisSaisie,
  type ValeursDeTypesDePublicsAccueillis,
} from '../../../action/modifier-la-fiche-du-lieu.validation'
import { TypesDePublicsAccueillisEditionFields } from '../../forms/TypesDePublicsAccueillisEditionFields'
import type { EnregistrerUneSection } from '../../hooks/use-enregistrement-de-section'
import { useEnregistrementDeSection } from '../../hooks/use-enregistrement-de-section'
import type { TypesDePublicsAccueillisAffiches } from '../../presenters/types-de-publics-accueillis.presenter'
import { EtatVide } from '../EtatVide'
import { VueTypesDePublicsAccueillis } from '../vues/VueTypesDePublicsAccueillis'

const valeursDeLaSection = (
  typesDePublicsAccueillis: TypesDePublicsAccueillisAffiches,
): ValeursDeTypesDePublicsAccueillis => ({
  section: 'TypesDePublicsAccueillis',
  toutPublic: typesDePublicsAccueillis.toutPublic,
  publicsSpecifiquementAdresses: [
    ...typesDePublicsAccueillis.publicsSpecifiquementAdresses,
  ],
  priseEnChargeSpecifique: [
    ...typesDePublicsAccueillis.priseEnChargeSpecifique,
  ],
})

export const SectionTypesDePublicsAccueillis = ({
  id,
  typesDePublicsAccueillis,
  enregistrer,
}: {
  id: string
  typesDePublicsAccueillis: TypesDePublicsAccueillisAffiches
  enregistrer: EnregistrerUneSection
}) => {
  const { soumettre, estEnregistree } = useEnregistrementDeSection(
    id,
    enregistrer,
  )

  const defaultValues = valeursDeLaSection(typesDePublicsAccueillis)

  const form = useAppForm({
    validators: { onSubmit: TypesDePublicsAccueillisSaisie },
    defaultValues,
    onSubmit: async ({ value }) =>
      soumettre(TypesDePublicsAccueillisSaisie.parse(value)),
  })

  const isPending = useStore(form.store, (etat) => etat.isSubmitting)

  return (
    <EditCardTanStack
      noBorder
      contentSeparator={false}
      id="types-de-publics-accueillis"
      title="Types de publics accueillis"
      form={form}
      isPending={isPending}
      estEnregistree={estEnregistree}
      isEmpty={typesDePublicsAccueillis.estVide}
      emptyState={
        <EtatVide titre="Précisez les publics accueillis si ce lieu s’adresse à certains d’entre eux en particulier." />
      }
      edition={
        <TypesDePublicsAccueillisEditionFields
          form={form}
          isPending={isPending}
        />
      }
      view={
        <VueTypesDePublicsAccueillis
          toutPublic={typesDePublicsAccueillis.toutPublic}
          publicsSpecifiquementAdresses={[
            ...typesDePublicsAccueillis.publicsSpecifiquementAdresses,
          ]}
          priseEnChargeSpecifique={[
            ...typesDePublicsAccueillis.priseEnChargeSpecifique,
          ]}
        />
      }
    />
  )
}

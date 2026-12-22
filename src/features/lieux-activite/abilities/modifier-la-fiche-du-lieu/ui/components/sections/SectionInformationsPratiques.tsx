'use client'

import { useStore } from '@tanstack/react-form'
import { EditCardTanStack } from '@/libraries/formulaire/form-components'
import { useAppForm } from '@/libraries/formulaire/hooks'
import { InformationsPratiquesSaisie } from '../../../action/modifier-la-fiche-du-lieu.validation'
import { InformationsPratiquesEditionFields } from '../../forms/InformationsPratiquesEditionFields'
import {
  type InformationsPratiquesFormData,
  informationsPratiquesFormOptions,
} from '../../forms/informations-pratiques.form-data'
import type { EnregistrerUneSection } from '../../hooks/use-enregistrement-de-section'
import { useEnregistrementDeSection } from '../../hooks/use-enregistrement-de-section'
import type { InformationsPratiquesAffichees } from '../../presenters/informations-pratiques.presenter'
import { EtatVide } from '../EtatVide'
import { VueInformationsPratiques } from '../vues/VueInformationsPratiques'

const valeursDeLaSection = (
  informationsPratiques: InformationsPratiquesAffichees,
): InformationsPratiquesFormData => ({
  section: 'InformationsPratiques',
  siteWeb: informationsPratiques.siteWeb,
  ficheAccesLibre: informationsPratiques.ficheAccesLibre,
  priseRdv: informationsPratiques.priseRdv,
  openingHours: informationsPratiques.openingHours,
  horairesComment: informationsPratiques.horairesComment,
})

export const SectionInformationsPratiques = ({
  id,
  informationsPratiques,
  enregistrer,
}: {
  id: string
  informationsPratiques: InformationsPratiquesAffichees
  enregistrer: EnregistrerUneSection
}) => {
  const { soumettre, estEnregistree } = useEnregistrementDeSection(
    id,
    enregistrer,
  )

  const defaultValues = valeursDeLaSection(informationsPratiques)

  const form = useAppForm({
    ...informationsPratiquesFormOptions,
    validators: { onSubmit: InformationsPratiquesSaisie },
    defaultValues,
    onSubmit: async ({ value }) =>
      soumettre(InformationsPratiquesSaisie.parse(value)),
  })

  const isPending = useStore(form.store, (etat) => etat.isSubmitting)

  return (
    <EditCardTanStack
      noBorder
      contentSeparator={false}
      id="informations-pratiques"
      title="Informations pratiques"
      form={form}
      isPending={isPending}
      estEnregistree={estEnregistree}
      isEmpty={informationsPratiques.estVide}
      emptyState={
        <EtatVide titre="Ajoutez les informations pratiques pour aider les personnes à se rendre dans ce lieu." />
      }
      edition={
        <InformationsPratiquesEditionFields form={form} isPending={isPending} />
      }
      view={
        <VueInformationsPratiques
          sitesWeb={informationsPratiques.sitesWeb}
          ficheAccesLibre={informationsPratiques.ficheAccesLibre}
          priseRdv={informationsPratiques.priseRdv}
          horaires={informationsPratiques.horaires}
        />
      }
    />
  )
}

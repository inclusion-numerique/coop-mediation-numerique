'use client'

import { useStore } from '@tanstack/react-form'
import { EditCardTanStack } from '@/libraries/formulaire/form-components'
import { useAppForm } from '@/libraries/formulaire/hooks'
import {
  ServicesEtAccompagnementSaisie,
  type ValeursDeServicesEtAccompagnement,
} from '../../../action/modifier-la-fiche-du-lieu.validation'
import { ServicesEtAccompagnementEditionFields } from '../../forms/ServicesEtAccompagnementEditionFields'
import type { EnregistrerUneSection } from '../../hooks/use-enregistrement-de-section'
import { useEnregistrementDeSection } from '../../hooks/use-enregistrement-de-section'
import type { ServicesEtAccompagnementAffiches } from '../../presenters/services-et-accompagnement.presenter'
import { EtatVide } from '../EtatVide'
import { VueServicesEtAccompagnement } from '../vues/VueServicesEtAccompagnement'

const valeursDeLaSection = (
  servicesEtAccompagnement: ServicesEtAccompagnementAffiches,
): ValeursDeServicesEtAccompagnement => ({
  section: 'ServicesEtAccompagnement',
  services: [...servicesEtAccompagnement.services],
  modalitesAccompagnement: [
    ...servicesEtAccompagnement.modalitesAccompagnement,
  ],
})

export const SectionServicesEtAccompagnement = ({
  id,
  servicesEtAccompagnement,
  enregistrer,
}: {
  id: string
  servicesEtAccompagnement: ServicesEtAccompagnementAffiches
  enregistrer: EnregistrerUneSection
}) => {
  const { soumettre, estEnregistree } = useEnregistrementDeSection(
    id,
    enregistrer,
  )

  const defaultValues = valeursDeLaSection(servicesEtAccompagnement)

  const form = useAppForm({
    validators: { onSubmit: ServicesEtAccompagnementSaisie },
    defaultValues,
    onSubmit: async ({ value }) =>
      soumettre(ServicesEtAccompagnementSaisie.parse(value)),
  })

  const isPending = useStore(form.store, (etat) => etat.isSubmitting)

  return (
    <EditCardTanStack
      noBorder
      contentSeparator={false}
      id="services-et-accompagnement"
      title="Services & accompagnements proposés"
      description="Sélectionnez les services proposés dans ce lieu."
      form={form}
      isPending={isPending}
      estEnregistree={estEnregistree}
      isEmpty={servicesEtAccompagnement.estVide}
      emptyState={
        <EtatVide titre="Renseignez les services proposés pour que ce lieu soit trouvé par les personnes qui en ont besoin." />
      }
      edition={
        <ServicesEtAccompagnementEditionFields
          form={form}
          isPending={isPending}
        />
      }
      view={
        <VueServicesEtAccompagnement
          services={[...servicesEtAccompagnement.services]}
          modalitesAccompagnement={[
            ...servicesEtAccompagnement.modalitesAccompagnement,
          ]}
        />
      }
    />
  )
}

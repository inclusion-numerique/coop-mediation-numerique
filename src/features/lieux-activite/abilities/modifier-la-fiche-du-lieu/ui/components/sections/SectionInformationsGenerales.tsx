'use client'

import { useStore } from '@tanstack/react-form'
import type { Route } from 'next'
import { EditCardTanStack } from '@/libraries/formulaire/form-components'
import { useAppForm } from '@/libraries/formulaire/hooks'
import { ConfirmationDuPartageFields } from '../../forms/ConfirmationDuPartageFields'
import {
  CONFIRMATION_DU_PARTAGE_MANQUANTE,
  confirmationDuPartageManquante,
} from '../../forms/confirmation-du-partage.validation'
import { InformationsGeneralesEditionFields } from '../../forms/InformationsGeneralesEditionFields'
import {
  type InformationsGeneralesFormData,
  InformationsGeneralesFormValidation,
  informationsGeneralesFormOptions,
} from '../../forms/informations-generales.form-data'
import { informationsGeneralesSoumises } from '../../forms/informations-generales-soumises.form-data'
import type { EnregistrerUneSection } from '../../hooks/use-enregistrement-de-section'
import { useEnregistrementDeSection } from '../../hooks/use-enregistrement-de-section'
import type { PartageAffiche } from '../../presenters/fiche-du-lieu.presenter'
import type { InformationsGeneralesAffichees } from '../../presenters/informations-generales.presenter'
import { VueInformationsGenerales } from '../vues/VueInformationsGenerales'

const valeursDeLaSection = (
  id: string,
  informationsGenerales: InformationsGeneralesAffichees,
): InformationsGeneralesFormData => ({
  id,
  nom: informationsGenerales.nom,
  adresseBan: informationsGenerales.adresseBan,
  lieuItinerant: informationsGenerales.lieuItinerant,
  complementAdresse: informationsGenerales.complementAdresse,
  siretSearch: informationsGenerales.siretSearch,
  nomUsage: informationsGenerales.nomUsage,
  noSiret: informationsGenerales.siret == null,
  typologies: [...informationsGenerales.typologies],
  confirmationDuPartage: null,
})

const validationAvecLePartage = (partage: PartageAffiche | null) =>
  InformationsGeneralesFormValidation.superRefine(
    ({ confirmationDuPartage }, context) => {
      if (
        confirmationDuPartageManquante({
          partage: partage != null,
          confirmation: confirmationDuPartage,
        })
      ) {
        context.addIssue({
          code: 'custom',
          path: ['confirmationDuPartage'],
          message: CONFIRMATION_DU_PARTAGE_MANQUANTE,
        })
      }
    },
  )

const vueDeLaSection = (
  informationsGenerales: InformationsGeneralesAffichees,
) => (
  <VueInformationsGenerales
    nom={informationsGenerales.nom}
    adresse={informationsGenerales.adresse ?? ''}
    commune={informationsGenerales.commune ?? ''}
    codePostal={informationsGenerales.codePostal ?? ''}
    lieuItinerant={informationsGenerales.lieuItinerant}
    complementAdresse={informationsGenerales.complementAdresse}
    siret={informationsGenerales.siret}
    nomUsage={informationsGenerales.nomUsage}
    typologies={[...informationsGenerales.typologies]}
  />
)

export const SectionInformationsGenerales = ({
  id,
  informationsGenerales,
  enregistrer,
  partage,
  creerUnLieuHref,
}: {
  id: string
  informationsGenerales: InformationsGeneralesAffichees
  enregistrer: EnregistrerUneSection
  partage: PartageAffiche | null
  creerUnLieuHref?: Route | undefined
}) => {
  const { soumettre, estEnregistree } = useEnregistrementDeSection(
    id,
    enregistrer,
  )

  const form = useAppForm({
    ...informationsGeneralesFormOptions,
    defaultValues: valeursDeLaSection(id, informationsGenerales),
    validators: { onSubmit: validationAvecLePartage(partage) },
    onSubmit: async ({ value }) => {
      if (value.adresseBan) {
        await soumettre(
          informationsGeneralesSoumises({
            ...value,
            adresseBan: value.adresseBan,
          }),
        )
      }
    },
  })

  const isPending = useStore(form.store, (etat) => etat.isSubmitting)

  return (
    <EditCardTanStack
      noBorder
      id="informations-generales"
      title={
        <span className="fr-text-label--blue-france">
          Informations générales
        </span>
      }
      titleAs="h2"
      form={form}
      isPending={isPending}
      estEnregistree={estEnregistree}
      edition={
        <form.AppForm>
          <InformationsGeneralesEditionFields
            form={form}
            isPending={isPending}
          />
          {partage != null && (
            <ConfirmationDuPartageFields
              form={form}
              isPending={isPending}
              message={partage.message}
              creerUnLieuHref={creerUnLieuHref}
            />
          )}
        </form.AppForm>
      }
      view={vueDeLaSection(informationsGenerales)}
    />
  )
}

'use client'

import type { ModalProps } from '@codegouvfr/react-dsfr/Modal'
import { useStore } from '@tanstack/react-form'
import { createDynamicModal } from '@/libraries/ui/components'
import { buttonLoadingClassname } from '@/libraries/ui/utils'
import type { TypeDePortee } from '../../../../domain'
import { LigneDuTag } from '../../../../ui/components/LigneDuTag'
import type { DestinationAffichee } from '../../action/rechercher-des-destinations.key'
import { ChampDeLaDestination } from '../components/ChampDeLaDestination'
import { ConfirmationDeLaFusion } from '../components/ConfirmationDeLaFusion'
import { DestinationsPossibles } from '../components/DestinationsPossibles'
import {
  type Etape,
  useEtapesDeLaFusion,
} from '../hooks/use-etapes-de-la-fusion'
import {
  type TagAFusionner,
  useFormulaireDeFusion,
} from '../hooks/use-formulaire-de-fusion'

export const FusionDUnTag = createDynamicModal<TagAFusionner | null>({
  id: 'merge-tag-modal',
  isOpenedByDefault: false,
  initialState: null,
})

const DESTINATIONS_POSSIBLES: Partial<
  Record<TypeDePortee, { titre: string; portees: readonly TypeDePortee[] }>
> = {
  Equipe: {
    titre: 'Un tag d’équipe peut fusionner uniquement vers',
    portees: ['Equipe', 'Departemental', 'National'],
  },
  Departemental: {
    titre: 'Un tag départemental peut fusionner uniquement vers',
    portees: ['Departemental', 'National'],
  },
}

const destinationEnLigne = ({ item }: { item: DestinationAffichee }) => (
  <LigneDuTag tag={item.tag} accompagnements={item.accompagnements} small />
)

const INTRODUCTION = (
  <p>
    En fusionnant ce tag, les activités qui lui sont liées seront ajoutées au
    tag de destination que vous allez sélectionner.
  </p>
)

const boutonsDeLEtape = ({
  etape,
  enCours,
  sansDestination,
  reinitialiser,
  versLaConfirmation,
  versLaSelection,
  fusionner,
}: {
  etape: Etape
  enCours: boolean
  sansDestination: boolean
  reinitialiser: () => void
  versLaConfirmation: () => void
  versLaSelection: () => void
  fusionner: () => void
}): [
  ModalProps.ActionAreaButtonProps,
  ...ModalProps.ActionAreaButtonProps[],
] =>
  etape === 'selection'
    ? [
        {
          children: 'Annuler',
          priority: 'secondary',
          disabled: enCours,
          type: 'button',
          onClick: reinitialiser,
        },
        {
          children: 'Continuer',
          type: 'button',
          disabled: sansDestination,
          onClick: versLaConfirmation,
          doClosesModal: false,
        },
      ]
    : [
        {
          children: 'Retour',
          priority: 'secondary',
          disabled: enCours,
          type: 'button',
          onClick: versLaSelection,
          doClosesModal: false,
        },
        {
          children: 'Confirmer la fusion',
          type: 'button',
          onClick: fusionner,
          ...buttonLoadingClassname(enCours),
          doClosesModal: false,
        },
      ]

const Fusion = ({ source }: { source: TagAFusionner }) => {
  const form = useFormulaireDeFusion(source, FusionDUnTag.close)
  const destination = useStore(form.store, (state) => state.values.destination)
  const enCours = useStore(form.store, (state) => state.isSubmitting)
  const { etape, setEtape, suggestions, reinitialiser } = useEtapesDeLaFusion(
    source.tag.id,
    form.reset,
    FusionDUnTag.id,
  )

  const destinationsPossibles = DESTINATIONS_POSSIBLES[source.tag.portee]

  return (
    <form.AppForm>
      <FusionDUnTag.Component
        title={
          etape === 'selection' ? 'Fusion de tag' : 'Confirmation de la fusion'
        }
        buttons={boutonsDeLEtape({
          etape,
          enCours,
          sansDestination: destination === null,
          reinitialiser,
          versLaConfirmation: () => setEtape('confirmation'),
          versLaSelection: () => setEtape('selection'),
          fusionner: () => form.handleSubmit(),
        })}
      >
        {etape === 'selection' && (
          <>
            {INTRODUCTION}
            <div className="fr-px-4v fr-py-6v fr-border fr-border-radius--8">
              <LigneDuTag
                tag={source.tag}
                accompagnements={source.accompagnements}
                small
              />
            </div>
            <hr className="fr-separator-8v" />
            <ChampDeLaDestination
              form={form}
              fields={{ destination: 'destination' }}
              enCours={enCours}
              suggestions={suggestions}
              sourceId={source.tag.id}
            />
            {destination !== null && (
              <div className="fr-px-4v fr-py-6v fr-border fr-border-radius--8 fr-mt-3v">
                {destinationEnLigne({ item: destination })}
              </div>
            )}
            {destination === null && destinationsPossibles !== undefined && (
              <DestinationsPossibles possibles={destinationsPossibles} />
            )}
          </>
        )}
        {etape === 'confirmation' && destination !== null && (
          <ConfirmationDeLaFusion source={source} destination={destination} />
        )}
      </FusionDUnTag.Component>
    </form.AppForm>
  )
}

export const ModaleDeFusion = () => {
  const source = FusionDUnTag.useState()
  return source === null ? null : <Fusion source={source} />
}

'use client'

import type { ModalProps } from '@codegouvfr/react-dsfr/Modal'
import { handleSubmit } from '@/libraries/formulaire/hooks'
import { createDynamicModal } from '@/libraries/ui/components'
import { RedAsterisk, RequiredFieldsDisclaimer } from '@/libraries/ui/form'
import { buttonLoadingClassname } from '@/libraries/ui/utils'
import {
  DESCRIPTION_DU_TAG_LONGUEUR_MAX,
  NOM_DU_TAG_LONGUEUR_MAX,
} from '../../../../domain'
import { ChoixDeLaVisibilite } from '../components/ChoixDeLaVisibilite'
import { useFormulaireDeCreation } from '../hooks/use-formulaire-de-creation'
import type { OptionDeVisibilite } from '../presenters/visibilites.presenter'

export const CreationDUnTag = createDynamicModal<{ nom: string }>({
  id: 'save-tag-modal',
  isOpenedByDefault: false,
  initialState: { nom: '' },
})

const boutonsDeLaModale = (
  enCours: boolean,
  annuler: () => void,
): [
  ModalProps.ActionAreaButtonProps,
  ...ModalProps.ActionAreaButtonProps[],
] => [
  {
    children: 'Annuler',
    priority: 'secondary',
    disabled: enCours,
    type: 'button',
    onClick: annuler,
  },
  {
    children: 'Créer',
    type: 'submit',
    ...buttonLoadingClassname(enCours),
    doClosesModal: false,
  },
]

const LIBELLE_DU_NOM = (
  <>
    Nom du tag <RedAsterisk />
  </>
)

const INTRODUCTION = (
  <p>
    Créez un tag personnel ou partagé.{' '}
    <a
      className="fr-link"
      href="https://docs.numerique.gouv.fr/docs/dcade515-17b9-4298-a2e5-bdf3ed22bf96/"
      target="_blank"
      rel="noreferrer"
      title="En savoir plus sur les tags - nouvel onglet"
    >
      En savoir plus sur les tags
    </a>
  </p>
)

export const ModaleDeCreation = ({
  visibilites,
}: {
  visibilites: readonly OptionDeVisibilite[]
}) => {
  const { nom } = CreationDUnTag.useState()
  const { form, enCours, visibilite } = useFormulaireDeCreation(
    nom,
    CreationDUnTag.close,
  )

  return (
    <form.AppForm>
      <form noValidate onSubmit={handleSubmit(form)}>
        <CreationDUnTag.Component
          title="Créer un tag"
          buttons={boutonsDeLaModale(enCours, () => form.reset())}
        >
          {INTRODUCTION}
          <RequiredFieldsDisclaimer className="fr-mb-4v" />
          <form.AppField name="nom">
            {(field) => (
              <field.Input
                label={LIBELLE_DU_NOM}
                info={`${field.state.value.length}/${NOM_DU_TAG_LONGUEUR_MAX} caractères`}
                isPending={enCours}
              />
            )}
          </form.AppField>
          <ChoixDeLaVisibilite
            visibilites={visibilites}
            choisie={visibilite}
            enCours={enCours}
            onChoisir={(choix) => form.setFieldValue('visibilite', choix)}
          />
          <form.AppField name="description">
            {(field) => (
              <field.Input
                label="Description courte de votre tag"
                hintText="Ajoutez plus de contexte."
                info={`${field.state.value?.length ?? 0}/${DESCRIPTION_DU_TAG_LONGUEUR_MAX} caractères`}
                isPending={enCours}
                textArea
                nativeTextAreaProps={{ rows: 5 }}
              />
            )}
          </form.AppField>
        </CreationDUnTag.Component>
      </form>
    </form.AppForm>
  )
}

'use client'

import type { ModalProps } from '@codegouvfr/react-dsfr/Modal'
import {
  DESCRIPTION_LONGUEUR_MAX,
  NOM_LONGUEUR_MAX,
} from '@/features/activites/ui/forms/creation-de-tag.validation'
import type {
  Tag,
  VisibiliteDuTagDuCra,
} from '@/features/activites/ui/presenters/saisie/tag-du-cra.presenter'
import { handleSubmit } from '@/libraries/formulaire/hooks'
import { createDynamicModal } from '@/libraries/ui/components'
import { RedAsterisk, RequiredFieldsDisclaimer } from '@/libraries/ui/form'
import { buttonLoadingClassname } from '@/libraries/ui/utils'
import { useFormulaireDeCreationDeTag } from '../../hooks/use-formulaire-de-creation-de-tag'
import { ChoixDeLaVisibiliteDuTag } from './ChoixDeLaVisibiliteDuTag'

export const CreationDeTagDuCra = createDynamicModal<{
  nom: string
  quandCree: ((tag: Tag) => void) | null
}>({
  id: 'cra-save-tag-modal',
  isOpenedByDefault: false,
  initialState: { nom: '', quandCree: null },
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

export const ModaleDeCreationDeTag = ({
  visibilites,
}: {
  visibilites: readonly VisibiliteDuTagDuCra[]
}) => {
  const { nom, quandCree } = CreationDeTagDuCra.useState()

  const { form, enCours, visibilite } = useFormulaireDeCreationDeTag(
    nom,
    quandCree,
    CreationDeTagDuCra.close,
  )

  return (
    <form.AppForm>
      <form noValidate onSubmit={handleSubmit(form)}>
        <CreationDeTagDuCra.Component
          title="Créer un tag"
          buttons={boutonsDeLaModale(enCours, () => form.reset())}
        >
          {INTRODUCTION}
          <RequiredFieldsDisclaimer className="fr-mb-4v" />
          <form.AppField name="nom">
            {(field) => (
              <field.Input
                label={LIBELLE_DU_NOM}
                info={`${field.state.value.length}/${NOM_LONGUEUR_MAX} caractères`}
                isPending={enCours}
              />
            )}
          </form.AppField>
          <ChoixDeLaVisibiliteDuTag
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
                info={`${field.state.value?.length ?? 0}/${DESCRIPTION_LONGUEUR_MAX} caractères`}
                isPending={enCours}
                textArea
                nativeTextAreaProps={{ rows: 5 }}
              />
            )}
          </form.AppField>
        </CreationDeTagDuCra.Component>
      </form>
    </form.AppForm>
  )
}

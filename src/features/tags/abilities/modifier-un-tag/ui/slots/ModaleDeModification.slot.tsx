'use client'

import type { ModalProps } from '@codegouvfr/react-dsfr/Modal'
import Notice from '@codegouvfr/react-dsfr/Notice'
import { handleSubmit } from '@/libraries/formulaire/hooks'
import { createDynamicModal } from '@/libraries/ui/components'
import { RedAsterisk, RequiredFieldsDisclaimer } from '@/libraries/ui/form'
import { buttonLoadingClassname } from '@/libraries/ui/utils'
import {
  DESCRIPTION_DU_TAG_LONGUEUR_MAX,
  NOM_DU_TAG_LONGUEUR_MAX,
} from '../../../../domain'
import type { TagAffiche } from '../../../../ui/presenters/tag-affiche.presenter'
import { VisibiliteDuTag } from '../components/VisibiliteDuTag'
import { useFormulaireDeModification } from '../hooks/use-formulaire-de-modification'

export const ModificationDUnTag = createDynamicModal<TagAffiche | null>({
  id: 'edit-tag-modal',
  isOpenedByDefault: false,
  initialState: null,
})

const boutonsDeLaModale = (
  enCours: boolean,
  annuler: () => void,
): [
  ModalProps.ActionAreaButtonProps,
  ...ModalProps.ActionAreaButtonProps[],
] => [
  {
    children: 'Annuler les modifications',
    priority: 'secondary',
    disabled: enCours,
    type: 'button',
    onClick: annuler,
  },
  {
    children: 'Enregistrer',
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

const AVERTISSEMENT_DEPARTEMENTAL = (
  <Notice
    className="fr-notice--flex fr-align-items-center fr-my-8v"
    title={
      <span className="fr-text-default--grey fr-text--regular">
        Les modifications seront visibles par l’ensemble des médiateurs
        numériques du département
      </span>
    }
  />
)

const FormulaireDeModification = ({ tag }: { tag: TagAffiche }) => {
  const { form, enCours } = useFormulaireDeModification(
    tag,
    ModificationDUnTag.close,
  )

  return (
    <form.AppForm>
      <form noValidate onSubmit={handleSubmit(form)}>
        <ModificationDUnTag.Component
          title={`Modifier le tag ‘${tag.nom}’`}
          buttons={boutonsDeLaModale(enCours, () => form.reset())}
        >
          {tag.portee === 'Departemental' && AVERTISSEMENT_DEPARTEMENTAL}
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
          <VisibiliteDuTag tag={tag} />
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
        </ModificationDUnTag.Component>
      </form>
    </form.AppForm>
  )
}

export const ModaleDeModification = () => {
  const tag = ModificationDUnTag.useState()

  return tag === null ? null : <FormulaireDeModification tag={tag} />
}

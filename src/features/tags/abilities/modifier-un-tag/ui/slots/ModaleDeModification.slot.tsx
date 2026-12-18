'use client'

import Notice from '@codegouvfr/react-dsfr/Notice'
import { useStore } from '@tanstack/react-form'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { handleSubmit, useAppForm } from '@/libraries/formulaire/hooks'
import { inject } from '@/libraries/nextjs/injection'
import { createDynamicModal } from '@/libraries/ui/components'
import { RedAsterisk, RequiredFieldsDisclaimer } from '@/libraries/ui/form'
import { createToast } from '@/libraries/ui/toast'
import { buttonLoadingClassname } from '@/libraries/ui/utils'
import {
  DESCRIPTION_DU_TAG_LONGUEUR_MAX,
  NOM_DU_TAG_LONGUEUR_MAX,
} from '../../../../domain'
import { APPARENCE_DE_VISIBILITE } from '../../../../ui/labels/apparence-de-visibilite.labels'
import type { TagAffiche } from '../../../../ui/presenters/tag-affiche.presenter'
import { MODIFIER_UN_TAG_ACTION_KEY } from '../../action/modifier-un-tag.key'
import {
  ModifierUnTagValidation,
  type ValeursDeModificationDeTag,
} from '../../action/modifier-un-tag.validation'
import { MODIFIER_UN_TAG_ECHECS } from '../labels/modifier-un-tag-echecs.labels'

export const ModificationDUnTag = createDynamicModal<TagAffiche | null>({
  id: 'edit-tag-modal',
  isOpenedByDefault: false,
  initialState: null,
})

const VisibiliteDuTag = ({ tag }: { tag: TagAffiche }) => {
  if (tag.portee === 'National') {
    return null
  }

  const apparence = APPARENCE_DE_VISIBILITE[tag.portee]

  return (
    <div className="fr-px-4v fr-my-8v fr-border-radius--8 fr-border">
      <div className="fr-flex fr-align-items-center fr-flex-gap-4v">
        <div className="fr-flex-grow-1">
          <p className="fr-text--bold fr-mb-0">
            {tag.equipe === null
              ? apparence.libelle
              : `${apparence.libelle} (${tag.equipe.coordonneePar})`}
          </p>
          <p className="fr-hint-text fr-mb-0">{apparence.aide}</p>
        </div>
        {apparence.illustration}
      </div>
    </div>
  )
}

const FormulaireDeModification = ({ tag }: { tag: TagAffiche }) => {
  const router = useRouter()

  const valeursInitiales: ValeursDeModificationDeTag = {
    tagId: tag.id,
    nom: tag.nom,
    description: tag.description,
  }

  const form = useAppForm({
    validators: { onSubmit: ModifierUnTagValidation },
    defaultValues: valeursInitiales,
    onSubmit: async ({ value }) => {
      const resultat = await inject(MODIFIER_UN_TAG_ACTION_KEY)(value)

      if (!resultat.success) {
        createToast({
          priority: 'error',
          message: MODIFIER_UN_TAG_ECHECS[resultat.error.code],
        })
        return
      }

      ModificationDUnTag.close()
      createToast({
        priority: 'success',
        message: `Le tag ${resultat.data.nom} a bien été modifié.`,
      })
      router.refresh()
    },
  })

  const enCours = useStore(form.store, (state) => state.isSubmitting)

  useEffect(() => {
    form.reset({ tagId: tag.id, nom: tag.nom, description: tag.description })
  }, [form, tag])

  return (
    <form.AppForm>
      <form noValidate onSubmit={handleSubmit(form)}>
        <ModificationDUnTag.Component
          title={`Modifier le tag ‘${tag.nom}’`}
          buttons={[
            {
              children: 'Annuler les modifications',
              priority: 'secondary',
              disabled: enCours,
              type: 'button',
              onClick: () => form.reset(),
            },
            {
              children: 'Enregistrer',
              type: 'submit',
              ...buttonLoadingClassname(enCours),
              doClosesModal: false,
            },
          ]}
        >
          {tag.portee === 'Departemental' && (
            <Notice
              className="fr-notice--flex fr-align-items-center fr-my-8v"
              title={
                <span className="fr-text-default--grey fr-text--regular">
                  Les modifications seront visibles par l’ensemble des
                  médiateurs numériques du département
                </span>
              }
            />
          )}
          <RequiredFieldsDisclaimer className="fr-mb-4v" />
          <form.AppField name="nom">
            {(field) => (
              <field.Input
                label={
                  <>
                    Nom du tag <RedAsterisk />
                  </>
                }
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

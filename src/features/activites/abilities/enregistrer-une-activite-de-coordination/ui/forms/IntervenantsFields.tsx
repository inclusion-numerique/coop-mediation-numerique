import type { CraAnimationData } from '@/features/activites/abilities/enregistrer-une-activite-de-coordination/ui/forms/cra-animation.validation'
import type { DefaultValues } from '@/libraries/formulaire'
import { withFieldGroup } from '@/libraries/formulaire/hooks'
import { RedAsterisk } from '@/libraries/ui/form'
import { AideContextuelle } from '@/libraries/ui/primitives'

const valeursDuGroupe: Pick<
  DefaultValues<CraAnimationData>,
  'mediateurs' | 'structures' | 'autresActeurs'
> = {}

const CLASSES_DU_COMPTEUR = {
  label: 'fr-col-12 fr-col-md-10 fr-col-sm-9 fr-mb-0 fr-text--medium fr-my-1v',
  wrap: 'fr-col-12 fr-col-md-2 fr-col-sm-3 fr-mt-0',
  nativeInputOrTextArea: 'fr-input--plus-minus',
}

const participantsId = 'participants-fieldset'

export const IntervenantsFields = withFieldGroup({
  defaultValues: valeursDuGroupe,
  props: {} as { isPending: boolean },
  render: ({ group, isPending }) => (
    <fieldset
      className="fr-fieldset"
      id={participantsId}
      aria-labelledby={`${participantsId}-legend`}
    >
      <legend
        className="fr-fieldset__legend fr-text--semi-bold fr-pb-0"
        id={`${participantsId}-legend`}
      >
        Auprès de qui êtes-vous intervenu ? <RedAsterisk />
      </legend>

      <div className="fr-fieldset__element">
        <p className="fr-text-mention--grey fr-text--xs">
          Renseignez le nombre de participants
        </p>
        <ul className="fr-list-group fr-list-group--bordered fr-border-default--grey fr-border-radius--8">
          <li>
            <group.AppField name="mediateurs">
              {(field) => (
                <field.Stepper
                  className="fr-grid-row fr-flex-sm fr-align-items-center fr-p-6v fr-m-0"
                  classes={CLASSES_DU_COMPTEUR}
                  label="Médiateur·ice·s numérique·s"
                  aide={
                    <AideContextuelle libelle="Médiateur·ice·s numérique·s">
                      <p>Médiateurs numériques et conseillers numériques</p>
                    </AideContextuelle>
                  }
                  addTitle="Ajouter un médiateur ou une médiatrice numérique"
                  removeTitle="Retirer un un médiateur ou une médiatrice numérique"
                  size="small"
                  isPending={isPending}
                />
              )}
            </group.AppField>
          </li>
          <li>
            <group.AppField name="structures">
              {(field) => (
                <field.Stepper
                  className="fr-grid-row fr-flex-sm fr-align-items-center fr-p-6v fr-m-0"
                  classes={CLASSES_DU_COMPTEUR}
                  label="Structure·s"
                  aide={
                    <AideContextuelle libelle="Structure·s">
                      <p>
                        Collectivités, organismes publics, associations,
                        entreprises...
                      </p>
                    </AideContextuelle>
                  }
                  addTitle="Ajouter une structure"
                  removeTitle="Retirer une structure"
                  size="small"
                  isPending={isPending}
                />
              )}
            </group.AppField>
          </li>
          <li>
            <group.AppField name="autresActeurs">
              {(field) => (
                <field.Stepper
                  className="fr-grid-row fr-flex-sm fr-align-items-center fr-p-6v fr-m-0"
                  classes={CLASSES_DU_COMPTEUR}
                  label="Autres acteur.trice.s (Réseau d’inclusion numérique)"
                  aide={
                    <AideContextuelle libelle="Autres acteur.trice.s (Réseau d’inclusion numérique)">
                      <p>Aidants, travailleurs sociaux...</p>
                    </AideContextuelle>
                  }
                  addTitle="Ajouter un autre acteur ou actrice"
                  removeTitle="Retirer un autre acteur ou actrice"
                  size="small"
                  isPending={isPending}
                />
              )}
            </group.AppField>
          </li>
        </ul>
      </div>
    </fieldset>
  ),
})

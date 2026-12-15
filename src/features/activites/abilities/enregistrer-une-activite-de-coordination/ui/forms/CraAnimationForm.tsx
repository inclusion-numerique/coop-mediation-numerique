'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import { useSelector } from '@tanstack/react-form'
import { useRouter } from 'next/navigation'
import { ENREGISTRER_UNE_ACTIVITE_DE_COORDINATION_ACTION_KEY } from '@/features/activites/abilities/enregistrer-une-activite-de-coordination/action/enregistrer-une-activite-de-coordination.key'
import {
  CraAnimationData,
  CraAnimationValidation,
} from '@/features/activites/abilities/enregistrer-une-activite-de-coordination/ui/forms/cra-animation.validation'
import { saisieDeLAnimation } from '@/features/activites/abilities/enregistrer-une-activite-de-coordination/ui/presenters/saisie-du-formulaire.presenter'
import {
  debutDispositifConum,
  derniereDateDuFormulaire,
} from '@/features/activites/ui/forms/date-du-cra.validation'
import { TagsFields } from '@/features/activites/ui/forms/saisie/TagsFields'
import {
  INITIATIVE_OPTIONS,
  THEMATIQUE_ANIMATION_OPTIONS,
  TYPE_ANIMATION_OPTIONS,
} from '@/features/activites/ui/labels/libelles/animation.labels'
import { cheminDeLaSaisie } from '@/features/activites/ui/presenters/saisie/chemin-de-la-copie.presenter'
import type { Tag } from '@/features/activites/ui/presenters/saisie/tag-du-cra.presenter'
import { cheminInterne } from '@/libraries/chemin-interne'
import type { DefaultValues } from '@/libraries/formulaire'
import { handleSubmit, useAppForm } from '@/libraries/formulaire/hooks'
import { replaceRouteWithoutRerender } from '@/libraries/navigateur'
import { inject } from '@/libraries/nextjs/injection'
import type { SelectOption } from '@/libraries/ui'
import { RedAsterisk } from '@/libraries/ui/form'
import { createToast } from '@/libraries/ui/toast'
import { ENREGISTRER_UNE_ACTIVITE_DE_COORDINATION_ECHECS } from '../labels/enregistrer-une-activite-de-coordination-echecs.labels'

type CraAnimationFormProps = {
  defaultValues: DefaultValues<CraAnimationData> & { coordinateurId: string }
  dureeOptions: SelectOption[]
  initialTagsOptions: Tag[]
  retour?: string | undefined
}

const CraAnimationForm = ({
  defaultValues,
  dureeOptions,
  initialTagsOptions,
  retour,
}: CraAnimationFormProps) => {
  const router = useRouter()
  const participantsId = 'participants-fieldset'

  const form = useAppForm({
    validators: {
      onSubmit: CraAnimationValidation,
    },
    defaultValues,
    listeners: {
      onChange: ({ formApi }) => {
        replaceRouteWithoutRerender(
          cheminDeLaSaisie('animation', formApi.state.values),
        )
      },
    },
    onSubmit: async ({ value }) => {
      const resultat = await inject(
        ENREGISTRER_UNE_ACTIVITE_DE_COORDINATION_ACTION_KEY,
      )(saisieDeLAnimation(CraAnimationValidation.parse(value)))
      if (!resultat.success) {
        createToast({
          priority: 'error',
          message:
            ENREGISTRER_UNE_ACTIVITE_DE_COORDINATION_ECHECS[
              resultat.error.code
            ],
        })
        return
      }
      createToast({
        priority: 'success',
        message: 'L’animation a bien été enregistrée.',
      })
      router.push(cheminInterne(retour, '/coop/mes-coordinations'))
      router.refresh()
    },
  })

  const isPending = useSelector(form.store, (state) => state.isSubmitting)

  return (
    <form.AppForm>
      <form noValidate onSubmit={handleSubmit(form)}>
        <div className="fr-flex fr-direction-column fr-direction-md-row fr-flex-gap-0 fr-flex-gap-md-4v">
          <form.AppField name="date">
            {(field) => (
              <field.Input
                className="fr-flex-basis-0 fr-flex-grow-1 fr-mb-8v"
                isPending={isPending}
                nativeInputProps={{
                  type: 'date',
                  min: debutDispositifConum,
                  max: derniereDateDuFormulaire(),
                }}
                classes={{ nativeInputOrTextArea: 'fr-input--tall' }}
                label={
                  <>
                    Date de l’intervention <RedAsterisk />
                  </>
                }
              />
            )}
          </form.AppField>
          <form.AppField name="duree.duree">
            {(field) => (
              <div className="fr-flex-basis-0 fr-flex-grow-1 fr-mb-8v">
                <field.Select
                  isPending={isPending}
                  options={dureeOptions}
                  className="fr-input--tall"
                  placeholder="Sélectionnez une durée"
                  label={
                    <>
                      Durée de l’intervention <RedAsterisk />
                    </>
                  }
                />
                {field.state.value === 'personnaliser' && (
                  <div className="fr-flex fr-flex-gap-4v">
                    <form.AppField
                      name="duree.dureePersonnaliseeHeures"
                      defaultValue={0}
                    >
                      {(field) => (
                        <div className="fr-flex-basis-0 fr-flex-grow-1">
                          <field.Input
                            isPending={isPending}
                            addinEnd={
                              <span
                                className="fr-mr-4v"
                                style={{ lineHeight: '56px' }}
                              >
                                h
                              </span>
                            }
                            classes={{
                              nativeInputOrTextArea: 'fr-input--tall',
                            }}
                            nativeInputProps={{
                              type: 'number',
                              min: 0,
                              max: 23,
                              step: 1,
                            }}
                            label="Nombre d’heures"
                            hideLabel
                          />
                        </div>
                      )}
                    </form.AppField>
                    <form.AppField
                      name="duree.dureePersonnaliseeMinutes"
                      defaultValue={0}
                    >
                      {(field) => (
                        <div className="fr-flex-basis-0 fr-flex-grow-1">
                          <field.Input
                            isPending={isPending}
                            addinEnd={
                              <span
                                className="fr-mr-2v"
                                style={{ lineHeight: '56px' }}
                              >
                                min
                              </span>
                            }
                            classes={{
                              nativeInputOrTextArea: 'fr-input--tall',
                            }}
                            nativeInputProps={{
                              type: 'number',
                              min: 0,
                              max: 59,
                              step: 1,
                            }}
                            label="Nombre de minutes"
                            hideLabel
                          />
                        </div>
                      )}
                    </form.AppField>
                  </div>
                )}
              </div>
            )}
          </form.AppField>
        </div>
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
                <form.AppField name="mediateurs">
                  {(field) => (
                    <field.Stepper
                      className="fr-grid-row fr-flex-sm fr-align-items-center fr-p-6v fr-m-0"
                      classes={{
                        label:
                          'fr-col-12 fr-col-md-10 fr-col-sm-9 fr-mb-0 fr-text--medium fr-my-1v',
                        wrap: 'fr-col-12 fr-col-md-2 fr-col-sm-3 fr-mt-0',
                        nativeInputOrTextArea: 'fr-input--plus-minus',
                      }}
                      label={
                        <>
                          Médiateur·ice·s numérique·s{' '}
                          <Button
                            className="fr-px-1v fr-ml-1v"
                            title="Plus d’information à propos des médiateurs numériques"
                            aria-label="Plus d’information à propos des médiateurs numériques"
                            priority="tertiary no outline"
                            size="small"
                            type="button"
                            aria-describedby="tooltip-mediateurs-numeriques"
                          >
                            <span
                              className="ri-information-line fr-text--lg"
                              aria-hidden
                            />
                          </Button>
                          <span
                            className="fr-tooltip fr-placement"
                            id="tooltip-mediateurs-numeriques"
                            role="tooltip"
                            aria-hidden
                          >
                            Médiateurs numériques et conseillers numériques
                          </span>
                        </>
                      }
                      addTitle="Ajouter un médiateur ou une médiatrice numérique"
                      removeTitle="Retirer un un médiateur ou une médiatrice numérique"
                      size="small"
                      isPending={isPending}
                    />
                  )}
                </form.AppField>
              </li>
              <li>
                <form.AppField name="structures">
                  {(field) => (
                    <field.Stepper
                      className="fr-grid-row fr-flex-sm fr-align-items-center fr-p-6v fr-m-0"
                      classes={{
                        label:
                          'fr-col-12 fr-col-md-10 fr-col-sm-9 fr-mb-0 fr-text--medium fr-my-1v',
                        wrap: 'fr-col-12 fr-col-md-2 fr-col-sm-3 fr-mt-0',
                        nativeInputOrTextArea: 'fr-input--plus-minus',
                      }}
                      label={
                        <>
                          Structure·s{' '}
                          <Button
                            className="fr-px-1v fr-ml-1v"
                            title="Plus d’information à propos des structures"
                            aria-label="Plus d’information à propos des structures"
                            priority="tertiary no outline"
                            size="small"
                            type="button"
                            aria-describedby="tooltip-structures"
                          >
                            <span
                              className="ri-information-line fr-text--lg"
                              aria-hidden
                            />
                          </Button>
                          <span
                            className="fr-tooltip fr-placement"
                            id="tooltip-structures"
                            role="tooltip"
                            aria-hidden
                          >
                            Collectivités, organismes publics, associations,
                            entreprises...
                          </span>
                        </>
                      }
                      addTitle="Ajouter une structure"
                      removeTitle="Retirer une structure"
                      size="small"
                      isPending={isPending}
                    />
                  )}
                </form.AppField>
              </li>
              <li>
                <form.AppField name="autresActeurs">
                  {(field) => (
                    <field.Stepper
                      className="fr-grid-row fr-flex-sm fr-align-items-center fr-p-6v fr-m-0"
                      classes={{
                        label:
                          'fr-col-12 fr-col-md-10 fr-col-sm-9 fr-mb-0 fr-text--medium fr-my-1v',
                        wrap: 'fr-col-12 fr-col-md-2 fr-col-sm-3 fr-mt-0',
                        nativeInputOrTextArea: 'fr-input--plus-minus',
                      }}
                      label={
                        <>
                          Autres acteur.trice.s (Réseau d’inclusion numérique){' '}
                          <Button
                            className="fr-px-1v fr-ml-1v"
                            title="Plus d’information à propos des autres acteurs"
                            aria-label="Plus d’information à propos des autres acteurs"
                            priority="tertiary no outline"
                            size="small"
                            type="button"
                            aria-describedby="tooltip-autres-acteurs"
                          >
                            <span
                              className="ri-information-line fr-text--lg"
                              aria-hidden
                            />
                          </Button>
                          <span
                            className="fr-tooltip fr-placement"
                            id="tooltip-autres-acteurs"
                            role="tooltip"
                            aria-hidden
                          >
                            Aidants, travailleurs sociaux...
                          </span>
                        </>
                      }
                      addTitle="Ajouter un autre acteur ou actrice"
                      removeTitle="Retirer un autre acteur ou actrice"
                      size="small"
                      isPending={isPending}
                    />
                  )}
                </form.AppField>
              </li>
            </ul>
          </div>
        </fieldset>
        <hr className="fr-separator-12v fr-mb-8v" />
        <form.AppField name="typeAnimation">
          {(subField) => (
            <>
              <subField.Select
                isPending={isPending}
                options={TYPE_ANIMATION_OPTIONS}
                className="fr-py-4v"
                placeholder="Sélectionnez le type d’animation"
                label={
                  <>
                    Type d’animation <RedAsterisk />
                  </>
                }
              />
              {subField.state.value === 'Autre' && (
                <form.AppField name="typeAnimationAutre">
                  {(field) => (
                    <field.Input
                      label="Veuillez préciser le choix “Autre” :"
                      className="fr-mb-8v"
                      size="x-large"
                      nativeInputProps={{
                        placeholder: 'À compléter',
                      }}
                      isPending={isPending}
                    />
                  )}
                </form.AppField>
              )}
            </>
          )}
        </form.AppField>
        <form.AppField name="initiative">
          {(field) => (
            <field.RadioButtons
              className="fr-flex-basis-0 fr-flex-grow-1 fr-mt-8v"
              classes={{
                content: 'fr-display-grid fr-grid--2x1 fr-grid-gap-2v',
              }}
              isPending={isPending}
              options={INITIATIVE_OPTIONS}
              orientation="horizontal"
              legend="Qui est à l’initiative de cette intervention ?"
              hintText="Est-ce que vous répondez à une demande (problématique/besoin) ou cette intervention est à votre initiative ?"
            />
          )}
        </form.AppField>
        <form.AppField name="thematiquesAnimation">
          {(field) => (
            <>
              <field.Checkbox
                className="fr-flex-basis-0 fr-flex-grow-1 fr-mt-8v"
                classes={{
                  content: 'fr-display-grid fr-grid--1x1 fr-grid-gap-2v',
                }}
                isPending={isPending}
                options={THEMATIQUE_ANIMATION_OPTIONS}
                orientation="horizontal"
                legend={
                  <>
                    Thématiques d’animation <RedAsterisk />
                  </>
                }
                hintText="Vous pouvez sélectionner un ou plusieurs choix."
              />
              {field.state.value?.includes('Autre') && (
                <form.AppField name="thematiqueAnimationAutre">
                  {(subField) => (
                    <subField.Input
                      label="Veuillez préciser le choix “Autre” :"
                      className="fr-mb-8v"
                      size="x-large"
                      nativeInputProps={{ placeholder: 'À compléter' }}
                      isPending={isPending}
                    />
                  )}
                </form.AppField>
              )}
            </>
          )}
        </form.AppField>
        <hr className="fr-separator-12v" />
        <TagsFields
          form={form}
          fields={{ tags: 'tags' }}
          isPending={isPending}
          initialTagsOptions={initialTagsOptions}
        />
        <form.AppField name="notes">
          {(field) => (
            <field.RichTextarea
              label="Notes sur l’animation"
              hint={
                <>
                  Vous pouvez rédiger ici une note contextuelle sur l’activité
                  réalisée.
                  <br />
                  Ces notes sont personnelles et vous les retrouverez dans votre
                  historique d’activités.
                </>
              }
              isPending={isPending}
              className="fr-mt-12v"
            />
          )}
        </form.AppField>
        <div className="fr-btns-group fr-mt-12v fr-mb-30v">
          <form.Submit isPending={isPending}>
            Enregistrer l’activité
          </form.Submit>
          <Button priority="secondary" linkProps={{ href: retour ?? '/coop' }}>
            Annuler
          </Button>
        </div>
      </form>
    </form.AppForm>
  )
}

export default CraAnimationForm

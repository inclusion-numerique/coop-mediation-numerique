'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import { useSelector } from '@tanstack/react-form'
import { useRouter } from 'next/navigation'
import { ENREGISTRER_UNE_ACTIVITE_DE_COORDINATION_ACTION_KEY } from '@/features/activites/abilities/enregistrer-une-activite-de-coordination/action/enregistrer-une-activite-de-coordination.key'
import {
  type CraPartenariatData,
  CraPartenariatValidation,
} from '@/features/activites/abilities/enregistrer-une-activite-de-coordination/ui/forms/cra-partenariat.validation'
import { saisieDuPartenariat } from '@/features/activites/abilities/enregistrer-une-activite-de-coordination/ui/presenters/saisie-du-formulaire.presenter'
import {
  debutDispositifConum,
  derniereDateDuFormulaire,
} from '@/features/activites/ui/forms/date-du-cra.validation'
import { TagsFields } from '@/features/activites/ui/forms/saisie/TagsFields'
import { useMesureDeLaSaisie } from '@/features/activites/ui/hooks/use-mesure-de-la-saisie'
import {
  ECHELON_TERRITORIAL_OPTIONS,
  NATURE_OPTIONS,
  TYPE_DE_STRUCTURE_PARTENAIRE_OPTIONS,
} from '@/features/activites/ui/labels/libelles/partenariat.labels'
import { cheminDeLaSaisie } from '@/features/activites/ui/presenters/saisie/chemin-de-la-copie.presenter'
import { origineDeLaSaisie } from '@/features/activites/ui/presenters/saisie/mesures-de-la-saisie.presenter'
import type { Tag } from '@/features/activites/ui/presenters/saisie/tag-du-cra.presenter'
import { cheminInterne } from '@/libraries/chemin-interne'
import type { DefaultValues } from '@/libraries/formulaire'
import { handleSubmit, useAppForm } from '@/libraries/formulaire/hooks'
import { replaceRouteWithoutRerender } from '@/libraries/navigateur'
import { inject } from '@/libraries/nextjs/injection'
import { RedAsterisk } from '@/libraries/ui/form'
import { createToast } from '@/libraries/ui/toast'
import { ENREGISTRER_UNE_ACTIVITE_DE_COORDINATION_ECHECS } from '../labels/enregistrer-une-activite-de-coordination-echecs.labels'

type CraPartenariatFormProps = {
  defaultValues: DefaultValues<CraPartenariatData> & { coordinateurId: string }
  initialTagsOptions: Tag[]
  retour?: string | undefined
}

const valueMatching =
  (item: string) =>
  ({ value }: { value: string }) =>
    value === item

const CraPartenariatForm = ({
  defaultValues,
  initialTagsOptions,
  retour,
}: CraPartenariatFormProps) => {
  const router = useRouter()
  const mesurerLEnregistrement = useMesureDeLaSaisie({
    type: 'coordination',
    origine: origineDeLaSaisie(defaultValues),
  })

  const form = useAppForm({
    validators: {
      onSubmit: CraPartenariatValidation,
    },
    defaultValues,
    listeners: {
      onChange: ({ formApi }) => {
        replaceRouteWithoutRerender(
          cheminDeLaSaisie('partenariat', formApi.state.values),
        )
      },
    },
    onSubmit: async ({ value }) => {
      const resultat = await inject(
        ENREGISTRER_UNE_ACTIVITE_DE_COORDINATION_ACTION_KEY,
      )(saisieDuPartenariat(CraPartenariatValidation.parse(value)))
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
        message: 'Le partenariat a bien été enregistré.',
      })
      mesurerLEnregistrement({
        notes: value.notes,
        tags: value.tags ?? [],
      })
      router.push(cheminInterne(retour, '/coop/mes-coordinations'))
      router.refresh()
    },
  })

  const isPending = useSelector(form.store, (state) => state.isSubmitting)

  return (
    <form.AppForm>
      <form noValidate onSubmit={handleSubmit(form)}>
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
                  Date de lancement du partenariat <RedAsterisk />
                </>
              }
              hintText="Renseignez la date à laquelle le partenariat avec la ou les structure·s partenaire·s a commencé."
            />
          )}
        </form.AppField>
        <form.AppField name="nom">
          {(field) => (
            <field.Input
              label="Nom du partenariat"
              className="fr-mb-8v"
              size="x-large"
              nativeInputProps={{
                placeholder: 'Renseignez le nom du partenariat',
              }}
              isPending={isPending}
            />
          )}
        </form.AppField>
        <form.AppField name="naturePartenariat">
          {(field) => (
            <div className="fr-py-4v">
              <field.MultiSelect
                isPending={isPending}
                options={NATURE_OPTIONS}
                placeholder="Sélectionnez la ou les natures du partenariat"
                hint="Vous pouvez sélectionner un ou plusieurs choix."
                grand
                libelleDuBouton="Voir la liste des natures de partenariat"
                label={
                  <>
                    Nature du partenariat <RedAsterisk />
                  </>
                }
              />
              {(field.state.value?.length ?? 0) > 0 && (
                <field.SelectedItems
                  itemToString={(item: string) =>
                    NATURE_OPTIONS.find(valueMatching(item))?.label ?? ''
                  }
                  itemToKey={(item: string) => item}
                />
              )}
              {field.state.value?.includes('Autre') && (
                <form.AppField name="naturePartenariatAutre">
                  {(field) => (
                    <field.Input
                      label="Veuillez préciser le choix “Autre” :"
                      className="fr-mb-8v"
                      size="x-large"
                      nativeInputProps={{ placeholder: 'À compléter' }}
                      isPending={isPending}
                    />
                  )}
                </form.AppField>
              )}
            </div>
          )}
        </form.AppField>
        <form.AppField name="echelonTerritorial">
          {(field) => (
            <field.Select
              isPending={isPending}
              options={ECHELON_TERRITORIAL_OPTIONS}
              className="fr-py-4v"
              placeholder="Choisir un échelon"
              label="Échelon territorial du partenariat"
            />
          )}
        </form.AppField>
        <hr className="fr-separator-12v" />
        <p className="fr-text--bold fr-mb-0">Structure·s partenaire·s</p>
        <p className="fr-text--xs fr-text-mention--grey fr-mb-4v">
          Vous pouvez renseigner une ou plusieurs structure·s partenaires
        </p>
        <form.Field name="structuresPartenaires" mode="array">
          {(field) => (
            <>
              {field.state.value?.map((_, index: number) => (
                <fieldset
                  key={index}
                  className="fr-fieldset--neutre fr-position-relative fr-border fr-px-8v fr-my-6v fr-border-radius--4"
                >
                  <legend className="fr-my-6v fr-text--xs fr-text-mention--grey fr-text--bold fr-text--uppercase">
                    Partenaire #{index + 1}
                  </legend>
                  {(field.state.value?.length ?? 0) > 1 && (
                    <Button
                      type="button"
                      size="small"
                      className="fr-position-absolute fr-top-0 fr-right-0 fr-mt-5v fr-mr-8v"
                      priority="tertiary no outline"
                      iconId="fr-icon-close-circle-line"
                      iconPosition="right"
                      onClick={() => field.removeValue(index)}
                    >
                      Retirer
                      <span className="fr-sr-only">
                        {' '}
                        le partenaire #{index + 1}
                      </span>
                    </Button>
                  )}
                  <form.AppField name={`structuresPartenaires[${index}].nom`}>
                    {(subField) => (
                      <subField.Input
                        label={
                          <>
                            Nom de la structure partenaire <RedAsterisk />
                          </>
                        }
                        className="fr-mb-2v"
                        size="x-large"
                        nativeInputProps={{
                          placeholder:
                            'Renseignez le nom de la structure partenaire',
                        }}
                        isPending={isPending}
                      />
                    )}
                  </form.AppField>
                  <form.AppField name={`structuresPartenaires[${index}].type`}>
                    {(subField) => (
                      <>
                        <subField.Select
                          isPending={isPending}
                          options={TYPE_DE_STRUCTURE_PARTENAIRE_OPTIONS}
                          className="fr-py-4v"
                          placeholder="Choisir"
                          label={
                            <>
                              Type de la structure partenaire <RedAsterisk />
                            </>
                          }
                        />
                        {subField.state.value === 'Autre' && (
                          <form.AppField
                            name={`structuresPartenaires[${index}].typeAutre`}
                          >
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
                </fieldset>
              ))}
              <Button
                type="button"
                priority="secondary"
                size="large"
                iconId="fr-icon-add-line"
                className="fr-width-full fr-justify-content-center"
                onClick={() => {
                  field.pushValue({})
                  form.validate('change')
                }}
              >
                Ajouter une structure partenaire
              </Button>
            </>
          )}
        </form.Field>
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
              label="Notes sur le partenariat"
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

export default CraPartenariatForm

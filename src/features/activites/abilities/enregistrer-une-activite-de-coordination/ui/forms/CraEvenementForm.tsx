'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import { useSelector } from '@tanstack/react-form'
import { useRouter } from 'next/navigation'
import { ENREGISTRER_UNE_ACTIVITE_DE_COORDINATION_ACTION_KEY } from '@/features/activites/abilities/enregistrer-une-activite-de-coordination/action/enregistrer-une-activite-de-coordination.key'
import {
  type CraEvenementData,
  CraEvenementValidation,
} from '@/features/activites/abilities/enregistrer-une-activite-de-coordination/ui/forms/cra-evenement.validation'
import { saisieDeLEvenement } from '@/features/activites/abilities/enregistrer-une-activite-de-coordination/ui/presenters/saisie-du-formulaire.presenter'
import {
  debutDispositifConum,
  derniereDateDuFormulaire,
} from '@/features/activites/ui/forms/date-du-cra.validation'
import { TagsFields } from '@/features/activites/ui/forms/saisie/TagsFields'
import { useMesureDeLaSaisie } from '@/features/activites/ui/hooks/use-mesure-de-la-saisie'
import {
  ECHELON_TERRITORIAL_OPTIONS,
  ORGANISATEURS_OPTIONS,
  TYPE_EVENEMENT_OPTIONS,
} from '@/features/activites/ui/labels/libelles/evenement.labels'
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

type CraEvenementFormProps = {
  defaultValues: DefaultValues<CraEvenementData> & { coordinateurId: string }
  initialTagsOptions: Tag[]
  retour?: string | undefined
}

const valueMatching =
  (item: string) =>
  ({ value }: { value: string }) =>
    value === item

const CraEvenementForm = ({
  defaultValues,
  initialTagsOptions,
  retour,
}: CraEvenementFormProps) => {
  const router = useRouter()
  const mesurerLEnregistrement = useMesureDeLaSaisie({
    type: 'coordination',
    origine: origineDeLaSaisie(defaultValues),
  })

  const form = useAppForm({
    validators: {
      onSubmit: CraEvenementValidation,
    },
    defaultValues,
    listeners: {
      onChange: ({ formApi }) => {
        replaceRouteWithoutRerender(
          cheminDeLaSaisie('evenement', formApi.state.values),
        )
      },
    },
    onSubmit: async ({ value }) => {
      const resultat = await inject(
        ENREGISTRER_UNE_ACTIVITE_DE_COORDINATION_ACTION_KEY,
      )(saisieDeLEvenement(CraEvenementValidation.parse(value)))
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
        message: 'L’événement a bien été enregistré.',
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
                  Date de l’évènement <RedAsterisk />
                </>
              }
              hintText="Si l'événement se déroule sur plusieurs jours, renseigner la date de début de l'événement."
            />
          )}
        </form.AppField>
        <form.AppField name="participants">
          {(field) => (
            <field.Stepper
              className="fr-grid-row fr-flex-sm fr-align-items-center fr-border fr-p-6v fr-border-radius--4"
              classes={{
                label:
                  'fr-col-12 fr-col-md-10 fr-col-sm-9 fr-mb-0 fr-text--medium fr-my-1v',
                wrap: 'fr-col-12 fr-col-md-2 fr-col-sm-3 fr-mt-0',
                nativeInputOrTextArea: 'fr-input--plus-minus',
              }}
              label={
                <>
                  Nombre de participants à l’évènement <RedAsterisk />
                </>
              }
              addTitle="Ajouter un participant"
              removeTitle="Retirer un participant"
              size="small"
              isPending={isPending}
            />
          )}
        </form.AppField>
        <hr className="fr-separator-12v" />
        <form.AppField name="nom">
          {(field) => (
            <field.Input
              label="Nom de l’évènement"
              className="fr-mb-8v"
              size="x-large"
              nativeInputProps={{
                placeholder: 'Renseignez le nom de l’évènement',
              }}
              isPending={isPending}
            />
          )}
        </form.AppField>
        <form.AppField name="typeEvenement">
          {(field) => (
            <>
              <field.Select
                isPending={isPending}
                options={TYPE_EVENEMENT_OPTIONS}
                className="fr-py-4v"
                placeholder="Choisir un type"
                label={
                  <>
                    Type d’évènement <RedAsterisk />
                  </>
                }
              />
              {field.state.value === 'Autre' && (
                <form.AppField name="typeEvenementAutre">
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
            </>
          )}
        </form.AppField>
        <form.AppField name="organisateurs">
          {(field) => (
            <div className="fr-py-4v">
              <field.MultiSelect
                isPending={isPending}
                options={ORGANISATEURS_OPTIONS}
                placeholder="Sélectionnez le ou les organisateur(s)"
                hint="Vous pouvez sélectionner un ou plusieurs choix."
                grand
                libelleDuBouton="Voir la liste des organisateurs"
                label={
                  <>
                    Organisé par <RedAsterisk />
                  </>
                }
              />
              {(field.state.value?.length ?? 0) > 0 && (
                <field.SelectedItems
                  itemToString={(item: string) =>
                    ORGANISATEURS_OPTIONS.find(valueMatching(item))?.label ?? ''
                  }
                  itemToKey={(item: string) => item}
                />
              )}
              {field.state.value?.includes('Autre') && (
                <form.AppField name="organisateurAutre">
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
              label="Échelon territorial de l’évènement"
            />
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
              label="Notes sur l’évènement"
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

export default CraEvenementForm

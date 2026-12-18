'use client'

import { withForm } from '@/libraries/formulaire/hooks'
import { ChampsHoraires } from '../components/ChampsHoraires'
import { informationsPratiquesFormOptions } from './informations-pratiques.form-data'

const proprietes: { isPending: boolean } = { isPending: false }

export const InformationsPratiquesEditionFields = withForm({
  ...informationsPratiquesFormOptions,
  props: proprietes,
  render: ({ form, isPending }) => {
    return (
      <>
        <form.AppField name="siteWeb">
          {(field) => (
            <field.Input
              label="Site internet"
              hintText="Plusieurs adresses peuvent être séparées par « | »"
              isPending={isPending}
            />
          )}
        </form.AppField>
        <fieldset className="fr-fieldset--neutre fr-mt-4v">
          <legend className="fr-text--regular fr-mb-2w">
            Horaires d’ouverture
          </legend>
          <form.AppForm>
            <ChampsHoraires form={form} isPending={isPending} />
          </form.AppForm>
        </fieldset>
        <form.AppField name="horairesComment">
          {(field) => (
            <field.Input
              label="Précision sur les horaires"
              hintText="Par exemple : fermé les jours fériés"
              isPending={isPending}
            />
          )}
        </form.AppField>
        <form.AppField name="ficheAccesLibre">
          {(field) => (
            <field.Input
              label="Fiche Acceslibre"
              hintText="https://acceslibre.beta.gouv.fr/..."
              isPending={isPending}
            />
          )}
        </form.AppField>
        <form.AppField name="priseRdv">
          {(field) => (
            <field.Input
              label="Prise de rendez-vous en ligne"
              isPending={isPending}
            />
          )}
        </form.AppField>
      </>
    )
  },
})

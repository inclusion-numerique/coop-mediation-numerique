'use client'

import { useSelector } from '@tanstack/react-form'
import { withForm } from '@/libraries/formulaire/hooks'
import { RedAsterisk } from '@/libraries/ui/form'
import { LegendeDesModalitesDAcces } from '../../components/LegendeDesModalitesDAcces'
import { creerLieuActiviteFormOptions } from '../creer-lieu-activite.form-options'
import { ModeDAccesField } from './ModeDAccesField'

const libelleObligatoire = (texte: string) => (
  <>
    {texte} <RedAsterisk />
  </>
)

const proprietes: { isPending: boolean } = { isPending: false }

export const ModesDAccesFields = withForm({
  ...creerLieuActiviteFormOptions,
  props: proprietes,
  render: ({ form, isPending }) => {
    const parTelephone = useSelector(
      form.store,
      (state) => state.values.modalitesAcces.parTelephone === true,
    )
    const parMail = useSelector(
      form.store,
      (state) => state.values.modalitesAcces.parMail === true,
    )

    return (
      <fieldset className="fr-fieldset--neutre">
        <LegendeDesModalitesDAcces />
        <div className="fr-flex fr-direction-column fr-flex-gap-3v">
          <ModeDAccesField
            form={form}
            isPending={isPending}
            champ="surPlace"
            libelle="Se présenter sur place"
          />

          <ModeDAccesField
            form={form}
            isPending={isPending}
            champ="parTelephone"
            libelle="Téléphoner"
          />

          {parTelephone && (
            <form.AppField name="modalitesAcces.numeroTelephone">
              {(field) => (
                <field.Input
                  className="fr-mb-0"
                  isPending={isPending}
                  label={libelleObligatoire('Précisez le téléphone de contact')}
                  hintText="Exemples : 06 00 00 00 00 ou 0600000000"
                />
              )}
            </form.AppField>
          )}

          <ModeDAccesField
            form={form}
            isPending={isPending}
            champ="parMail"
            libelle="Contacter par mail"
          />

          {parMail && (
            <form.AppField name="modalitesAcces.adresseMail">
              {(field) => (
                <field.Input
                  className="fr-mb-0"
                  isPending={isPending}
                  label={libelleObligatoire(
                    'Précisez l’adresse mail de contact',
                  )}
                  hintText="Format attendu : nom@domaine.fr"
                />
              )}
            </form.AppField>
          )}
        </div>
      </fieldset>
    )
  },
})

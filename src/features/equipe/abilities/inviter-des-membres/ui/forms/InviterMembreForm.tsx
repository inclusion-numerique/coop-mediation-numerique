'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import Tag from '@codegouvfr/react-dsfr/Tag'
import type { KeyboardEvent } from 'react'
import { handleSubmit } from '@/libraries/formulaire/hooks'
import { champLePlusProche, focusApresRetrait } from '@/libraries/ui/hooks'
import { RechercheDePersonne } from '../components/RechercheDePersonne'
import { useFormulaireDInvitation } from '../hooks/use-formulaire-d-invitation'
import { PersonneAInviterComboBox } from './PersonneAInviterComboBox'
import { ajouter, cleDe, libelleDe } from './personne-a-inviter.form-data'

const pasDeSoumissionDepuisLaRecherche = (
  evenement: KeyboardEvent<HTMLFormElement>,
) => {
  if (
    evenement.key === 'Enter' &&
    evenement.target instanceof HTMLInputElement
  ) {
    evenement.preventDefault()
  }
}

const InviterMembreForm = () => {
  const { form, isPending, aucunMembre } = useFormulaireDInvitation()

  return (
    <form.AppForm>
      <form
        noValidate
        onSubmit={handleSubmit(form)}
        onKeyDown={pasDeSoumissionDepuisLaRecherche}
      >
        <div className="fr-mt-12v fr-mb-2v">
          <form.AppField name="recherche">
            {(field) => (
              <field.ComboBox
                isPending={isPending}
                onSelect={(personne) => {
                  form.setFieldValue('membres', (membres) =>
                    ajouter(membres, personne),
                  )
                  queueMicrotask(() => form.setFieldValue('recherche', null))
                }}
                {...PersonneAInviterComboBox(() =>
                  form.getFieldValue('membres'),
                )}
              >
                {(rendu) => (
                  <RechercheDePersonne {...rendu} isPending={isPending} />
                )}
              </field.ComboBox>
            )}
          </form.AppField>
        </div>
        <form.Field name="membres" mode="array">
          {(field) =>
            field.state.value.length > 0 && (
              <ul className="fr-list-group fr-flex fr-flex-wrap fr-flex-gap-1v fr-mt-6v">
                {field.state.value.map((membre, index) => (
                  <li key={cleDe(membre)}>
                    <Tag
                      nativeButtonProps={{
                        type: 'button',
                        onClick: ({ currentTarget }) => {
                          focusApresRetrait(
                            currentTarget,
                            champLePlusProche(currentTarget.closest('ul')),
                          )
                          field.removeValue(index)
                        },
                      }}
                    >
                      <span className="fr-sr-only">Retirer </span>
                      {libelleDe(membre)}&nbsp;
                      <span
                        className="fr-icon-close-line fr-icon--sm"
                        aria-hidden
                      />
                    </Tag>
                  </li>
                ))}
              </ul>
            )
          }
        </form.Field>
        <hr className="fr-separator-12v" />
        <div className="fr-btns-group fr-btns-group--lg">
          <form.Submit
            isPending={isPending}
            disabled={isPending || aucunMembre}
          >
            Inviter
          </form.Submit>
          <Button linkProps={{ href: '/coop/mon-equipe' }} priority="secondary">
            Annuler
          </Button>
        </div>
      </form>
    </form.AppForm>
  )
}

export default InviterMembreForm

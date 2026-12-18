'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import { withForm } from '@/libraries/formulaire/hooks'
import { creerLieuActiviteFormOptions } from '../creer-lieu-activite.form-options'

const proprietes: {
  isPending: boolean
  onAnnuler?: (() => void) | undefined
  annulerHref?: string | undefined
} = { isPending: false }

export const ActionsDeCreationFields = withForm({
  ...creerLieuActiviteFormOptions,
  props: proprietes,
  render: ({ form, isPending, onAnnuler, annulerHref }) => (
    <>
      <div className="fr-btns-group">
        <form.Submit
          isPending={isPending}
          className="fr-display-block fr-width-full fr-mt-12v fr-mb-4v"
        >
          Créer le lieu d’activité
        </form.Submit>
        {onAnnuler ? (
          <Button
            type="button"
            className="fr-display-block fr-width-full fr-text--center fr-mb-20v"
            priority="secondary"
            disabled={isPending}
            onClick={onAnnuler}
          >
            Annuler
          </Button>
        ) : (
          <Button
            className="fr-display-block fr-width-full fr-text--center fr-mb-20v"
            priority="secondary"
            linkProps={{
              href: annulerHref ?? '/coop/lieux-activite',
              'aria-disabled': isPending,
            }}
          >
            Annuler
          </Button>
        )}
      </div>
    </>
  ),
})

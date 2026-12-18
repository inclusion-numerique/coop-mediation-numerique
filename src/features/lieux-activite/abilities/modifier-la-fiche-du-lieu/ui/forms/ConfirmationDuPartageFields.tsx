'use client'

import Alert from '@codegouvfr/react-dsfr/Alert'
import type { Route } from 'next'
import Link from 'next/link'
import { withForm } from '@/libraries/formulaire/hooks'
import { informationsGeneralesFormOptions } from './informations-generales.form-data'

const proprietes: {
  isPending: boolean
  message: string
  creerUnLieuHref?: Route | undefined
} = { isPending: false, message: '' }

export const ConfirmationDuPartageFields = withForm({
  ...informationsGeneralesFormOptions,
  props: proprietes,
  render: ({ form, isPending, message, creerUnLieuHref }) => (
    <div className="fr-mt-6v">
      <Alert
        severity="warning"
        small
        description={
          <>
            {message} Votre modification s’appliquera pour tous.{' '}
            {creerUnLieuHref != null && (
              <Link href={creerUnLieuHref} className="fr-link">
                Ce n’est plus le même lieu ? Créez un nouveau lieu
              </Link>
            )}
          </>
        }
      />
      <form.AppField name="confirmationDuPartage">
        {(field) => (
          <field.Checkbox
            className="fr-mt-4v fr-mb-0"
            isPending={isPending}
            isTiled={false}
            options={[
              {
                label:
                  'Je confirme que cette modification vaut pour toutes les personnes qui travaillent sur ce lieu',
                value: true,
              },
            ]}
          />
        )}
      </form.AppField>
    </div>
  ),
})

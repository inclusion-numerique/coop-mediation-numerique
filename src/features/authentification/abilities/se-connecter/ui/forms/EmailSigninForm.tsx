'use client'

import ButtonsGroup from '@codegouvfr/react-dsfr/ButtonsGroup'
import { revalidateLogic, useSelector } from '@tanstack/react-form'
import Cookies from 'js-cookie'
import type { Route } from 'next'
import { signIn } from 'next-auth/react'
import z from 'zod'
import { handleSubmit, useAppForm } from '@/libraries/formulaire/hooks'

const SigninFormValidation = z.object({
  email: z
    .string({ error: 'Veuillez renseigner votre email' })
    .min(1, 'Veuillez renseigner votre email')
    .pipe(
      z.email(
        'Merci de renseigner un email valide. Exemple : prenom.nom@domaine.fr',
      ),
    ),
})

export const EmailSigninForm = ({ callbackUrl }: { callbackUrl: Route }) => {
  const form = useAppForm({
    defaultValues: { email: '' },
    validationLogic: revalidateLogic({
      mode: 'blur',
      modeAfterSubmission: 'change',
    }),
    validators: { onDynamic: SigninFormValidation },
    onSubmit: ({ value: { email } }) => {
      Cookies.set('email-signin', email, { sameSite: 'strict' })
      return signIn('email', { email, callbackUrl })
    },
  })

  const disabled = useSelector(
    form.store,
    (state) => state.isSubmitting || state.isSubmitSuccessful,
  )

  return (
    <form.AppForm>
      <form noValidate id="signin-with-email" onSubmit={handleSubmit(form)}>
        <form.AppField name="email">
          {(field) => (
            <field.Input
              isPending={disabled}
              label="Email"
              classes={{
                label: 'fr-mb-1v',
                nativeInputOrTextArea: 'fr-input--white',
              }}
            />
          )}
        </form.AppField>
        <ButtonsGroup
          buttons={[
            {
              iconId: 'fr-icon-account-circle-line',
              children: 'Se connecter',
              type: 'submit',
              ...(disabled ? { className: 'fr-btn--loading' } : {}),
            },
          ]}
        />
      </form>
    </form.AppForm>
  )
}

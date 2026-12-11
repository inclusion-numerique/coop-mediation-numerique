import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { type ReactNode, useState } from 'react'
import { expect, waitFor } from 'storybook/test'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { RENOUVELER_LE_SECRET_ACTION_KEY } from '../../action/renouveler-le-secret.key'
import { RenouvelerLeSecret } from './RenouvelerLeSecret.slot'

const clientApiId = '00000000-0000-4000-8000-000000000001'

const secretGenere = ServerActionSuccess({ secret: 'secret-fictif' })

const refus = ServerActionError<'ClientApiIntrouvable'>('ClientApiIntrouvable')

const quiRepond =
  (
    reponse: ServerActionResult<{ secret: string }, 'ClientApiIntrouvable'>,
  ): Decorator =>
  (Story) => (
    <ActionTemoin bind={RENOUVELER_LE_SECRET_ACTION_KEY} reponse={reponse}>
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const ServiceInterruptible = ({ children }: { children: ReactNode }) => {
  const [interrompu, setInterrompu] = useState(false)

  return (
    <ActionTemoin
      bind={RENOUVELER_LE_SECRET_ACTION_KEY}
      reponse={interrompu ? refus : secretGenere}
    >
      <Toaster />
      {children}
      <button type="button" onClick={() => setInterrompu(true)}>
        Interrompre le service
      </button>
    </ActionTemoin>
  )
}

const meta: Meta<typeof RenouvelerLeSecret> = {
  title: 'Slots/Clients API/Renouveler le secret',
  component: RenouvelerLeSecret,
  tags: ['interaction'],
  args: { clientApiId },
}

export default meta

type Story = StoryObj<typeof RenouvelerLeSecret>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const cliquerSur = async ({ canvas, userEvent }: Scenario, bouton: string) =>
  userEvent.click(await canvas.findByRole('button', { name: bouton }))

export const Generation: Story = {
  name: 'Le secret généré s’affiche avec l’en-tête prêt à l’emploi',
  decorators: [quiRepond(secretGenere)],
  play: async (scenario) => {
    await cliquerSur(scenario, 'Générer un token secret')

    await scenario.canvas.findByText('secret-fictif')
    await scenario.canvas.findByText(`Bearer ${clientApiId}:secret-fictif`)
    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([{ clientApiId }]),
    )
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et n’affiche aucun secret',
  decorators: [quiRepond(refus)],
  play: async (scenario) => {
    await cliquerSur(scenario, 'Générer un token secret')

    await scenario.canvas.findByText('Ce client API est introuvable')
    await expect(
      scenario.canvas.getByRole('button', { name: 'Générer un token secret' }),
    ).toBeVisible()
  },
}

export const SecretConserve: Story = {
  name: 'Un renouvellement refusé garde le secret déjà généré',
  decorators: [
    (Story) => <ServiceInterruptible>{Story()}</ServiceInterruptible>,
  ],
  play: async (scenario) => {
    await cliquerSur(scenario, 'Générer un token secret')
    await scenario.canvas.findByText('secret-fictif')
    await cliquerSur(scenario, 'Interrompre le service')
    await cliquerSur(scenario, 'Générer un nouveau token secret')

    await scenario.canvas.findByText('Ce client API est introuvable')
    await expect(scenario.canvas.getByText('secret-fictif')).toBeVisible()
  },
}

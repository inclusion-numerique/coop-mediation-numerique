import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { expect, waitFor } from 'storybook/test'
import { useAppForm } from '@/libraries/formulaire/hooks'
import { provide } from '@/libraries/nextjs/injection'
import {
  serviceDAdresseEnPanne,
  serviceDAdresseQuiNeTrouveRien,
  serviceDAdresseQuiTrouve,
} from '../temoin'
import {
  type Commune,
  CommuneComboBox,
  CommuneOptions,
} from './CommuneComboBox'
import { PropositionsDAdresse } from './PropositionsDAdresse'
import { SIGNALER_KEY } from './signaler-l-indisponibilite'

const AUCUNE_COMMUNE: { champ: Commune | null } = { champ: null }

const Demonstration = () => {
  const [signalees, setSignalees] = useState<readonly string[]>([])
  const form = useAppForm({ defaultValues: AUCUNE_COMMUNE })

  provide(SIGNALER_KEY, (erreur) =>
    setSignalees((precedentes) => [...precedentes, String(erreur)]),
  )

  return (
    <form.AppForm>
      <form.AppField name="champ">
        {(field) => (
          <field.ComboBox isPending={false} {...CommuneComboBox}>
            {({
              getLabelProps,
              getInputProps,
              getToggleButtonProps: _,
              ...options
            }) => (
              <div style={{ minHeight: 160 }}>
                <field.Input
                  isConnected={false}
                  isPending={false}
                  label="Commune"
                  nativeLabelProps={getLabelProps()}
                  nativeInputProps={getInputProps()}
                />
                <PropositionsDAdresse {...options} {...CommuneOptions} />
              </div>
            )}
          </field.ComboBox>
        )}
      </form.AppField>
      <p>Erreurs signalées : {signalees.join(', ')}</p>
    </form.AppForm>
  )
}

const meta: Meta<typeof Demonstration> = {
  title: 'Librairies/ban/PropositionsDAdresse',
  component: Demonstration,
}

export default meta

type Story = StoryObj<typeof Demonstration>

export const Vide: Story = { name: 'Vide' }

export const ServiceIndisponible: Story = {
  name: 'Le service indisponible est annoncé et signalé',
  tags: ['interaction'],
  beforeEach: serviceDAdresseEnPanne,
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(await canvas.findByRole('combobox'), '180')

    await waitFor(() =>
      expect(
        canvas.getAllByText(/momentanément indisponible/)[0],
      ).toBeInTheDocument(),
    )
    await expect(
      await canvas.findByText(/Erreurs signalées : .*HTTP 504/),
    ).toBeVisible()
  },
}

export const ServiceIndisponibleApresLaSortie: Story = {
  name: 'Le service indisponible reste annoncé après la sortie du champ',
  tags: ['interaction'],
  beforeEach: serviceDAdresseEnPanne,
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(await canvas.findByRole('combobox'), 'Bourges')
    await canvas.findByText(/Erreurs signalées : .*HTTP 504/)
    await userEvent.tab()

    await expect(
      await canvas.findByText(/le texte saisi ne sera pas enregistré/),
    ).toBeVisible()
  },
}

export const AucunResultat: Story = {
  name: 'Une recherche sans résultat est annoncée',
  tags: ['interaction'],
  beforeEach: serviceDAdresseQuiNeTrouveRien,
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(await canvas.findByRole('combobox'), 'zzzz')

    await expect(await canvas.findByText('Aucun résultat')).toBeInTheDocument()
  },
}

export const TexteSansChoix: Story = {
  name: 'Un texte quitté sans choix prévient qu’il ne sera pas enregistré',
  tags: ['interaction'],
  beforeEach: serviceDAdresseQuiTrouve,
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(await canvas.findByRole('combobox'), 'Paris')
    await canvas.findByRole('option')
    await userEvent.tab()

    await expect(
      await canvas.findByText(/Choisissez une proposition dans la liste/),
    ).toBeVisible()
  },
}

export const TexteModifieApresUnChoix: Story = {
  name: 'Modifier le texte après un choix prévient qu’il ne sera pas enregistré',
  tags: ['interaction'],
  beforeEach: serviceDAdresseQuiTrouve,
  play: async ({ canvas, userEvent }) => {
    const champ = await canvas.findByRole('combobox')
    await userEvent.type(champ, 'Paris')
    await userEvent.click(await canvas.findByRole('option'))
    await userEvent.type(await canvas.findByRole('combobox'), 'x')
    await userEvent.tab()

    await expect(
      await canvas.findByText(/Choisissez une proposition dans la liste/),
    ).toBeVisible()
  },
}

export const Choix: Story = {
  name: 'Un choix ne laisse aucun avertissement',
  tags: ['interaction'],
  beforeEach: serviceDAdresseQuiTrouve,
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(await canvas.findByRole('combobox'), 'Paris')
    await userEvent.click(await canvas.findByRole('option'))
    await userEvent.tab()

    await expect(
      canvas.queryByText(/ne sera pas enregistré/),
    ).not.toBeInTheDocument()
  },
}

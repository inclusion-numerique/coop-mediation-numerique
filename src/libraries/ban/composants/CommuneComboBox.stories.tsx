import type { Meta, StoryObj } from '@storybook/react'
import { useAppForm } from '@/libraries/formulaire/hooks'
import { Options } from '@/libraries/ui/primitives'
import { CommuneComboBox, CommuneOptions } from './CommuneComboBox'

const valeurDExemple = {
  id: 'exemple',
  label: 'Exempleville · 00000',
  nom: 'Exempleville',
  commune: 'Exempleville',
  codePostal: '00000',
  codeInsee: '00000',
  contexte: '00, Exemple',
  latitude: 0,
  longitude: 0,
}

const Demonstration = ({
  valeur,
  erreur,
  enAttente = false,
}: {
  valeur: typeof valeurDExemple | null
  erreur?: string
  enAttente?: boolean
}) => {
  const form = useAppForm({ defaultValues: { champ: valeur } })

  return (
    <form.AppForm>
      <form.AppField
        name="champ"
        validators={{
          onMount: () =>
            erreur === undefined ? undefined : { message: erreur },
        }}
      >
        {(field) => (
          <field.ComboBox isPending={enAttente} {...CommuneComboBox}>
            {({
              getLabelProps,
              getInputProps,
              getToggleButtonProps: _,
              ...options
            }) => (
              <>
                <field.Input
                  isConnected={false}
                  isPending={enAttente}
                  label="Commune"
                  nativeLabelProps={getLabelProps()}
                  nativeInputProps={getInputProps()}
                />
                <Options {...options} {...CommuneOptions} />
              </>
            )}
          </field.ComboBox>
        )}
      </form.AppField>
    </form.AppForm>
  )
}

const meta: Meta<typeof Demonstration> = {
  title: 'Librairies/ban/CommuneComboBox',
  component: Demonstration,
  args: { valeur: null },
}

export default meta

type Story = StoryObj<typeof Demonstration>

export const Vide: Story = { name: 'Vide' }
export const Remplie: Story = {
  name: 'Remplie',
  args: { valeur: valeurDExemple },
}
export const EnErreur: Story = {
  name: 'En erreur',
  args: { erreur: 'Veuillez renseigner une commune' },
}
export const Desactivee: Story = {
  name: 'Désactivée',
  args: { valeur: valeurDExemple, enAttente: true },
}

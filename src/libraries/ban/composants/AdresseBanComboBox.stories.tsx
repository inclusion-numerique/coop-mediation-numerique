import type { Meta, StoryObj } from '@storybook/react'
import { banDefaultValueToAdresseBanData } from '@/libraries/adresse'
import { useAppForm } from '@/libraries/formulaire/hooks'
import { Options } from '@/libraries/ui/primitives'
import { AdresseBanComboBox, AdresseBanOptions } from './AdresseBanComboBox'

const valeurDExemple = banDefaultValueToAdresseBanData({
  id: 'exemple',
  label: '1 rue de l’Exemple 00000 Exempleville',
  nom: '1 rue de l’Exemple',
  commune: 'Exempleville',
  codePostal: '00000',
  codeInsee: '00000',
  contexte: '00, Exemple',
})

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
          <field.ComboBox isPending={enAttente} {...AdresseBanComboBox}>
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
                  label="Adresse"
                  nativeLabelProps={getLabelProps()}
                  nativeInputProps={getInputProps()}
                />
                <Options {...options} {...AdresseBanOptions} />
              </>
            )}
          </field.ComboBox>
        )}
      </form.AppField>
    </form.AppForm>
  )
}

const meta: Meta<typeof Demonstration> = {
  title: 'Librairies/ban/AdresseBanComboBox',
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
  args: { erreur: 'Veuillez renseigner une adresse' },
}
export const Desactivee: Story = {
  name: 'Désactivée',
  args: { valeur: valeurDExemple, enAttente: true },
}

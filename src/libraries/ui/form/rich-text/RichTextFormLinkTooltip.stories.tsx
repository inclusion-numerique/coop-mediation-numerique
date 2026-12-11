import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import RichTextFormLinkTooltip from './RichTextFormLinkTooltip'

const LienSurvole = ({ className }: { className: string }) => {
  const [lien, setLien] = useState<HTMLAnchorElement | null>(null)

  return (
    <div
      className={`fr-position-relative ${className}`}
      style={{ minHeight: 140 }}
    >
      <a ref={setLien} href="https://exemple.fr/une-page">
        Un lien survolé
      </a>
      <RichTextFormLinkTooltip element={lien} />
    </div>
  )
}

const meta: Meta<typeof RichTextFormLinkTooltip> = {
  title: 'Librairies/ui/Texte riche/RichTextFormLinkTooltip',
  component: RichTextFormLinkTooltip,
}

export default meta

type Story = StoryObj<typeof RichTextFormLinkTooltip>

export const LienAGauche: Story = {
  name: 'Lien à gauche du texte',
  render: () => <LienSurvole className="fr-text--left" />,
}

export const LienADroite: Story = {
  name: 'Lien à droite du texte',
  render: () => <LienSurvole className="fr-text--right" />,
}

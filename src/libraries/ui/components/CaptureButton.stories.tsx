import type { Meta, StoryObj } from '@storybook/react'
import { useRef } from 'react'
import { expect } from 'storybook/test'
import { CaptureButton } from './CaptureButton'

const ContenuACapturer = () => {
  const captureRef = useRef<HTMLDivElement>(null)

  return (
    <div ref={captureRef} className="fr-p-4w fr-border">
      <p>Contenu à télécharger en image</p>
      <CaptureButton
        captureRef={captureRef}
        captureName="exemple"
        title="Télécharger l’image"
        iconId="fr-icon-download-line"
        size="small"
        priority="tertiary"
      />
    </div>
  )
}

const meta: Meta<typeof CaptureButton> = {
  title: 'Librairies/ui/Composants/CaptureButton',
  component: CaptureButton,
}

export default meta

type Story = StoryObj<typeof CaptureButton>

export const Nominal: Story = {
  name: 'Lien de téléchargement de l’image d’un contenu',
  render: () => <ContenuACapturer />,
}

export const LienDeTelechargement: Story = {
  name: 'Le téléchargement est un lien, qui annonce le format du fichier',
  tags: ['interaction'],
  render: () => <ContenuACapturer />,
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('link', { name: 'Télécharger l’image (PNG)' }),
    ).toHaveAttribute('download', 'exemple.png')
  },
}

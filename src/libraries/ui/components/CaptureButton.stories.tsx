import type { Meta, StoryObj } from '@storybook/react'
import { useRef } from 'react'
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
  name: 'Bouton de capture d’un contenu',
  render: () => <ContenuACapturer />,
}

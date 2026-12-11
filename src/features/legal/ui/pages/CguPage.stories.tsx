import type { Meta, StoryObj } from '@storybook/react'
import { CguPage } from './CguPage'

const meta: Meta<typeof CguPage> = {
  title: 'Pages/Légal/Conditions générales d’utilisation',
  component: CguPage,
}

export default meta

type Story = StoryObj<typeof CguPage>

export const Nominal: Story = {
  name: 'Conditions générales d’utilisation',
}

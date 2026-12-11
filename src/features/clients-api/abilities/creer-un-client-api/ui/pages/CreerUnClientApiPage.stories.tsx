import type { Meta, StoryObj } from '@storybook/react'
import { provide } from '@/libraries/nextjs/injection'
import { CREER_UN_CLIENT_API_ACTION_KEY } from '../../action/creer-un-client-api.key'
import { CreerUnClientApiPage } from './CreerUnClientApiPage'

const meta: Meta<typeof CreerUnClientApiPage> = {
  title: 'Pages/Clients API/Créer un client API',
  component: CreerUnClientApiPage,
  decorators: [
    (Story) => {
      provide(CREER_UN_CLIENT_API_ACTION_KEY, async () => ({
        success: true as const,
        data: { clientApiId: '00000000-0000-4000-8000-000000000001' },
      }))
      return <Story />
    },
  ],
}

export default meta

type Story = StoryObj<typeof CreerUnClientApiPage>

export const Nominal: Story = {
  name: 'Créer un client API',
  args: { aujourdHui: '2026-06-15' },
}

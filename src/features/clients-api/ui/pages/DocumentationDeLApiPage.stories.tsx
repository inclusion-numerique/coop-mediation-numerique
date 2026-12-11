import type { Meta, StoryObj } from '@storybook/react'
import { DocumentationDeLApiPage } from './DocumentationDeLApiPage'

const specification = `data:application/json,${encodeURIComponent(
  JSON.stringify({
    openapi: '3.0.0',
    info: {
      title: 'La coop - API',
      version: '1.0.0',
      description: 'Spécification fictive',
    },
    paths: {
      '/api/v1/activites': {
        get: {
          summary: 'Lister les activités',
          tags: ['Activités'],
          responses: { 200: { description: 'Les activités' } },
        },
      },
    },
  }),
)}`

const meta: Meta<typeof DocumentationDeLApiPage> = {
  title: 'Pages/Clients API/Documentation de l’API',
  component: DocumentationDeLApiPage,
}

export default meta

type Story = StoryObj<typeof DocumentationDeLApiPage>

export const Nominal: Story = {
  name: 'Documentation de l’API',
  args: { specification },
}

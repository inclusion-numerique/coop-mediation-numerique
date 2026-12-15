import type { Metadata } from 'next'
import { metadataTitle } from '@/configuration/projet'
import { DocumentationDeLApiPage } from '@/features/clients-api/ui/pages/DocumentationDeLApiPage'

export const metadata: Metadata = {
  title: metadataTitle('Documentation de l’API'),
}

const DocumentationPage = () => (
  <DocumentationDeLApiPage specification="/api/v1/openapi" />
)

export default DocumentationPage

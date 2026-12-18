import Alert from '@codegouvfr/react-dsfr/Alert'
import type { Route } from 'next'
import Link from 'next/link'

export const AvisDePartage = ({
  message,
  creerUnLieuHref,
}: {
  message: string
  creerUnLieuHref?: Route | undefined
}) => (
  <Alert
    className="fr-mb-6v"
    severity="info"
    small
    as="h2"
    title="D’autres personnes travaillent sur ce lieu"
    description={
      <>
        {message} Une modification de sa fiche vaut pour tous.{' '}
        {creerUnLieuHref != null && (
          <Link href={creerUnLieuHref} className="fr-link">
            Ce n’est plus le même lieu ? Créez un nouveau lieu
          </Link>
        )}
      </>
    }
  />
)

import classNames from 'classnames'
import type { Route } from 'next'
import Link from 'next/link'
import RedAsterisk from '@/libraries/ui/form/RedAsterisk'

const RequiredFieldsDisclaimer = <T extends string>({
  as: Balise = 'span',
  className,
  helpLink,
}: {
  as?: 'p' | 'span'
  className?: string
  helpLink?: { href: Route<T>; text: string }
}) => (
  <Balise className={classNames('fr-text--sm fr-hint-text', className)}>
    Les champs avec <RedAsterisk /> sont obligatoires.
    {helpLink && (
      <>
        {' '}
        <Link
          href={helpLink.href}
          target="_blank"
          rel="noreferrer"
          className="fr-link fr-text--sm"
        >
          {helpLink.text}
        </Link>
      </>
    )}
  </Balise>
)

export default RequiredFieldsDisclaimer

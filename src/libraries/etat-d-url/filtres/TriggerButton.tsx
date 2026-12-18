import Button from '@codegouvfr/react-dsfr/Button'
import classNames from 'classnames'
import { forwardRef, type ReactNode } from 'react'

type TriggerButtonProps = {
  isOpen: boolean
  isFilled?: boolean
  nom?: string | undefined
  children: ReactNode
}

const TriggerButton = forwardRef<HTMLButtonElement, TriggerButtonProps>(
  ({ isOpen, isFilled = false, nom, children, ...props }, ref) => (
    <Button
      ref={ref}
      priority={isFilled ? 'secondary' : 'tertiary'}
      {...props}
      {...(nom === undefined ? {} : { 'aria-label': nom })}
      aria-expanded={undefined}
      className={classNames(
        'fr-border-radius--4',
        isFilled && 'fr-background-alt--blue-france',
        isOpen && 'fr-background-contrast--grey',
      )}
    >
      {children}{' '}
      <span
        className={classNames(
          'fr-ml-1v fr-icon--sm',
          isOpen ? 'fr-icon-arrow-up-s-line' : 'fr-icon-arrow-down-s-line',
        )}
        aria-hidden
      />
    </Button>
  ),
)

TriggerButton.displayName = 'TriggerButton'

export default TriggerButton

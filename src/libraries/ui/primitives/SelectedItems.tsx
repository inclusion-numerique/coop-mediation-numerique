import type { TagProps } from '@codegouvfr/react-dsfr/Tag'
import TagsGroup from '@codegouvfr/react-dsfr/TagsGroup'
import type { MouseEvent } from 'react'
import { champLePlusProche } from '../hooks/premier-champ'

export type SelectedItemsData<T> = {
  itemToKey: (value: T) => string
  itemToString: (value: T) => string
}

export type SelectedItemsProps<T> = {
  values: T[]
  itemToKey: (value: T) => string
  itemToString: (value: T) => string
  onClick?: ((value: T) => () => void) | undefined
  className?: string | undefined
}

const garderLeFocus = ({ currentTarget }: MouseEvent<HTMLButtonElement>) => {
  const element = currentTarget.closest('li')
  if (element?.nextElementSibling) return

  const precedent =
    element?.previousElementSibling?.querySelector<HTMLElement>('button')
  const cible =
    precedent ??
    champLePlusProche(currentTarget.closest('ul')?.parentElement ?? null)
  cible?.focus()
}

export const SelectedItems = <T,>({
  values,
  itemToString,
  onClick,
  className,
}: SelectedItemsProps<T>) =>
  values.length > 0 && (
    <TagsGroup
      {...(className === undefined ? {} : { className })}
      tags={
        values.map((value) =>
          onClick
            ? {
                children: (
                  <>
                    <span className="fr-sr-only">Retirer </span>
                    {itemToString(value)} &nbsp;
                    <span
                      className="fr-icon-close-line fr-icon--sm"
                      aria-hidden
                    />
                  </>
                ),
                nativeButtonProps: {
                  onClick: (evenement: MouseEvent<HTMLButtonElement>) => {
                    garderLeFocus(evenement)
                    onClick(value)()
                  },
                  type: 'button',
                },
              }
            : { children: itemToString(value) },
        ) as [TagProps, ...TagProps[]]
      }
    />
  )

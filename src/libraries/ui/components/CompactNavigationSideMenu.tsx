'use client'

import type { SideMenuProps } from '@codegouvfr/react-dsfr/SideMenu'
import classNames from 'classnames'
import Link from 'next/link'
import { Fragment, memo } from 'react'
import { routeConstruite } from '@/libraries/nextjs/route'
import { addActiveStateToItems } from '@/libraries/ui/components/navigation-side-menu-utils'
import { useNavigationSideMenu } from '@/libraries/ui/hooks'

/**
 * This component is a replacement for DSFR side menu, with sections always open and with a compact design.
 * It adds the active state to the items of the menu depending on scroll position.
 * This will use all the side menu items with an href starting with # to compute the active item
 */

type CompactNavigationSideMenuProps = {
  className?: string | undefined
  contentId: string
  id?: string | undefined
  style?: SideMenuProps['style'] | undefined
} & Omit<SideMenuProps, 'id' | 'style' | 'className'>

const CompactNavigationSideMenu = memo(
  ({
    id: idProperty,
    contentId,
    title,
    items: itemsProperty,
    style,
    sticky,
    className,
    fullHeight,
    classes = {},
    align = 'left',
    burgerMenuButtonText,
    ...rest
  }: CompactNavigationSideMenuProps) => {
    const { activeHref } = useNavigationSideMenu({
      contentId,
      items: itemsProperty,
    })

    const items = addActiveStateToItems(itemsProperty, activeHref)

    const id = idProperty ?? 'fr-sidemenu'

    const collapseId = `${id}-collapse`

    const titleId = `${id}-title`

    const getItemId = (params: { level: number; key: string }) => {
      const { level, key } = params

      return `fr-sidemenu-item-${id}-${level}-${key}`
    }
    return (
      <nav
        role="navigation"
        id={id}
        {...rest}
        style={style}
        aria-labelledby={titleId}
        className={classNames(
          'fr-sidemenu',
          {
            'fr-sidemenu--right': align === 'right',
            'fr-sidemenu--sticky': sticky && !fullHeight,
            'fr-sidemenu--sticky-full-height': sticky && fullHeight,
          },
          classes.root,
          className,
          'menu-lateral-compact',
        )}
      >
        <div className={classNames('fr-sidemenu__inner', classes.inner)}>
          <button
            type="button"
            hidden
            aria-expanded="false"
            aria-controls={collapseId}
            className={classNames('fr-sidemenu__btn', classes.button)}
          >
            {burgerMenuButtonText}
          </button>
          <div className={classNames('fr-collapse')} id={collapseId}>
            {title !== undefined && (
              <p
                className={classNames('fr-sidemenu__title', classes.title)}
                id={titleId}
              >
                {title}
              </p>
            )}
            <ul className={classNames('fr-sidemenu__list', classes.list)}>
              {items.map((rootItem, index) => {
                const getItemRec = (params: {
                  item: SideMenuProps.Item
                  key: string
                  level: number
                }) => {
                  const { item, key, level } = params

                  const itemId = getItemId({ key, level })

                  const href = item.linkProps?.href ?? ''

                  return (
                    <Fragment key={key}>
                      <li
                        className={classNames(
                          'fr-sidemenu__item',
                          classes.item,
                        )}
                        id={itemId}
                      >
                        <Link
                          target="_self"
                          href={
                            typeof href === 'string'
                              ? routeConstruite(href)
                              : href
                          }
                          {...(item.isActive && {
                            'aria-current': 'page',
                          })}
                          className={classNames(
                            'fr-sidemenu__link',
                            classes.link,
                            item.linkProps?.className,
                          )}
                        >
                          {item.text}
                        </Link>
                      </li>

                      {'items' in item ? (
                        <li
                          className={classNames(
                            'fr-sidemenu__item',
                            classes.item,
                          )}
                        >
                          <ul
                            className={classNames(
                              'fr-sidemenu__list',
                              classes.list,
                            )}
                          >
                            {item.items.map((subItem, subindex) =>
                              getItemRec({
                                item: subItem,
                                key: `${key}-${subindex}`,
                                level: level + 1,
                              }),
                            )}
                          </ul>
                        </li>
                      ) : null}
                    </Fragment>
                  )
                }

                return getItemRec({
                  key: `${index}`,
                  item: rootItem,
                  level: 0,
                })
              })}
            </ul>
          </div>
        </div>
      </nav>
    )
  },
)

export default CompactNavigationSideMenu

'use client'

import Tag from '@codegouvfr/react-dsfr/Tag'
import Link from 'next/link'
import { type ReactNode, useRef } from 'react'
import { routeConstruite } from '@/libraries/nextjs'
import { focusApresRetrait } from '@/libraries/ui/hooks'
import type { EtiquetteAffichee } from '../definition'

export const BarreDeFiltres = ({
  etiquettes,
  sansFiltres,
  actions,
  children,
}: {
  etiquettes: readonly EtiquetteAffichee[]
  sansFiltres: string
  actions?: ReactNode
  children: ReactNode
}) => {
  const filtres = useRef<HTMLDivElement>(null)
  const premierFiltre = () => filtres.current?.querySelector('button') ?? null

  return (
    <>
      <div className="fr-flex fr-flex-wrap fr-justify-content-space-between fr-align-items-center fr-flex-gap-4v fr-mb-6v">
        <div
          ref={filtres}
          className="fr-flex fr-align-items-start fr-flex-wrap fr-flex-gap-2v"
        >
          {children}
        </div>
        {actions}
      </div>
      {etiquettes.length > 0 && (
        <>
          <div className="fr-flex fr-direction-column fr-direction-sm-row fr-justify-content-space-between fr-align-items-start fr-mb-2v">
            <ul className="fr-tags-group">
              {etiquettes.map(({ titre, prefixe, libelle, href }) => (
                <li className="fr-line-height-1" key={`${titre}-${libelle}`}>
                  <Tag
                    className="fr-pr-3v"
                    small
                    linkProps={{
                      href: routeConstruite(href),
                      scroll: false,
                      onClick: ({ currentTarget }) =>
                        focusApresRetrait(currentTarget, premierFiltre()),
                    }}
                  >
                    <span
                      className="fr-icon-close-line fr-icon--xs"
                      aria-hidden
                    />
                    &nbsp;{prefixe}
                    {libelle}
                  </Tag>
                </li>
              ))}
            </ul>
            <Link
              className="fr-btn fr-btn--tertiary-no-outline fr-text--nowrap"
              href={routeConstruite(sansFiltres)}
              scroll={false}
              onClick={() => premierFiltre()?.focus()}
            >
              <span className="ri-close-circle-line" aria-hidden />
              &nbsp;Effacer les filtres
            </Link>
          </div>
          <hr className="fr-mt-4v fr-pb-3v" />
        </>
      )}
    </>
  )
}

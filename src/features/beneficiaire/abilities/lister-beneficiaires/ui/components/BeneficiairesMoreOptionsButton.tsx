'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import classNames from 'classnames'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { type MouseEvent as ReactMouseEvent, useRef } from 'react'
import { hrefDeLExportDesBeneficiaires } from '@/features/beneficiaire/ui/presenters/liens.presenter'
import type { MesureDesBeneficiaires } from '@/features/beneficiaire/ui/presenters/mesures-des-beneficiaires.presenter'
import { routeConstruite } from '@/libraries/nextjs'
import { type Mesurer, mesurer } from '@/libraries/nextjs/mesure'
import { createToast } from '@/libraries/ui/toast'
import { useFermetureAuClicExterieur } from '../hooks/use-fermeture-au-clic-exterieur'

const LIEN_D_IMPORT = (
  <li>
    <Link
      className="fr-nav__link fr-display-block"
      href="/coop/mes-beneficiaires/importer"
      style={{ boxShadow: 'none' }}
    >
      <span
        className="fr-icon-upload-line fr-icon--sm fr-mr-1w fr-text-label--blue-france"
        aria-hidden
      />
      Importer des bénéficiaires
    </Link>
  </li>
)

const LIEN_DES_DOUBLONS = (
  <li>
    <Link
      className="fr-nav__link fr-display-block"
      href="/coop/mes-beneficiaires/doublons"
    >
      <span
        className="fr-icon-group-line fr-icon--sm fr-mr-1w fr-text-label--blue-france"
        aria-hidden
      />
      Gérer les doublons
    </Link>
  </li>
)

const mesurerLesBeneficiaires: Mesurer<MesureDesBeneficiaires> = mesurer

export const BeneficiairesMoreOptionsButton = () => {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const collapseRef = useRef<HTMLDivElement>(null)
  const searchParams = useSearchParams()
  const params = new URLSearchParams(searchParams.toString())

  const fermerAuChoixDUnLien = (event: ReactMouseEvent<HTMLElement>) => {
    if (event.target instanceof HTMLAnchorElement) {
      buttonRef.current?.click()
    }
  }

  useFermetureAuClicExterieur(buttonRef, collapseRef)

  return (
    <div className="fr-menu-anchor">
      <Button
        type="button"
        aria-expanded="false"
        aria-controls="beneficiaires-more-options-menu"
        title="Plus d’options"
        aria-label="Plus d’options"
        priority="secondary"
        iconId="fr-icon-more-fill"
        ref={buttonRef}
      />
      <div
        className={classNames('fr-collapse', 'fr-menu', 'fr-menu--dropdown')}
        id="beneficiaires-more-options-menu"
        ref={collapseRef}
        onClickCapture={fermerAuChoixDUnLien}
      >
        <ul className="fr-menu__list">
          {LIEN_D_IMPORT}
          <li>
            <Link
              className="fr-nav__link fr-display-block"
              href={routeConstruite(
                hrefDeLExportDesBeneficiaires(params.toString()),
              )}
              download
              prefetch={false}
              onClick={() => {
                mesurerLesBeneficiaires({
                  categorie: 'Beneficiaries',
                  action: 'exported',
                })
                createToast({
                  priority: 'success',
                  message:
                    'Le téléchargement de vos bénéficiaires est en cours.',
                })
              }}
            >
              <span
                className="fr-icon-download-line fr-icon--sm fr-mr-1w fr-text-label--blue-france"
                aria-hidden
              />
              Exporter mes bénéficiaires
            </Link>
          </li>
          {LIEN_DES_DOUBLONS}
        </ul>
      </div>
    </div>
  )
}

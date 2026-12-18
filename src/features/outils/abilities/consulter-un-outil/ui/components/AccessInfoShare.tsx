'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import { useState } from 'react'
import type {
  AccesALOutil,
  InformationDAcces,
} from '../labels/fiches/fiche-outil.labels'

const DUREE_DE_LA_CONFIRMATION_DE_COPIE_EN_MS = 2000

export const AccessInfoShare = ({
  how,
  info,
}: Pick<AccesALOutil, 'how' | 'info'> & {
  info: InformationDAcces
}) => {
  const [copied, setCopied] = useState(false)
  const onCopy = () => {
    setCopied(true)
    setTimeout(() => setCopied(false), DUREE_DE_LA_CONFIRMATION_DE_COPIE_EN_MS)
    navigator.clipboard.writeText(info.link).catch()
  }

  return (
    <div className="fr-text--center">
      <p className="fr-mt-1w">{how}</p>
      <div className="fr-position-relative">
        {copied && (
          <span className="copied">Lien copié dans le presse-papier</span>
        )}
        <Button
          title={`Copier le lien ${info.link} dans le presse-papier`}
          iconId="fr-icon-link"
          iconPosition="right"
          size="large"
          className="fr-btn--responsive fr-mb-4w"
          priority="tertiary"
          onClick={onCopy}
        >
          {info.label}
        </Button>
      </div>
    </div>
  )
}

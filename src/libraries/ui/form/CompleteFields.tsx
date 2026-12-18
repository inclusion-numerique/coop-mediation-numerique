'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import { type ReactNode, useState } from 'react'
import { useFocusAuPremierChamp } from '../hooks/use-focus-au-premier-champ'

const ChampsACompleter = ({
  prendreLeFocus,
  children,
}: {
  prendreLeFocus: boolean
  children: ReactNode
}) => (
  <div ref={useFocusAuPremierChamp(prendreLeFocus)} className="fr-mt-2w">
    {children}
  </div>
)

export const CompleteFields = ({
  title,
  description,
  id,
  defaultCanComplete = false,
  children,
}: {
  title: string
  description: string
  id: string
  defaultCanComplete?: boolean
  children: ReactNode
}) => {
  const [canComplete, setCanComplete] = useState<boolean>(defaultCanComplete)

  return (
    <div className="fr-py-4w">
      <div className="fr-flex fr-direction-column fr-direction-sm-row">
        <div>
          <h3 className="fr-h6 fr-mb-0" id={id}>
            {title}
          </h3>
          <p className="fr-text--sm fr-text-mention--grey fr-mb-0">
            {description}
          </p>
        </div>
        {!canComplete && (
          <div className="fr-ml-auto">
            <Button
              type="button"
              size="small"
              priority="tertiary no outline"
              iconId="fr-icon-edit-line"
              onClick={() => setCanComplete(true)}
            >
              Compléter
            </Button>
          </div>
        )}
      </div>

      {canComplete && (
        <ChampsACompleter prendreLeFocus={!defaultCanComplete}>
          {children}
        </ChampsACompleter>
      )}
    </div>
  )
}

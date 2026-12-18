import type { ReactNode } from 'react'
import { IconInSquare } from '@/libraries/ui/components'

export const MaStructureEmployeuse = ({ carte }: { carte: ReactNode }) => (
  <>
    <hr className="fr-separator-12v" />
    <div className="fr-flex fr-align-items-center fr-flex-gap-3v fr-mt-12v fr-mb-6v">
      <IconInSquare iconId="ri-home-smile-2-line" size="small" />
      <h2 className="fr-h6 fr-mb-0 fr-text-title--blue-france">
        Ma structure employeuse
      </h2>
    </div>
    <div className="fr-mt-4v">{carte}</div>
  </>
)

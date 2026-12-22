import type { LigneUtilisateur } from '@/features/utilisateurs/domain'
import { CopyToClipboardButton } from '@/libraries/ui/components'

export const CourrielDeLUtilisateur = ({ courriel }: LigneUtilisateur) => (
  <div className="fr-position-relative fr-pl-11v">
    {courriel}
    <CopyToClipboardButton
      size="small"
      value={courriel}
      style={{ zIndex: 10, position: 'absolute', left: 0 }}
    />
  </div>
)

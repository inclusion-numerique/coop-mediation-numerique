export const EnTeteDuDetail = ({
  titre,
  enregistreeLe,
  modifieeLe,
}: {
  titre: string
  enregistreeLe: string
  modifieeLe: string | null
}) => (
  <span className="fr-flex fr-text--xs fr-text-default--grey fr-text--regular fr-mb-0 fr-py-2v">
    <span className="fr-sr-only">{titre},&nbsp;</span>
    Enregistrée le {enregistreeLe}
    {modifieeLe !== null && <>&nbsp;&nbsp;|&nbsp; Modifiée le {modifieeLe}</>}
  </span>
)

import { nombreAccompagnementParLieuColor } from '@/features/activites/ui/labels/couleurs.labels'
import { QuantifiedShareList } from '@/libraries/proportions/composants'
import type { parLieuPresentes } from '../presenters/par-lieu.presenter'

export const LieuxDesAccompagnements = ({
  structures,
}: {
  structures: ReturnType<typeof parLieuPresentes>
}) =>
  structures.length === 0 || structures.every((s) => s.count === 0) ? (
    <p className="fr-text--center fr-background-alt--blue-france fr-p-12v fr-border-radius--8 fr-mb-0">
      Aucun accompagnement renseigné dans un de vos lieux d'activités
    </p>
  ) : (
    <>
      <p className="fr-text--bold fr-text--uppercase fr-text--xs fr-text-mention--grey fr-mb-2v">
        Lieux d'activités
      </p>
      <QuantifiedShareList
        limit={{
          showLabel: 'Voir tous les lieux',
          hideLabel: 'Réduire',
          count: 5,
        }}
        order="desc"
        quantifiedShares={structures}
        color={nombreAccompagnementParLieuColor}
        style={{
          label: {
            maxWidth: '244px',
          },
        }}
      />
    </>
  )

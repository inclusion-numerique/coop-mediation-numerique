import { nombreAccompagnementParCommuneColor } from '@/features/activites/ui/labels/couleurs.labels'
import { QuantifiedShareList } from '@/libraries/proportions/composants'
import type { parCommunePresentes } from '../presenters/par-commune.presenter'

export const CommunesDesAccompagnements = ({
  communes,
}: {
  communes: ReturnType<typeof parCommunePresentes>
}) =>
  communes.length === 0 || communes.every((c) => c.count === 0) ? (
    <p className="fr-text--center fr-background-alt--blue-france fr-p-12v fr-border-radius--8 fr-mb-0">
      Aucun accompagnement renseigné dans une commune
    </p>
  ) : (
    <>
      <p className="fr-text--bold fr-text--uppercase fr-text--xs fr-text-mention--grey fr-mb-2v">
        Communes
      </p>
      <QuantifiedShareList
        limit={{
          showLabel: 'Voir toutes les communes',
          hideLabel: 'Réduire',
          count: 5,
        }}
        order="desc"
        quantifiedShares={communes}
        color={nombreAccompagnementParCommuneColor}
        style={{
          label: {
            maxWidth: '244px',
          },
        }}
      />
    </>
  )

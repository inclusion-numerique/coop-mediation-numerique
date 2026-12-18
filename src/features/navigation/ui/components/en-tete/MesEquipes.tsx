import Link from 'next/link'
import { hrefDeLEquipe } from '@/features/navigation/ui/presenters/liens.presenter'

type Coordinations = readonly {
  readonly coordinateur: {
    readonly id: string
    readonly user: { readonly name: string | null }
  }
}[]

export const MesEquipes = ({
  coordinations,
}: {
  coordinations: Coordinations
}) => (
  <li className="fr-border--top">
    <span className="fr-nav__link fr-display-block fr-pb-0 fr-text-mention--grey fr-text--medium fr-text--sm">
      Mes équipes
    </span>
    {coordinations.map((coordination, index) => (
      <Link
        key={coordination.coordinateur.id}
        className="fr-nav__link fr-display-block"
        href={hrefDeLEquipe(coordination.coordinateur.id)}
        style={{ boxShadow: 'none' }}
      >
        <span className="fr-flex fr-align-items-center fr-width-full">
          <span
            className="ri-group-2-line fr-mr-1w"
            style={{ color: 'var(--blue-france-sun-113-625)' }}
            aria-hidden
          />
          <span className="fr-display-block fr-overflow-hidden">
            <span className="fr-display-block">Équipe {index + 1}</span>
            <span
              title={`Coordonnée par ${coordination.coordinateur.user.name}`}
              className="fr-display-block fr-text--xs fr-mb-0 fr-text-mention--grey fr-width-full fr-overflow-hidden fr-text--nowrap fr-text-overflow--ellipsis"
            >
              Coordonnée par {coordination.coordinateur.user.name}
            </span>
          </span>
        </span>
      </Link>
    ))}
  </li>
)

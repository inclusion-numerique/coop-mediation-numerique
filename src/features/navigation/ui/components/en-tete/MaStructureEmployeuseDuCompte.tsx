import { LienDuCompte } from './LienDuCompte'

export const MaStructureEmployeuseDuCompte = ({
  nom,
}: {
  nom: string | null
}) => (
  <li className="fr-border--top">
    <span className="fr-nav__link fr-display-block fr-pb-0 fr-text-mention--grey fr-text--medium fr-text--sm">
      Ma structure employeuse
    </span>
    <LienDuCompte
      className="fr-nav__link fr-display-block fr-border--bottom"
      href="/coop/ma-structure-employeuse"
      icone="ri-home-smile-2-line fr-mr-1w"
    >
      {nom}
    </LienDuCompte>
  </li>
)

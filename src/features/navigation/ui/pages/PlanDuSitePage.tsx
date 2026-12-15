import Link from 'next/link'
import type { EntreeDuPlan, RubriqueDuPlan } from '@/features/navigation/domain'
import { RUBRIQUES_DU_PLAN } from '@/features/navigation/ui/labels/rubriques-du-plan.labels'
import { contentId } from '@/libraries/liens-d-evitement'
import { SkipLinksPortal } from '@/libraries/liens-d-evitement/composants'
import { Breadcrumbs } from '@/libraries/ui/components'

const Entrees = ({ pages }: { pages: readonly EntreeDuPlan[] }) => (
  <ul>
    {pages.map(({ chemin, titre, sousPages }) => (
      <li key={chemin}>
        <Link href={{ pathname: chemin }} className="fr-link">
          {titre}
        </Link>
        {sousPages.length > 0 && <Entrees pages={sousPages} />}
      </li>
    ))}
  </ul>
)

export const PlanDuSitePage = ({
  rubriques,
}: {
  rubriques: readonly RubriqueDuPlan[]
}) => (
  <div className="fr-container">
    <SkipLinksPortal />
    <Breadcrumbs currentPage="Plan du site" />
    <main
      id={contentId}
      className="fr-container landing-main-container fr-my-8w"
    >
      <h1>Plan du site</h1>
      {rubriques.map(({ rubrique, pages }) => (
        <section key={rubrique} className="fr-mb-6w">
          <h2>{RUBRIQUES_DU_PLAN[rubrique]}</h2>
          <Entrees pages={pages} />
        </section>
      ))}
    </main>
  </div>
)

import classNames from 'classnames'
import {
  ContenuPrincipal,
  SkipLinksPortal,
} from '@/libraries/liens-d-evitement/composants'
import {
  BackButton,
  CoopBreadcrumbs,
  CoopPageContainer,
} from '@/libraries/ui/components'
import type { ValeurDeSlugOutil } from '../../domain'
import { Access } from '../components/Access'
import { ComingSoon } from '../components/ComingSoon'
import { Features } from '../components/Features'
import { Hero } from '../components/Hero'
import { MesureDeLaConsultation } from '../components/MesureDeLaConsultation'
import type { FicheOutil } from '../labels/fiches/fiche-outil.labels'
import type { EmplacementsDeLaFiche } from '../presenters/emplacements-de-l-outil.presenter'

export const OutilPage = ({
  slug,
  emplacements = {},
  notice,
  title,
  illustration,
  illustrationWidth,
  pictogram,
  description,
  website,
  websiteLinkLabel,
  features,
  access,
  more,
  classes,
}: FicheOutil & {
  slug: ValeurDeSlugOutil
  emplacements?: EmplacementsDeLaFiche
}) => (
  <CoopPageContainer size={56}>
    <CoopBreadcrumbs
      parents={[
        { label: 'Mes outils', linkProps: { href: '/coop/mes-outils' } },
      ]}
      currentPage={title}
    />
    <MesureDeLaConsultation slug={slug} />
    <SkipLinksPortal />
    <ContenuPrincipal>
      <BackButton />
      {emplacements.avis}
      {notice ? <ComingSoon text={notice} /> : null}
      <Hero
        title={title}
        illustration={illustration}
        illustrationWidth={illustrationWidth}
        pictogram={pictogram}
        description={description}
        website={website}
        websiteLinkLabel={websiteLinkLabel}
      />
      <section className="fr-grid-row fr-grid-row--gutters">
        <div className="fr-col-xl-7 fr-col-12">
          <div className="fr-border fr-border-radius--8 fr-p-10v fr-height-full">
            {features != null && <Features features={features} />}
          </div>
        </div>
        <div className="fr-col-xl-5 fr-col-12">
          <div
            className={classNames(
              'fr-border fr-border-radius--8 fr-height-full',
              { 'fr-px-3w fr-py-4w': !classes?.access?.includes('fr-p-0') },
              classes?.access,
            )}
          >
            {emplacements.acces ?? (access ? <Access {...access} /> : null)}
          </div>
        </div>
        {Boolean(more) && <div className=" fr-col-12">{more}</div>}
      </section>
    </ContenuPrincipal>
  </CoopPageContainer>
)

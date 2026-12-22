import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import {
  AidantsConnectLogo,
  CartographieLogo,
  LesBasesLogo,
  RDVServicePublicLogo,
} from '@/libraries/pictograms/services'
import { CarteDOutil } from './CarteDOutil'

type Outil = {
  cle: string
  illustration: ReactNode
  description: ReactNode
  lien: ReactNode
}

const OUTILS_AVANT_RDV: readonly Outil[] = [
  {
    cle: 'cartographie',
    illustration: (
      <CartographieLogo
        width={88}
        height={88}
        className="fr-background-alt--blue-france fr-border-radius--16 fr-p-2w"
        aria-hidden
      />
    ),
    description: (
      <>
        <h3 className="fr-h6 fr-mb-2w">
          La Cartographie Nationale des lieux d’inclusion numérique
        </h3>
        <p className="fr-mb-0 fr-text-mention--grey">
          Rendre visible vos lieux et services d’inclusion numérique pour
          faciliter l’orientation des bénéficiaires.
        </p>
      </>
    ),
    lien: (
      <Link
        className="fr-link"
        href="https://cartographie.societenumerique.gouv.fr"
        target="_blank"
        rel="noreferrer"
        title="Découvrir la Cartographie Nationale - nouvel onglet"
      >
        Découvrir la Cartographie Nationale
      </Link>
    ),
  },
  {
    cle: 'les-bases',
    illustration: (
      <LesBasesLogo
        width={88}
        height={88}
        className="fr-background-alt--blue-france fr-border-radius--16 fr-p-2w"
        aria-hidden
      />
    ),
    description: (
      <>
        <h3 className="fr-h6 fr-mb-2w">
          Les Bases du numérique d’intérêt général
        </h3>
        <p className="fr-mb-0 fr-text-mention--grey">
          La plateforme collaborative de partage de ressources & communs
          numériques à l’échelle nationale.
        </p>
      </>
    ),
    lien: (
      <Link
        className="fr-link"
        href="https://lesbases.anct.gouv.fr/"
        target="_blank"
        rel="noreferrer"
        title="Découvrir Les Bases - nouvel onglet"
      >
        Découvrir Les Bases
      </Link>
    ),
  },
]

const OUTILS_APRES_RDV: readonly Outil[] = [
  {
    cle: 'aidants-connect',
    illustration: (
      <AidantsConnectLogo
        width={88}
        height={88}
        className="fr-background-alt--blue-france fr-border-radius--16 fr-p-2w"
        aria-hidden
      />
    ),
    description: (
      <>
        <h3 className="fr-h6 fr-mb-2w">Aidants Connect</h3>
        <p className="fr-mb-0 fr-text-mention--grey">
          Sécuriser l’aidant et la personne accompagnée dans la réalisation de
          démarches administratives en ligne.
        </p>
      </>
    ),
    lien: (
      <Link
        className="fr-link"
        href="https://aidantsconnect.beta.gouv.fr"
        target="_blank"
        rel="noreferrer"
        title="Découvrir Aidants Connect - nouvel onglet"
      >
        Découvrir Aidants Connect
      </Link>
    ),
  },
  {
    cle: 'pix-orga',
    illustration: (
      <Image
        className="fr-background-alt--blue-france fr-border-radius--16 fr-p-2w"
        width={88}
        height={88}
        src="/images/services/pix-orga.svg"
        alt=""
      />
    ),
    description: (
      <>
        <h3 className="fr-h6 fr-mb-2w">Pix Orga</h3>
        <p className="fr-mb-0 fr-text-mention--grey">
          Proposez des parcours Pix adaptés aux besoins de vos apprenants et
          suivez leur progression.
        </p>
      </>
    ),
    lien: (
      <Link
        className="fr-link"
        href="https://orga.pix.fr/"
        target="_blank"
        rel="noreferrer"
        title="Découvrir Pix Orga - nouvel onglet"
      >
        Découvrir Pix Orga
      </Link>
    ),
  },
  {
    cle: 'abc-diag',
    illustration: (
      <Image
        className="fr-background-alt--blue-france fr-border-radius--16 fr-p-2w"
        width={88}
        height={88}
        src="/images/services/pix.svg"
        alt=""
      />
    ),
    description: (
      <>
        <h3 className="fr-h6 fr-mb-2w">ABC Diag</h3>
        <p className="fr-mb-0 fr-text-mention--grey">
          Diagnostiquez en 10 questions la maîtrise de compétences numériques de
          base.
        </p>
      </>
    ),
    lien: (
      <Link
        className="fr-link"
        href="https://pix.fr/abc-diag/"
        target="_blank"
        rel="noreferrer"
        title="Découvrir ABC Diag - nouvel onglet"
      >
        Découvrir ABC Diag
      </Link>
    ),
  },
]

const outilRdvServicePublic = (lienRdvServicePublic: string): Outil => ({
  cle: 'rdv-service-public',
  illustration: (
    <RDVServicePublicLogo
      width={88}
      height={88}
      className="fr-background-alt--blue-france fr-border-radius--16 fr-p-2w"
      aria-hidden
    />
  ),
  description: (
    <>
      <h3 className="fr-h6 fr-mb-2w">RDV Service Public</h3>
      <p className="fr-mb-0 fr-text-mention--grey">
        Faciliter la gestion des rendez-vous avec vos bénéficiaires.
      </p>
    </>
  ),
  lien: (
    <a
      className="fr-link"
      href={lienRdvServicePublic}
      target="_blank"
      rel="noreferrer"
      title="Découvrir RDV Service Public - nouvel onglet"
    >
      Découvrir RDV Service Public
    </a>
  ),
})

const PRESENTATION = (
  <>
    <div className="fr-text--center fr-container--medium fr-px-md-8w fr-mx-auto">
      <Image
        width={69}
        height={64}
        src="/images/illustrations/landing-page/outils/outiller.svg"
        alt=""
      />
      <p className="fr-text-mention--grey fr-text--bold fr-text--xl fr-text--uppercase fr-mt-3w fr-mb-0">
        Une suite d’outils à votre disposition
      </p>
      <h2 id="outils" className="fr-h1 fr-text-title--blue-france">
        Découvrez les outils intégrés
      </h2>
      <p className="fr-mb-15v">
        La Coop de la médiation numérique intègre un panel d’outils à
        destination des médiateurs et médiatrices numériques. Elle a vocation à
        faciliter l’interconnexion entre les outils développés par le programme
        Société Numérique de l’Agence Nationale de la Cohésion des Territoires
        et les acteurs de la médiation numérique.
      </p>
    </div>
  </>
)

export const Outils = ({
  lienRdvServicePublic,
}: {
  lienRdvServicePublic: string
}) => (
  <div className="fr-container">
    {PRESENTATION}
    <div className="fr-grid-row fr-grid-row--gutters">
      {[
        ...OUTILS_AVANT_RDV,
        outilRdvServicePublic(lienRdvServicePublic),
        ...OUTILS_APRES_RDV,
      ].map(({ cle, illustration, description, lien }) => (
        <CarteDOutil key={cle} illustration={illustration} lien={lien}>
          {description}
        </CarteDOutil>
      ))}
    </div>
  </div>
)

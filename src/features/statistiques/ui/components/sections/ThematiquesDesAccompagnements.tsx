'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import { type ReactNode, useRef, useState } from 'react'
import {
  BoutonDInformation,
  CaptureButton,
  InformationDepliable,
  TexteDInformation,
} from '@/libraries/ui/components'
import {
  ListeDOnglets,
  type Onglet,
  Onglets,
  PanneauDOnglet,
} from '@/libraries/ui/primitives'

type AccompagnementCategory = 'thematiques' | 'demarches' | 'tags'

const ONGLETS_DES_THEMATIQUES: readonly Onglet<AccompagnementCategory>[] = [
  { valeur: 'thematiques', libelle: 'Médiation numérique' },
  { valeur: 'demarches', libelle: 'Démarches administratives' },
  {
    valeur: 'tags',
    libelle: (
      <>
        <span className="ri-price-tag-3-line fr-mr-2v" aria-hidden />
        Tags spécifiques
      </>
    ),
  },
]

const BOUTON_GERER_MES_TAGS = (
  <Button
    priority="tertiary no outline"
    size="small"
    iconId="fr-icon-settings-5-line"
    linkProps={{ href: '/coop/tags' }}
  >
    Gérer mes tags
  </Button>
)

const categoriesDAccompagnement = ({
  thematiques,
  demarches,
  tags,
  canManageTags,
}: {
  thematiques: ReactNode
  demarches: ReactNode
  tags: ReactNode
  canManageTags: boolean
}): {
  category: AccompagnementCategory
  title: string
  description: string
  contenu: ReactNode
  actions?: ReactNode
}[] => [
  {
    category: 'thematiques',
    title: 'Thématiques des accompagnements de médiation numérique',
    description:
      'Thématiques sélectionnées lors de l’enregistrement d’un accompagnement. À noter : un accompagnement peut avoir plusieurs thématiques.',
    contenu: thematiques,
  },
  {
    category: 'demarches',
    title: 'Thématiques des accompagnements de démarches administratives',
    description:
      'Thématiques des démarches administratives sélectionnées lors de l’enregistrement d’un accompagnement. À noter : un accompagnement peut avoir plusieurs thématiques administratives.',
    contenu: demarches,
  },
  {
    category: 'tags',
    title: 'Tags spécifiques',
    description:
      'Tags spécifiques sélectionnés lors de l’enregistrement d’un accompagnement. À noter : un accompagnement peut avoir plusieurs tags.',
    contenu: tags,
    ...(canManageTags ? { actions: BOUTON_GERER_MES_TAGS } : {}),
  },
]

export const ThematiquesDesAccompagnements = ({
  thematiques,
  demarches,
  tags,
  canManageTags,
}: {
  thematiques: ReactNode
  demarches: ReactNode
  tags: ReactNode
  canManageTags: boolean
}) => {
  const captureThematiquesAccompagnementsRef = useRef<HTMLDivElement | null>(
    null,
  )
  const [accompagnementCategory, setAccompagnementCategory] =
    useState<AccompagnementCategory>('thematiques')
  const accompagnementCategories = categoriesDAccompagnement({
    thematiques,
    demarches,
    tags,
    canManageTags,
  })

  return (
    <div
      className="fr-border fr-p-2w fr-p-md-4w fr-mb-3w fr-border-radius--16 fr-background-default--grey fr-border-radius--16"
      ref={captureThematiquesAccompagnementsRef}
    >
      <Onglets
        valeur={accompagnementCategory}
        onglets={ONGLETS_DES_THEMATIQUES}
        onChange={setAccompagnementCategory}
      >
        <div className="fr-flex fr-justify-content-space-between fr-flex-gap-2v">
          <ListeDOnglets
            libelle="Affichage des thématiques des accompagnements"
            onglets={ONGLETS_DES_THEMATIQUES}
          />
          <span className="fr-no-print">
            <CaptureButton
              captureRef={captureThematiquesAccompagnementsRef}
              captureName="thematiques-accompagnements"
              title="Télécharger l’image des thematiques d’accompagnements"
              iconId="fr-icon-download-line"
              size="small"
              priority="tertiary no outline"
            />
          </span>
        </div>
        <hr className="fr-separator-8v" />
        {accompagnementCategories.map(
          ({ category, title, description, contenu, actions }) => (
            <PanneauDOnglet key={category} valeur={category} libelle={title}>
              <InformationDepliable>
                <div className="fr-flex fr-align-items-center fr-justify-content-space-between fr-mb-1w">
                  <div className="fr-mb-0 fr-flex fr-align-items-center">
                    <h3 className="fr-text--md fr-mb-0">{title}</h3>
                    <BoutonDInformation
                      libelle={`Plus d’information à propos des ${title.toLowerCase()}`}
                    />
                  </div>
                  <div className="fr-no-print">{actions}</div>
                </div>
                <TexteDInformation>
                  <p className="fr-text--sm fr-mb-0">{description}</p>
                </TexteDInformation>
              </InformationDepliable>
              <div className="fr-mt-2w">{contenu}</div>
            </PanneauDOnglet>
          ),
        )}
      </Onglets>
    </div>
  )
}

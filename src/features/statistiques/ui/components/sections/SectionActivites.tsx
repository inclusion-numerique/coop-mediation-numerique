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
type StructuresCategory = 'lieux' | 'communes'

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

const ONGLETS_DES_LIEUX: readonly Onglet<StructuresCategory>[] = [
  {
    valeur: 'lieux',
    libelle: (
      <>
        <span className="ri-home-office-line fr-mr-2v" aria-hidden />
        Par lieux d'activités
      </>
    ),
  },
  {
    valeur: 'communes',
    libelle: (
      <>
        <span className="ri-road-map-line fr-mr-2v" aria-hidden />
        Par communes
      </>
    ),
  },
]

export const SectionActivites = ({
  wording = 'personnel',
  canManageTags = false,
  types,
  thematiques,
  demarches,
  tags,
  materiels,
  canauxEtDurees,
  lieux,
  communes,
}: {
  wording?: 'personnel' | 'generique' | undefined
  canManageTags?: boolean | undefined
  types: ReactNode
  thematiques: ReactNode
  demarches: ReactNode
  tags: ReactNode
  materiels: ReactNode
  canauxEtDurees: ReactNode
  lieux?: ReactNode
  communes?: ReactNode
}) => {
  const captureTypesAccompagnementsRef = useRef<HTMLDivElement | null>(null)
  const captureThematiquesAccompagnementsRef = useRef<HTMLDivElement | null>(
    null,
  )
  const captureMaterielAccompagnementsRef = useRef<HTMLDivElement | null>(null)
  const captureCreneauxAccompagnementsRef = useRef<HTMLDivElement | null>(null)

  const [accompagnementCategory, setAccompagnementCategory] =
    useState<AccompagnementCategory>('thematiques')

  const [structuresCategory, setStructuresCategory] =
    useState<StructuresCategory>('lieux')

  const accompagnementCategories: {
    category: AccompagnementCategory
    title: string
    description: string
    contenu: ReactNode
    actions?: ReactNode
  }[] = [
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
      ...(canManageTags
        ? {
            actions: (
              <Button
                priority="tertiary no outline"
                size="small"
                iconId="fr-icon-settings-5-line"
                linkProps={{ href: '/coop/tags' }}
              >
                Gérer mes tags
              </Button>
            ),
          }
        : {}),
    },
  ]

  return (
    <>
      <h2 className="fr-h5 fr-text-mention--grey">
        <span className="ri-service-line fr-mr-1w" aria-hidden />
        Statistiques sur{' '}
        {wording === 'personnel'
          ? 'vos accompagnements'
          : 'les accompagnements'}
      </h2>
      <div
        ref={captureTypesAccompagnementsRef}
        className="fr-background-alt--blue-france fr-px-8v fr-py-6v fr-mb-3w fr-border-radius--16 fr-grid-row fr-flex-gap-12v fr-position-relative"
      >
        <span className="fr-no-print fr-position-absolute fr-top-0 fr-right-0 fr-p-4v">
          <CaptureButton
            captureRef={captureTypesAccompagnementsRef}
            captureName="types-accompagnements"
            title="Télécharger l’image des types d’accompagnements"
            iconId="fr-icon-download-line"
            size="small"
            priority="tertiary no outline"
          />
        </span>
        {types}
      </div>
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
      <div
        className="fr-border fr-p-8v fr-pb-10v fr-mb-3w fr-border-radius--16 fr-background-default--grey fr-border-radius--16 fr-position-relative"
        ref={captureMaterielAccompagnementsRef}
      >
        <span className="fr-no-print fr-position-absolute fr-top-0 fr-right-0 fr-p-4v">
          <CaptureButton
            captureRef={captureMaterielAccompagnementsRef}
            captureName="meteriel-accompagnements"
            title="Télécharger l’image des matériels utilisés lors des accompagnements"
            iconId="fr-icon-download-line"
            size="small"
            priority="tertiary no outline"
          />
        </span>
        {materiels}
      </div>
      <div
        ref={captureCreneauxAccompagnementsRef}
        className="fr-border fr-p-4w fr-background-default--grey fr-border-radius--16 fr-position-relative"
      >
        <div className="fr-flex fr-flex-wrap fr-flex-gap-16v">
          {canauxEtDurees}
        </div>
        {(Boolean(lieux) || Boolean(communes)) && (
          <Onglets
            valeur={structuresCategory}
            onglets={ONGLETS_DES_LIEUX}
            onChange={setStructuresCategory}
          >
            <hr className="fr-separator-1px fr-my-5w" />
            <div className="fr-flex fr-direction-column fr-direction-md-row fr-align-items-md-center fr-justify-content-space-between fr-flex-gap-4v fr-mb-4v">
              <h3 className="fr-text--md fr-mb-0">
                Nombre d'accompagnements par{' '}
                {structuresCategory === 'lieux'
                  ? "lieux d'activités"
                  : 'communes'}
              </h3>
              <ListeDOnglets
                className="fr-flex-shrink-0"
                libelle="Affichage du nombre d’accompagnements"
                onglets={ONGLETS_DES_LIEUX}
              />
            </div>
            <PanneauDOnglet
              valeur="lieux"
              libelle="Nombre d’accompagnements par lieux d’activités"
            >
              {lieux}
            </PanneauDOnglet>
            <PanneauDOnglet
              valeur="communes"
              libelle="Nombre d’accompagnements par communes"
            >
              {communes}
            </PanneauDOnglet>
          </Onglets>
        )}
        <span className="fr-no-print fr-position-absolute fr-top-0 fr-right-0 fr-p-4v">
          <CaptureButton
            captureRef={captureCreneauxAccompagnementsRef}
            captureName="creneaux-accompagnements"
            title="Télécharger l’image des créneaux d’accompagnements"
            iconId="fr-icon-download-line"
            size="small"
            priority="tertiary no outline"
          />
        </span>
      </div>
    </>
  )
}

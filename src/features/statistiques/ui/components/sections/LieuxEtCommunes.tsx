'use client'

import { type ReactNode, useState } from 'react'
import {
  ListeDOnglets,
  type Onglet,
  Onglets,
  PanneauDOnglet,
} from '@/libraries/ui/primitives'

type StructuresCategory = 'lieux' | 'communes'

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

export const LieuxEtCommunes = ({
  lieux,
  communes,
}: {
  lieux: ReactNode
  communes: ReactNode
}) => {
  const [structuresCategory, setStructuresCategory] =
    useState<StructuresCategory>('lieux')

  return (
    <Onglets
      valeur={structuresCategory}
      onglets={ONGLETS_DES_LIEUX}
      onChange={setStructuresCategory}
    >
      <hr className="fr-separator-1px fr-my-5w" />
      <div className="fr-flex fr-direction-column fr-direction-md-row fr-align-items-md-center fr-justify-content-space-between fr-flex-gap-4v fr-mb-4v">
        <h3 className="fr-text--md fr-mb-0">
          Nombre d'accompagnements par{' '}
          {structuresCategory === 'lieux' ? "lieux d'activités" : 'communes'}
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
  )
}

'use client'

import {
  filtreDesCommunes,
  filtreDesDepartements,
} from '@/features/utilisateurs/ui/filtres/utilisateurs.filtre'
import type { BarreDesUtilisateursPresentee } from '@/features/utilisateurs/ui/presenters/barre-des-utilisateurs.presenter'
import { rechercherDesDepartements } from '@/libraries/departement'
import { RechercheEnPopover } from '@/libraries/etat-d-url/filtres'
import { inject } from '@/libraries/nextjs/injection'
import type { SelectOption } from '@/libraries/ui'
import { RECHERCHER_DES_COMMUNES_ACTION_KEY } from '../../action/rechercher-des-communes.key'
import { optionDuDepartement } from '../presenters/options-des-filtres.presenter'

const rechercherUnDepartement = async ({
  recherche,
}: {
  recherche: string
}): Promise<{ success: true; data: readonly SelectOption[] }> => ({
  success: true,
  data: rechercherDesDepartements(recherche).map(optionDuDepartement),
})

const rechercherDesCommunes = (input: { recherche: string }) =>
  inject(RECHERCHER_DES_COMMUNES_ACTION_KEY)(input)

const SELECTION_DES_COMMUNES = {
  singular: 'commune sélectionnée',
  plural: 'communes sélectionnées',
}

const SELECTION_DES_DEPARTEMENTS = {
  singular: 'département sélectionné',
  plural: 'départements sélectionnés',
}

type Choisies = BarreDesUtilisateursPresentee['choisies']

export const FiltresDeTerritoire = ({
  communes,
  departements,
}: {
  communes: Choisies['communes']
  departements: Choisies['departements']
}) => (
  <>
    <RechercheEnPopover
      titre="Commune"
      filtre={filtreDesCommunes}
      libelle="Filtrer par commune de l’employeuse"
      placeholder="Nom ou code postal de la commune"
      selection={SELECTION_DES_COMMUNES}
      rechercher={rechercherDesCommunes}
      choisies={communes}
      longueurMinimale={2}
    />
    <RechercheEnPopover
      titre="Département"
      filtre={filtreDesDepartements}
      libelle="Filtrer par département de l’employeuse"
      placeholder="Nom ou numéro du département"
      selection={SELECTION_DES_DEPARTEMENTS}
      rechercher={rechercherUnDepartement}
      choisies={departements}
      longueurMinimale={1}
    />
  </>
)

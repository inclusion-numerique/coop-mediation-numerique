'use client'

import type { ReactNode } from 'react'
import {
  filtreDesAnciensRattachements,
  filtreDesCoordinateurs,
  filtreDesEmployeuses,
  filtreDesLieux,
  filtreDesRoles,
  filtreDuDispositif,
  filtreDuStatut,
} from '@/features/utilisateurs/ui/filtres/utilisateurs.filtre'
import type { BarreDesUtilisateursPresentee } from '@/features/utilisateurs/ui/presenters/barre-des-utilisateurs.presenter'
import {
  BarreDeFiltres,
  CaseACocher,
  ChoixEnPopover,
  RechercheEnPopover,
} from '@/libraries/etat-d-url/filtres'
import { inject } from '@/libraries/nextjs/injection'
import { RECHERCHER_DES_COORDINATEURS_ACTION_KEY } from '../../action/rechercher-des-coordinateurs.key'
import { RECHERCHER_DES_EMPLOYEUSES_ACTION_KEY } from '../../action/rechercher-des-employeuses.key'
import { RECHERCHER_DES_LIEUX_ACTION_KEY } from '../../action/rechercher-des-lieux.key'
import { FiltresDeTerritoire } from '../components/FiltresDeTerritoire'

const rechercherDesEmployeuses = (input: { recherche: string }) =>
  inject(RECHERCHER_DES_EMPLOYEUSES_ACTION_KEY)(input)

const rechercherDesCoordinateurs = (input: { recherche: string }) =>
  inject(RECHERCHER_DES_COORDINATEURS_ACTION_KEY)(input)

const rechercherDesLieux = (input: { recherche: string }) =>
  inject(RECHERCHER_DES_LIEUX_ACTION_KEY)(input)

const FILTRES_DE_CHOIX = (
  <>
    <ChoixEnPopover
      titre="Rôle"
      sections={[{ filtre: filtreDesRoles, legende: 'Filtrer par rôle :' }]}
    />
    <ChoixEnPopover
      titre="Dispositif"
      sections={[
        { filtre: filtreDuDispositif, legende: 'Filtrer par dispositif :' },
      ]}
    />
    <ChoixEnPopover
      titre="Statut"
      sections={[{ filtre: filtreDuStatut, legende: 'Filtrer par statut :' }]}
    />
  </>
)

const SELECTION_DES_EMPLOYEUSES = {
  singular: 'employeuse sélectionnée',
  plural: 'employeuses sélectionnées',
}

const SELECTION_DES_COORDINATEURS = {
  singular: 'coordinateur sélectionné',
  plural: 'coordinateurs sélectionnés',
}

export const BarreDesUtilisateurs = ({
  barre,
  actions,
}: {
  barre: BarreDesUtilisateursPresentee
  actions: ReactNode
}) => (
  <BarreDeFiltres
    etiquettes={barre.etiquettes}
    sansFiltres={barre.sansFiltres}
    actions={actions}
  >
    {FILTRES_DE_CHOIX}
    <RechercheEnPopover
      titre="Employeuse"
      filtre={filtreDesEmployeuses}
      libelle="Filtrer par structure employeuse"
      placeholder="Nom, SIRET ou commune de la structure"
      selection={SELECTION_DES_EMPLOYEUSES}
      rechercher={rechercherDesEmployeuses}
      choisies={barre.choisies.employeuses}
    />
    <RechercheEnPopover
      titre="Coordinateur"
      filtre={filtreDesCoordinateurs}
      libelle="Filtrer par coordinateur"
      placeholder="Nom, prénom ou courriel du coordinateur"
      selection={SELECTION_DES_COORDINATEURS}
      rechercher={rechercherDesCoordinateurs}
      choisies={barre.choisies.coordinateurs}
    />
    <RechercheEnPopover
      titre="Lieu d’activité"
      filtre={filtreDesLieux}
      libelle="Filtrer par lieu d’activité"
      placeholder="Nom, commune ou code postal du lieu"
      selection={{ singular: 'lieu sélectionné', plural: 'lieux sélectionnés' }}
      rechercher={rechercherDesLieux}
      choisies={barre.choisies.lieux}
    />
    <FiltresDeTerritoire
      communes={barre.choisies.communes}
      departements={barre.choisies.departements}
    />
    <CaseACocher
      filtre={filtreDesAnciensRattachements}
      valeur="ActuelsEtAnciens"
      libelle="Inclure les anciennes employeuses, équipes et lieux"
    />
  </BarreDeFiltres>
)

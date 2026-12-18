import type { ReactNode } from 'react'
import { DataTable } from '@/libraries/data-table/table'
import type { LigneEquipe } from '../../../../domain'
import type { LiensDeLaListe } from '../filtres/liste-de-l-equipe.filtre'
import type { LigneAffichee } from '../presenters/lister-les-membres.presenter'
import { EquipeTableHead } from './EquipeTableHead'
import { EquipeTableRow } from './EquipeTableRow'

const COLONNES_SANS_ACTIONS = 6

const AucunResultat = ({ colonnes }: { colonnes: number }) => (
  <tr>
    <td colSpan={colonnes}>Aucun résultat</td>
  </tr>
)

export const EquipeTable = ({
  lignes,
  colonnes,
  actions,
}: {
  lignes: readonly LigneAffichee[]
  colonnes: LiensDeLaListe['colonnes']
  actions: ((ligne: LigneEquipe) => ReactNode) | null
}) => (
  <DataTable
    titre="Membres de l’équipe"
    className="fr-table--nowrap fr-width-full"
  >
    <EquipeTableHead colonnes={colonnes} avecActions={actions !== null} />
    <tbody>
      {lignes.map((ligne) => (
        <EquipeTableRow key={ligne.cle} ligne={ligne} actions={actions} />
      ))}
      {lignes.length === 0 && (
        <AucunResultat
          colonnes={
            actions === null ? COLONNES_SANS_ACTIONS : COLONNES_SANS_ACTIONS + 1
          }
        />
      )}
    </tbody>
  </DataTable>
)

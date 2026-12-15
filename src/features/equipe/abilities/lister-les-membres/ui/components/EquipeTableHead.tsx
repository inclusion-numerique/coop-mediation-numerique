import { EnTeteTriable } from '@/libraries/etat-d-url/liste'
import type { LiensDeLaListe } from '../filtres/liste-de-l-equipe.filtre'

export const EquipeTableHead = ({
  colonnes,
  avecActions,
}: {
  colonnes: LiensDeLaListe['colonnes']
  avecActions: boolean
}) => (
  <thead>
    <tr>
      <th scope="col">
        <span className="fr-sr-only">Type de membre</span>
      </th>
      <EnTeteTriable libelle="Membre" lien={colonnes.membre} />
      <th scope="col">Adresse email</th>
      <EnTeteTriable
        libelle="Structure employeuse"
        lien={colonnes.structureEmployeuse}
      />
      <EnTeteTriable libelle="Statut" lien={colonnes.statut} />
      {avecActions && (
        <th scope="col">
          <span className="fr-sr-only">Actions</span>
        </th>
      )}
      <th scope="col" className="fr-sr-only">
        Profil du membre
      </th>
    </tr>
  </thead>
)

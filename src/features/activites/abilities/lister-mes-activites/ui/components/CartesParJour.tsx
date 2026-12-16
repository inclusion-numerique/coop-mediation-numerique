import { CarteDActivite } from '../../../../ui/components/carte/CarteDActivite'
import type { JourDeLaListe } from '../presenters/mes-activites.presenter'
import { CarteDeRendezVous, type RenseignerLeStatut } from './CarteDeRendezVous'

export const CartesParJour = ({
  jours,
  renseignerLeStatut,
}: {
  jours: readonly JourDeLaListe[]
  renseignerLeStatut: RenseignerLeStatut
}) =>
  jours.map(({ cle, jour, cartes }) => (
    <div key={cle}>
      <h3 className="fr-text--xs fr-text-mention--grey fr-text--bold fr-text--uppercase fr-mt-6v fr-mb-4v">
        {jour}
      </h3>
      <ul className="fr-raw-list">
        {cartes.map((carte) => (
          <li key={carte.carte.id}>
            {carte._tag === 'RendezVous' ? (
              <CarteDeRendezVous
                carte={carte.carte}
                renseignerLeStatut={renseignerLeStatut}
              />
            ) : (
              <CarteDActivite carte={carte.carte} />
            )}
          </li>
        ))}
      </ul>
    </div>
  ))

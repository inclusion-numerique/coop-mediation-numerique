'use client'

import Accordion from '@codegouvfr/react-dsfr/Accordion'
import { numberToString } from '@/libraries/nombre'
import { DataTable } from './DataTable'

export type LigneDeDonnees = {
  readonly libelle: string
  readonly valeurs: readonly number[]
}

export const DonneesDuGraphique = ({
  titre,
  titreAs = 'h4',
  periode,
  series,
  lignes,
}: {
  titre: string
  titreAs?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | undefined
  periode: string
  series: readonly string[]
  lignes: readonly LigneDeDonnees[]
}) => (
  <Accordion
    className="fr-no-print"
    titleAs={titreAs}
    label={
      <span>
        Voir les données du graphique
        <span className="fr-sr-only">&nbsp;: {titre}</span>
      </span>
    }
  >
    <DataTable titre={titre} className="fr-mb-0">
      <thead>
        <tr>
          <th scope="col">{periode}</th>
          {series.map((serie) => (
            <th key={serie} scope="col">
              {serie}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {lignes.map(({ libelle, valeurs }) => (
          <tr key={libelle}>
            <th scope="row">{libelle}</th>
            {series.map((serie, rang) => (
              <td key={serie}>{numberToString(valeurs[rang] ?? 0)}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </DataTable>
  </Accordion>
)

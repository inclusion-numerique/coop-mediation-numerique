'use client'

import { useState } from 'react'
import { AccompagnementBarChart } from '@/features/activites/abilities/compter-les-accompagnements-par-periode/ui/components/AccompagnementBarChart'
import { DonneesDuGraphique } from '@/libraries/data-table/table'
import type { LabelAndCount } from '@/libraries/proportions'
import {
  BoutonDInformation,
  InformationDepliable,
  TexteDInformation,
} from '@/libraries/ui/components'
import {
  ListeDOnglets,
  type Onglet,
  Onglets,
  PanneauDOnglet,
} from '@/libraries/ui/primitives'
import { pointsDuGraphique } from '../presenters/points-du-graphique.presenter'

type Pas = 'mois' | 'jour'

const ONGLETS: readonly Onglet<Pas>[] = [
  { valeur: 'mois', libelle: 'Par mois' },
  { valeur: 'jour', libelle: 'Par jour' },
]

const PERIODES: Record<Pas, string> = { mois: 'Mois', jour: 'Jour' }

export const GraphiqueDesAccompagnements = ({
  accompagnementsParMois,
  accompagnementsParJour,
}: {
  accompagnementsParMois: LabelAndCount[]
  accompagnementsParJour: LabelAndCount[]
}) => {
  const [pas, setPas] = useState<Pas>('mois')

  const accompagnements = {
    mois: accompagnementsParMois,
    jour: accompagnementsParJour,
  }

  return (
    <Onglets
      valeur={pas}
      onglets={ONGLETS}
      onChange={setPas}
      className="fr-col fr-min-width-0 fr-border fr-pt-6v fr-pb-4v fr-px-4v fr-px-md-8v fr-border-radius--16 fr-flex fr-direction-column"
    >
      <InformationDepliable>
        <div className="fr-mb-1w fr-flex fr-flex-wrap fr-justify-content-space-between fr-align-items-center fr-flex-gap-2v">
          <div className="fr-mb-0 fr-flex fr-align-items-center">
            <h3 className="fr-text--lg fr-mb-0">Nombre d'accompagnements</h3>
            <BoutonDInformation libelle="Plus d’information à propos du nombre d’accompagnements" />
          </div>
          <ListeDOnglets
            libelle="Affichage des données d’accompagnement"
            onglets={ONGLETS}
            petit
          />
        </div>
        <TexteDInformation>
          <p className="fr-text--sm fr-mb-1w">
            Le nombre d’accompagnements correspond à la somme des 2 types
            d’activités enregistrées&nbsp;: accompagnement individuel et atelier
            collectif.
          </p>
          <p className="fr-text--sm fr-mb-0">
            À noter&nbsp;: Les ateliers collectifs comptent pour 1
            accompagnement par participant. Ex&nbsp;: Un atelier collectif avec
            10 participants compte pour 10 accompagnements.
          </p>
        </TexteDInformation>
      </InformationDepliable>
      {ONGLETS.map(({ valeur }) => {
        const titre = `Nombre d’accompagnements par ${valeur}`

        return (
          <PanneauDOnglet
            key={valeur}
            valeur={valeur}
            libelle={titre}
            className="graphique-des-accompagnements__panneau fr-mt-2w"
          >
            <div className="fr-flex-grow-1 zone-du-graphique">
              <AccompagnementBarChart
                data={accompagnements[valeur]}
                libelle={`${titre}, données dans le tableau qui suit`}
              />
            </div>
            <DonneesDuGraphique
              titre={titre}
              periode={PERIODES[valeur]}
              series={['Accompagnements']}
              lignes={pointsDuGraphique(accompagnements[valeur]).map(
                ({ label, count }) => ({ libelle: label, valeurs: [count] }),
              )}
            />
          </PanneauDOnglet>
        )
      })}
    </Onglets>
  )
}

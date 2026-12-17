'use client'

import { RechercheEnPopover } from '@/libraries/etat-d-url/filtres'
import { inject } from '@/libraries/nextjs/injection'
import type { SelectOption } from '@/libraries/ui'
import { RECHERCHER_DES_MEDIATEURS_DES_ACTIVITES_KEY } from '../../../action/rechercher-des-mediateurs.key'
import { filtreDesMediateurs } from '../../filtres/activites.filtre'
import { mediateursNonAffiches } from '../../labels/mediateurs-non-affiches.labels'

export const FiltreDesMediateurs = ({
  suggestions,
  choisies,
  total,
}: {
  suggestions: readonly SelectOption[]
  choisies: readonly SelectOption[]
  total: number
}) => (
  <RechercheEnPopover
    titre="Médiateur"
    filtre={filtreDesMediateurs}
    libelle="Rechercher un médiateur"
    placeholder="Nom ou adresse électronique"
    selection={{ singular: 'médiateur', plural: 'médiateurs' }}
    rechercher={({ recherche }) =>
      inject(RECHERCHER_DES_MEDIATEURS_DES_ACTIVITES_KEY)({ recherche })
    }
    choisies={choisies}
    suggestions={suggestions}
    troncature={{ total, message: mediateursNonAffiches }}
    longueurMinimale={2}
  />
)

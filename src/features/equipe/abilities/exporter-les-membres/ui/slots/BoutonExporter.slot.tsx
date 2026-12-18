'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import {
  MESURE_DE_L_EXPORT,
  type MesureDeLEquipe,
} from '@/features/equipe/ui/presenters/mesures-de-l-equipe.presenter'
import type { AdresseCourante } from '@/libraries/etat-d-url'
import { type Mesurer, mesurer } from '@/libraries/nextjs/mesure'
import { lienDExport } from '../search-params/requete-de-l-export.search-params'

const mesurerLEquipe: Mesurer<MesureDeLEquipe> = mesurer

const BoutonExporter = ({
  coordinateurId,
  parametres,
}: {
  coordinateurId: string
  parametres: AdresseCourante['parametres']
}) => (
  <Button
    title="Exporter la liste des membres de mon équipe"
    priority="secondary"
    iconId="fr-icon-download-line"
    iconPosition="right"
    linkProps={{
      href: lienDExport(coordinateurId, parametres),
      download: true,
      onClick: () => mesurerLEquipe(MESURE_DE_L_EXPORT),
    }}
  >
    Exporter
  </Button>
)

export default BoutonExporter

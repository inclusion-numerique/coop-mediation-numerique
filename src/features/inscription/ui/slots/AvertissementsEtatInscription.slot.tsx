import Notice from '@codegouvfr/react-dsfr/Notice'
import {
  type AnomalieDInscription,
  anomalieDInscription,
  type RoleDuCompte,
} from '@/features/inscription/domain/inscription-en-cours'

export type EtatInscriptionUtilisateur = {
  role: RoleDuCompte
  inscriptionValidee: Date | string | null
  mediateur: { id: string } | null
  coordinateur: { id: string } | null
}

const AVERTISSEMENTS: Readonly<Record<AnomalieDInscription['_tag'], string>> = {
  ResteeALaPremiereEtape: 'Inscription restée à la première étape',
  ValideeSansCompteDeRole:
    'Inscription validée sans compte de rôle — ce compte ne peut rien faire dans la coop et reboucle sur l’inscription',
}

export const AvertissementsEtatInscription = ({
  user: { role, inscriptionValidee, mediateur, coordinateur },
}: {
  user: EtatInscriptionUtilisateur
}) => {
  const anomalie = anomalieDInscription({
    role,
    inscriptionValidee,
    aUnCompteDeRole: mediateur !== null || coordinateur !== null,
  })

  return (
    anomalie && (
      <Notice
        className="fr-notice--warning fr-mb-8v"
        title={AVERTISSEMENTS[anomalie._tag]}
      />
    )
  )
}

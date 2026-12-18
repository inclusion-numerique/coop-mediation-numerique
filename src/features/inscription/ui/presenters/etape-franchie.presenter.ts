export type EtapeMesuree =
  | 'profile'
  | 'verification'
  | 'employer'
  | 'locations'
  | 'summary'
  | 'validation'

export type MesureDeLInscription = {
  readonly categorie: 'Signup'
  readonly action: 'step_completed'
  readonly nom: EtapeMesuree
}

const ETAPES_PAR_CHEMIN: readonly (readonly [string, EtapeMesuree])[] = [
  ['/inscription/choisir-role', 'profile'],
  ['/inscription/verifier-informations', 'verification'],
  ['/inscription/renseigner-structure-employeuse', 'employer'],
  ['/inscription/lieux-activite', 'locations'],
  ['/inscription/recapitulatif', 'summary'],
]

const rangDuChemin = (chemin: string): number =>
  ETAPES_PAR_CHEMIN.findIndex(
    ([debut]) => chemin === debut || chemin.startsWith(`${debut}/`),
  )

export const etapeFranchie = ({
  precedent,
  courant,
}: {
  readonly precedent: string
  readonly courant: string
}): EtapeMesuree | null => {
  const depart = rangDuChemin(precedent)
  const arrivee = rangDuChemin(courant)
  if (depart < 0 || arrivee <= depart) return null
  return ETAPES_PAR_CHEMIN[depart]?.[1] ?? null
}

export const mesureDeLEtape = (etape: EtapeMesuree): MesureDeLInscription => ({
  categorie: 'Signup',
  action: 'step_completed',
  nom: etape,
})

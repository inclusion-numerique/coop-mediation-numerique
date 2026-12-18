const SEPARATEUR = ' '

export const deconnexionEnCours = ({
  state,
  destination,
}: {
  readonly state: string
  readonly destination: string
}): string => [state, destination].join(SEPARATEUR)

export const destinationDemandee = ({
  stateRecu,
  enCours,
}: {
  readonly stateRecu: string | null
  readonly enCours: string | undefined
}): string | null => {
  // Stryker disable next-line ArrayDeclaration: sans déconnexion en cours, aucune destination n’est lue, quel que soit l’état attendu
  const [stateAttendu, destination] = enCours?.split(SEPARATEUR) ?? []
  return stateRecu && stateRecu === stateAttendu ? (destination ?? null) : null
}

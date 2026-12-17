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
  const [stateAttendu, destination] = enCours?.split(SEPARATEUR) ?? []
  return stateRecu && stateRecu === stateAttendu ? (destination ?? null) : null
}

export const stateConcordant = ({
  recu,
  attendu,
}: {
  readonly recu: string | undefined
  readonly attendu: string | undefined
}): boolean => attendu !== undefined && recu === attendu

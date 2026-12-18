export const ENTETE_DE_L_IDENTIFIANT_DE_REQUETE = 'x-request-id'

const LONGUEUR_MAXIMALE = 128

const IDENTIFIANT_ADMIS = new RegExp(`^[A-Za-z0-9._-]{1,${LONGUEUR_MAXIMALE}}$`)

export const identifiantDeRequete = (
  recu: string | null | undefined,
  generer: () => string,
): string => (recu != null && IDENTIFIANT_ADMIS.test(recu) ? recu : generer())

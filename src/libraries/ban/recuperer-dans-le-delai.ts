export const DELAI_MAXIMAL_DE_LA_RECHERCHE_EN_MS = 5000

export const recupererDansLeDelai =
  (delaiEnMs: number, recuperer: typeof fetch = fetch): typeof fetch =>
  (requete, options) =>
    recuperer(requete, { ...options, signal: AbortSignal.timeout(delaiEnMs) })

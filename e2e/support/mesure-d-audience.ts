type Commande = readonly unknown[]

type Personne = { readonly name: string | null; readonly email: string }

const COMMANDES_D_EVENEMENT = ['trackEvent', 'setCustomDimension']

const VALEUR_FERMEE = /^(?=.{1,40}$)[A-Za-z]+(?:[-_][A-Za-z]+)*$/

export const ecouterLaMesureDAudience = (): (() => readonly Commande[]) => {
  const commandes: Commande[] = []
  cy.on('window:before:load', (fenetre) => {
    Object.assign(fenetre, {
      _paq: {
        push: (...nouvelles: Commande[]) => commandes.push(...nouvelles),
      },
    })
  })
  return () => commandes
}

export const evenementsMesures = (
  commandes: readonly Commande[],
): readonly Commande[] =>
  commandes.filter(([commande]) => commande === 'trackEvent')

export const etapesDInscriptionMesurees = (
  commandes: readonly Commande[],
): readonly unknown[] =>
  evenementsMesures(commandes)
    .filter(
      ([, categorie, action]) =>
        categorie === 'Signup' && action === 'step_completed',
    )
    .map(([, , , nom]) => nom)

const valeursTransmises = (
  commandes: readonly Commande[],
): readonly unknown[] =>
  commandes
    .filter(([commande]) => COMMANDES_D_EVENEMENT.includes(String(commande)))
    .flatMap(([, ...valeurs]) => valeurs)
    .filter((valeur) => valeur !== undefined)

const estPersonnelle =
  ({ name, email }: Personne) =>
  (valeur: unknown): boolean =>
    typeof valeur === 'number'
      ? !Number.isSafeInteger(valeur) || valeur < 0
      : typeof valeur !== 'string' ||
        !VALEUR_FERMEE.test(valeur) ||
        valeur === email ||
        valeur === name

export const valeursPersonnellesMesurees = (
  commandes: readonly Commande[],
  personne: Personne,
): readonly unknown[] =>
  valeursTransmises(commandes).filter(estPersonnelle(personne))

import type { Email } from './email'

const identifiantsGeneriques: ReadonlySet<string> = new Set([
  'noemail',
  'noemeail',
  'nomail',
  'pasdemail',
  'prenom.nom',
])

const domainesGeneriques: ReadonlySet<string> = new Set([
  'aucun.fr',
  'courriel.fr',
  'email.fr',
  'ko.fr',
  'no.fr',
  'xx.fr',
])

export const estUnEmailGenerique = (email: Email): boolean => {
  const arobase = email.lastIndexOf('@')
  const identifiant = email.slice(0, arobase)
  const domaine = email.slice(arobase + 1)

  return (
    identifiantsGeneriques.has(identifiant) || domainesGeneriques.has(domaine)
  )
}

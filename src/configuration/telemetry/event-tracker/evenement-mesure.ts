import type { TrackedEvent } from '@arckit/telemetry/event-tracker'
import { EVENEMENTS_MESURES } from './evenements-mesures'

export type MesureRecue = {
  readonly categorie: string
  readonly action: string
  readonly nom?: string
  readonly valeur?: number
}

const NOM_FERME = /^(?=.{1,64}$)[A-Za-z]+(?:[-_][A-Za-z]+)*$/

const actionsDe = (categorie: string): readonly string[] =>
  Object.entries(EVENEMENTS_MESURES).find(([nom]) => nom === categorie)?.[1] ??
  []

const estAuCatalogue = ({ categorie, action }: MesureRecue): boolean =>
  actionsDe(categorie).includes(action)

const nomAdmis = (nom: string | undefined): boolean =>
  nom === undefined || NOM_FERME.test(nom)

const valeurAdmise = (valeur: number | undefined): boolean =>
  valeur === undefined || (Number.isSafeInteger(valeur) && valeur >= 0)

const proprietes = ({ nom, valeur }: MesureRecue) => ({
  ...(nom === undefined ? {} : { name: nom }),
  ...(valeur === undefined ? {} : { value: valeur }),
})

export const evenementMesure = (mesure: MesureRecue): TrackedEvent | null =>
  estAuCatalogue(mesure) && nomAdmis(mesure.nom) && valeurAdmise(mesure.valeur)
    ? {
        event: `${mesure.categorie} ${mesure.action}`,
        properties: proprietes(mesure),
      }
    : null

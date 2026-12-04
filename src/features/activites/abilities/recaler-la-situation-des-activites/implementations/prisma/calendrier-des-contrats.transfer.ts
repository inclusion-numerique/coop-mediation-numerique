import { Commune, type DateDActivite, EmployeuseId } from '../../../../domain'
import type {
  CalendrierDesContrats,
  ContratDuJour,
} from '../../domain/recalage'

type ContratFourni =
  | { readonly _tag: 'SansContrat' }
  | {
      readonly _tag: 'SousContrat'
      readonly employeuse: {
        readonly id: number
        readonly adresse: {
          readonly commune: string
          readonly codePostal: string
          readonly codeInsee: string
        } | null
      }
    }

const instantDuJour = (date: DateDActivite): Date =>
  new Date(`${date}T00:00:00.000Z`)

const contratDuJour = (contrat: ContratFourni): ContratDuJour =>
  contrat._tag === 'SansContrat'
    ? contrat
    : {
        _tag: 'SousContrat',
        employeuse: {
          id: EmployeuseId(contrat.employeuse.id),
          commune:
            contrat.employeuse.adresse === null
              ? null
              : Commune.safe({
                  nom: contrat.employeuse.adresse.commune,
                  codePostal: contrat.employeuse.adresse.codePostal,
                  codeInsee: contrat.employeuse.adresse.codeInsee,
                }),
        },
      }

export const calendrierDesContratsDepuis =
  (contratALaDate: (instant: Date) => ContratFourni): CalendrierDesContrats =>
  (date) =>
    contratDuJour(contratALaDate(instantDuJour(date)))

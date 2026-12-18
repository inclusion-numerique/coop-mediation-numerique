import { z } from 'zod'
import {
  type DefinitionDuClientApi,
  finApresDebut,
  MESSAGE_FIN_AVANT_DEBUT,
  NomDuClientApi,
  PorteeApi,
} from '@/features/clients-api/domain'
import { TexteCourt } from '@/libraries/saisie'

const NOMBRE_MAXIMAL_DE_PERMISSIONS = 100

const date = z.iso
  .date('Veuillez renseigner une date valide. Exemple : 31/01/2026')
  .transform((jour) => new Date(jour))

export const champsDuClientApi = z.object({
  nom: NomDuClientApi.schema,
  debut: TexteCourt.min(
    1,
    'Veuillez renseigner une date de début de validité',
  ).pipe(date),
  fin: TexteCourt.transform((jour) => (jour === '' ? null : jour)).pipe(
    date.nullable(),
  ),
  portees: z
    .array(PorteeApi.schema)
    .min(1, 'Veuillez renseigner au moins une permission')
    .max(NOMBRE_MAXIMAL_DE_PERMISSIONS),
})

export const periodeCoherente = {
  verifier: finApresDebut,
  erreur: { message: MESSAGE_FIN_AVANT_DEBUT, path: ['fin'] },
}

export const ClientApiValidation = champsDuClientApi.refine(
  periodeCoherente.verifier,
  periodeCoherente.erreur,
)

export type ValeursDuClientApi = z.input<typeof ClientApiValidation>

export const definitionDepuis = ({
  nom,
  portees,
  debut,
  fin,
}: z.output<typeof champsDuClientApi>): DefinitionDuClientApi => ({
  nom,
  portees,
  validite: { debut, fin },
})

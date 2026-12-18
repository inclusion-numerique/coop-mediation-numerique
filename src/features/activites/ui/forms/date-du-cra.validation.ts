import z from 'zod'
import { format } from '@/libraries/date'
import {
  DateDActivite,
  derniereDateDActivite,
  PREMIERE_DATE_D_ACTIVITE,
} from '../../domain'

export const debutDispositifConum = PREMIERE_DATE_D_ACTIVITE

const aujourdhuiDansLeFuseauDuNavigateur = (): DateDActivite =>
  DateDActivite(format(new Date(), 'yyyy-MM-dd'))

export const derniereDateDuFormulaire = (): DateDActivite =>
  derniereDateDActivite(aujourdhuiDansLeFuseauDuNavigateur())

export const CraDateValidation = z
  .string({ error: 'Veuillez renseigner une date' })
  .date('Veuillez renseigner une date valide. Exemple : 31/01/2026')
  .refine((date) => date >= debutDispositifConum, {
    message:
      'La date ne peut pas être antérieure au 17/11/2020, début du dispositif Conseiller numérique',
  })
  .refine((date) => date <= derniereDateDuFormulaire(), {
    message: 'La date ne peut pas dépasser deux ans à partir d’aujourd’hui',
  })

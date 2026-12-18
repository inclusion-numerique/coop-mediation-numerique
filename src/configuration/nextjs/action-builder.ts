import {
  dansLaRequete,
  errorReporter,
  journal,
} from '@/configuration/telemetry/serveur'
import { actionBuilder as baseActionBuilder } from '@/libraries/nextjs'

export const actionBuilder = (nom: `${string}:${string}`) =>
  baseActionBuilder({ nom, errorReporter, journal, dansLaRequete })

import { messagesDEchec } from '@/libraries/nextjs'

export const DECLENCHER_SYNCHRONISATION_ECHECS = messagesDEchec({
  NonAutorise:
    'Vous n’avez pas le droit de synchroniser ce compte RDV Service Public',
  CompteRdvIntrouvable: 'Compte RDV Service Public introuvable',
  SynchronisationEchouee: 'Une erreur est survenue lors de la synchronisation.',
})

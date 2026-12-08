import { messagesDEchec } from '@/libraries/nextjs'

export const RETIRER_UN_MEDIATEUR_DU_LIEU_ECHECS = messagesDEchec({
  PasEnActiviteSurCeLieu:
    'Ce médiateur n’est pas actuellement en activité sur ce lieu',
  RetraitNonAutorise:
    'Vous n’avez pas les droits pour retirer un médiateur d’un lieu',
})

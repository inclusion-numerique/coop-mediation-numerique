import { messagesDEchec } from '@/libraries/nextjs'

export const CREER_LIEU_ACTIVITE_ECHECS = messagesDEchec({
  MediateurRequis: 'Vous devez être médiateur pour créer un lieu d’activité',
  LieuIntrouvable:
    'Le lieu existant que vous rejoigniez n’existe plus. Enregistrez à nouveau votre lieu.',
})

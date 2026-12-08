import { messagesDEchec } from '@/libraries/nextjs'

export const SUPPRIMER_UN_ANCIEN_MEMBRE_ECHECS = messagesDEchec({
  ActionNonAutorisee: 'Vous ne pouvez pas gérer les membres de cette équipe',
  ToujoursMembre:
    'Ce médiateur fait toujours partie de l’équipe : retirez-le avant de le supprimer des archives',
  PasAncienMembre: 'Ce médiateur n’apparaît pas dans les archives de l’équipe',
})

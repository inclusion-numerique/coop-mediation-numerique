import { messagesDEchec } from '@/libraries/nextjs'

export const AJOUTER_UN_MEMBRE_ECHECS = messagesDEchec({
  UtilisateurIntrouvable: 'Utilisateur introuvable',
  UtilisateurNonMediateur:
    'Cet utilisateur n’est pas médiateur : son inscription n’est pas terminée. Vérifiez s’il possède un autre compte.',
  CoordinateurIntrouvable: 'Coordinateur introuvable',
  DejaMembre: 'Ce médiateur fait déjà partie de cette équipe',
})
